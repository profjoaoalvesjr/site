// Depois de construir: todo link interno precisa levar a um arquivo existente. Um link quebrado interrompe a publicação.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
const D = 'dist', previa = process.env.RASCUNHOS === '1'; let erros = 0, n = 0;
for (const f of readdirSync(D, { recursive: true }).filter(f => f.endsWith('.html'))) {
  for (const [, u] of readFileSync(join(D, f), 'utf8').matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    const p = join(D, decodeURI(u)); n++;
    if (existsSync(p) && (statSync(p).isFile() || existsSync(join(p, 'index.html')))) continue;
    if (previa && u.startsWith('/arquivos/')) continue;   // na prévia, os PDFs dos rascunhos podem faltar
    console.error(`${f}: link quebrado: ${u}`); erros++;
  }
}
console.log(`${n} links internos conferidos, ${erros} com problema`); process.exit(erros ? 1 : 0);
