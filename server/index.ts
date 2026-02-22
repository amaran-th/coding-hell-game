import 'dotenv/config';
import express from 'express';
import morgan from 'morgan';
import { createServer } from 'http';
import { spawn } from 'child_process';
import { writeFile, unlink } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('port', process.env.PORT || 3000);

app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 프로덕션 환경: Vite 빌드 결과물 서빙
if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(__dirname, '..', 'dist');
    app.use(express.static(distPath));
    app.get('/', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
    });
}

// C 코드 컴파일 & 실행 엔드포인트
app.post('/form_receive', async (req, res) => {
    const code: string = req.body.code;

    if (!code || typeof code !== 'string') {
        res.status(400).json({ result: 'error', message: 'No code provided' });
        return;
    }

    const source = code.split(/\r\n|\r|\n/).join('\n');
    const uid = Date.now();
    const srcFile = path.join(__dirname, '..', `_compile_${uid}.c`);
    const outFile = path.join(__dirname, '..', `_compile_${uid}`);

    async function cleanup() {
        await unlink(srcFile).catch(() => {});
        await unlink(outFile).catch(() => {});
    }

    try {
        await writeFile(srcFile, source, 'utf8');
    } catch {
        res.status(500).json({ result: 'error', message: 'Failed to write source file' });
        return;
    }

    const compile = spawn('gcc', [srcFile, '-o', outFile]);
    let compileError = '';
    let compileTimedOut = false;

    const compileTimeout = setTimeout(() => {
        compileTimedOut = true;
        compile.kill();
        cleanup();
        res.json({ result: 'compile_error', message: 'Compilation timed out (30s)' });
    }, 30_000);

    compile.stderr.on('data', (data: Buffer) => { compileError += data.toString(); });

    compile.on('close', async (exitCode: number | null) => {
        clearTimeout(compileTimeout);
        if (compileTimedOut) return;

        if (exitCode !== 0) {
            await cleanup();
            res.json({ result: 'compile_error', message: compileError });
            return;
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
        }, 10_000);

        run.stdout.on('data', (data: Buffer) => { output += data.toString(); });
        run.stderr.on('data', (data: Buffer) => { runError += data.toString(); });

        run.on('close', async () => {
            clearTimeout(runTimeout);
            await cleanup();
            if (responseSent) return;
            responseSent = true;
            if (runError) {
                res.json({ result: 'runtime_error', message: runError });
            } else {
                res.json({ result: 'ok', output });
            }
        });

        run.on('error', async (err: Error) => {
            clearTimeout(runTimeout);
            await cleanup();
            if (!responseSent) {
                responseSent = true;
                res.json({ result: 'runtime_error', message: err.message });
            }
        });
    });

    compile.on('error', async (err: Error) => {
        clearTimeout(compileTimeout);
        await cleanup();
        res.status(500).json({ result: 'error', message: 'GCC를 찾을 수 없습니다: ' + err.message });
    });
});

// 전역 에러 핸들러
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ result: 'error', message: 'Internal Server Error' });
});

app.listen(app.get('port'), () => {
    console.log('[Listening] localhost @', app.get('port'));
});
