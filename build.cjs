const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const readText = filename => fs.readFileSync(path.join(__dirname, filename), 'utf8');

function inlineAsset(filename, mime) {
  const data = fs.readFileSync(path.join(__dirname, 'assets', filename));
  return JSON.stringify('data:' + mime + ';base64,' + data.toString('base64'));
}

const { outputFiles } = esbuild.buildSync({
  absWorkingDir: __dirname,
  entryPoints: ['src/main.js'],
  target: 'es2020',
  bundle: true,
  write: false,
  format: 'iife',
  minify: true,
  define: {
    BG: inlineAsset('plaza.jpg', 'image/jpeg'),
    AMB: inlineAsset('ambient.m4a', 'audio/mp4')
  }
});

const html = readText('src/index.template')
  .replace('__CODE__', () => outputFiles[0].text.replace(/<\/script/gi, '<\\/script'))
  .replace('__LIC__', () => readText('node_modules/three/LICENSE'))
  .replace('__ART__', () => readText('assets/prompt.txt'));

const dist = path.join(__dirname, 'dist');
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'index.html'), html);
console.log('已生成 dist/index.html');
