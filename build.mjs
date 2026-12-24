// Monta o index.html publicado a partir de src/. Uso: npm run build
import {readFileSync as ler, writeFileSync as gravar, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const raiz = new URL('./', import.meta.url), l = f => ler(new URL(f, raiz), 'utf8');

// efeitos da Canvas UI: só são recompilados com --efeitos
if (process.argv.includes('--efeitos')) {
  const {buildSync} = await import('esbuild'), licenca = l('src/efeitos/LICENSE.md');
  const {outputFiles:[o]} = buildSync({entryPoints:[fileURLToPath(new URL('src/efeitos/livro.ts', raiz))], bundle:true, minify:false, format:'iife', globalName:'CanvasUI', target:'es2020', write:false});
  gravar(new URL('src/vendor/canvas-ui.js', raiz), `\n/*! Canvas UI "Peel" e "Glass" (https://github.com/DavidHDev/canvas-ui), adaptados para usar a capa e a régua de páginas como textura\n${licenca}\n*/\n${o.text}window.CanvasUI = CanvasUI;\n`);
}

// os arquivos 01 a 13 dividem o mesmo bloco { }: são partes de um único script, na ordem do número
const app = readdirSync(new URL('src/js/', raiz)).filter(f => /^(0[1-9]|[1-8]\d)-.*\.js$/.test(f)).sort().map(f => l('src/js/' + f)).join('');
new Function(app); // para aqui se houver erro de sintaxe
const html = l('src/index.html').replace(/\/\*@css (\S+)\*\//g, (_, n) => l(`src/css/${n}.css`)).replace(/\/\*@js (\S+)\*\//g, (_, n) => n === 'app' ? app : l('src/' + n));
gravar(new URL('index.html', raiz), html);

// versão do cache = resumo do conteúdo: muda sozinha quando o app muda. O prefixo "leituras-" é usado na limpeza do sw.js
const v = 'leituras-' + createHash('sha256').update(html).digest('hex').slice(0, 10);
gravar(new URL('sw.js', raiz), l('sw.js').replace(/const V = '[^']*'/, `const V = '${v}'`).replace('Mude V ao publicar uma versao nova.', 'V e atualizado pelo build.mjs.'));
console.log(`index.html montado (${Math.round(html.length / 1024)} KB), cache ${v}`);
