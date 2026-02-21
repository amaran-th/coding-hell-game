require('dotenv').config();

const express = require('express');
const app = express();
const fs = require('fs');
const { spawn } = require('child_process');
const path = require('path');
const morgan = require('morgan');

app.set('port', process.env.PORT || 3000);

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 정적 파일 서빙
app.use(express.static(path.join(__dirname)));

// 메인 페이지 → 게임 바로 진입
app.get('/', function(req, res) {
    res.sendFile(path.join(__dirname, 'views', 'game.html'));
});

// C 코드 컴파일 & 실행 엔드포인트
app.post('/form_receive', function(req, res) {
    const code = req.body.code;

    if (!code || typeof code !== 'string') {
        return res.status(400).json({ result: 'error', message: 'No code provided' });
    }

    const source = code.split(/\r\n|\r|\n/).join('\n');
    const uid = Date.now(); // 동시 요청 충돌 방지
    const srcFile = path.join(__dirname, `_compile_${uid}.c`);
    const outFile = path.join(__dirname, `_compile_${uid}`);

    function cleanup() {
        fs.unlink(srcFile, () => {});
        fs.unlink(outFile, () => {});
    }

    fs.writeFile(srcFile, source, 'utf8', (writeErr) => {
        if (writeErr) {
            return res.status(500).json({ result: 'error', message: 'Failed to write source file' });
        }

        const compile = spawn('gcc', [srcFile, '-o', outFile]);
        let compileError = '';
        let compileTimedOut = false;

        const compileTimeout = setTimeout(() => {
            compileTimedOut = true;
            compile.kill();
            cleanup();
            res.json({ result: 'compile_error', message: 'Compilation timed out (30s)' });
        }, 30000);

        compile.stderr.on('data', (data) => {
            compileError += data.toString();
        });

        compile.on('close', (exitCode) => {
            clearTimeout(compileTimeout);
            if (compileTimedOut) return;

            if (exitCode !== 0) {
                cleanup();
                return res.json({ result: 'compile_error', message: compileError });
            }

            // 컴파일 성공 → 실행
            const run = spawn(outFile, []);
            let output = '';
            let runError = '';
            let responseSent = false;

            const runTimeout = setTimeout(() => {
                run.kill();
                cleanup();
                if (!responseSent) {
                    responseSent = true;
                    res.json({ result: 'runtime_error', message: 'Execution timed out (10s)' });
                }
            }, 10000);

            run.stdout.on('data', (data) => { output += data.toString(); });
            run.stderr.on('data', (data) => { runError += data.toString(); });

            run.on('close', () => {
                clearTimeout(runTimeout);
                cleanup();
                if (responseSent) return;
                responseSent = true;

                if (runError) {
                    return res.json({ result: 'runtime_error', message: runError });
                }
                return res.json({ result: 'ok', output });
            });

            run.on('error', (err) => {
                clearTimeout(runTimeout);
                cleanup();
                if (!responseSent) {
                    responseSent = true;
                    res.json({ result: 'runtime_error', message: err.message });
                }
            });
        });

        compile.on('error', (err) => {
            clearTimeout(compileTimeout);
            cleanup();
            res.status(500).json({ result: 'error', message: 'GCC를 찾을 수 없습니다: ' + err.message });
        });
    });
});

// 전역 에러 핸들러
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ result: 'error', message: 'Internal Server Error' });
});

app.listen(app.get('port'), function() {
    console.log('[Listening] localhost @', app.get('port'));
});
