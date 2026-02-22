export interface CompileResult {
  result: 'ok' | 'compile_error' | 'runtime_error' | 'error';
  output?: string;
  message?: string;
}

export async function compileCode(code: string): Promise<CompileResult> {
  const res = await fetch('/form_receive', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  return res.json();
}
