import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

async function buildSingleHtml() {
  const distAssetsDir = path.resolve(rootDir, 'dist', 'assets');
  if (!fs.existsSync(distAssetsDir)) {
    throw new Error('Missing dist/assets directory. Run "vite build" first.');
  }

  const cssFiles = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith('.css'));
  if (cssFiles.length === 0) {
    throw new Error('No compiled CSS bundle found in dist/assets.');
  }
  const compiledCss = cssFiles
    .map((f) => fs.readFileSync(path.resolve(distAssetsDir, f), 'utf8'))
    .join('\n');

  const jsResult = await esbuild.build({
    entryPoints: [path.resolve(rootDir, 'src', 'main.tsx')],
    bundle: true,
    minify: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    jsx: 'automatic',
    loader: {
      '.css': 'empty',
    },
    define: {
      'process.env.NODE_ENV': '"production"',
    },
    write: false,
  });

  const bundledJs = jsResult.outputFiles[0].text;

  // Embed all JPEG property images as base64 data URIs so the single HTML file works 100% offline
  const imagesDir = path.resolve(rootDir, 'public', 'images');
  const embeddedImages = {};
  if (fs.existsSync(imagesDir)) {
    for (const fileName of fs.readdirSync(imagesDir)) {
      if (/\.(jpe?g|png|webp)$/i.test(fileName)) {
        const fullPath = path.resolve(imagesDir, fileName);
        const ext = path.extname(fileName).toLowerCase().replace('.', '');
        const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
        const b64 = fs.readFileSync(fullPath).toString('base64');
        embeddedImages[`/images/${fileName}`] = `data:${mime};base64,${b64}`;
      }
    }
  }

  const templateHtml = fs.readFileSync(path.resolve(rootDir, 'index.html'), 'utf8');

  // Escape closing </script> and </style> inside inline blocks cleanly
  const safeCss = compiledCss.replace(/<\/style>/gi, '<\\/style>');
  const safeImagesJson = JSON.stringify(embeddedImages).replace(/<\/script>/gi, '<\\/script>');
  const safeJs = bundledJs.replace(/<\/script>/gi, '<\\/script>');

  const headWithStyle = templateHtml.replace(
    '</head>',
    () => `  <style>\n${safeCss}\n  </style>\n</head>`
  );

  const scriptTagRegex = /<script[^>]*src="\/src\/main\.tsx"[^>]*><\/script>/;
  if (!scriptTagRegex.test(headWithStyle)) {
    throw new Error('Could not find /src/main.tsx script tag in index.html');
  }

  const singleHtml = headWithStyle.replace(
    scriptTagRegex,
    () =>
      `<script>window.__VENDOORA_STANDALONE__=true;window.__VENDOORA_IMAGES__=${safeImagesJson};</script>\n  <script>${safeJs}</script>`
  );

  const publicOut = path.resolve(rootDir, 'public', 'vendoora-complete.html');
  const rootOut = path.resolve(rootDir, 'vendoora-complete.html');
  const docsDir = path.resolve(rootDir, 'docs');
  const docsOut = path.resolve(docsDir, 'index.html');
  fs.mkdirSync(docsDir, { recursive: true });
  fs.writeFileSync(publicOut, singleHtml, 'utf8');
  fs.writeFileSync(rootOut, singleHtml, 'utf8');
  fs.writeFileSync(docsOut, singleHtml, 'utf8');

  const sizeKb = (Buffer.byteLength(singleHtml, 'utf8') / 1024).toFixed(1);
  console.log(`Built self-contained single HTML (${sizeKb} KB):`);
  console.log(` - ${publicOut}`);
  console.log(` - ${rootOut}`);
  console.log(` - ${docsOut}`);
}

buildSingleHtml().catch((err) => {
  console.error('Failed to build single HTML:', err);
  process.exit(1);
});
