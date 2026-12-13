import { appendFile, copyFile, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pruneBlogImages } from './blog-images.mjs';

// 用 Astro 自己依赖的 Vite 打包 npm 入口，连同按需加载的语言文件一起留在本地。
const requireFromAstro = createRequire(import.meta.resolve('astro'));
const cmsAssetsPath = '/admin/cms/';
const noticesFile = 'THIRD-PARTY-NOTICES.txt';
const assetTypes = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
};

/** @param {URL} [outDir] */
async function bundleCms(outDir) {
  const { build } = await import(pathToFileURL(requireFromAstro.resolve('vite')).href);
  return build({
    configFile: false,
    publicDir: false,
    base: cmsAssetsPath,
    logLevel: 'warn',
    build: {
      write: Boolean(outDir),
      outDir: outDir && fileURLToPath(outDir),
      emptyOutDir: false,
      license: outDir ? { fileName: noticesFile } : false,
      rolldownOptions: {
        input: fileURLToPath(new URL('./cms-client.mjs', import.meta.url)),
        output: {
          entryFileNames: 'index.js',
          ...(outDir && { comments: { legal: true } }),
        },
      },
    },
  });
}

/** @param {URL} outDir */
async function writeCmsLicenses(outDir) {
  // @sveltia/cms 的入口是 npm/index.js，包根目录的 LICENSE.txt 需逐字节保留。
  const entry = import.meta.resolve('@sveltia/cms');
  const license = new URL('../LICENSE.txt', entry);
  try {
    await copyFile(license, new URL('LICENSE.txt', outDir));
  } catch (cause) {
    throw new Error(`无法复制 Sveltia CMS 授权文件，请检查文件是否存在且可读：${fileURLToPath(license)}`, { cause });
  }

  // Vite 只能识别本次打包的模块。补上上游预打包的库、字体和 PDF 解码器。
  const { version } = JSON.parse(await readFile(new URL('../package.json', entry), 'utf8'));
  const pdf = pathToFileURL(createRequire(entry).resolve('pdfjs-dist/package.json'));
  const extras = [
    new URL(`./cms-notices-${version}.txt`, import.meta.url),
    ...['material-symbols-outlined', 'noto-mono', 'source-sans-3'].map(
      (font) => new URL(`assets/${font}.LICENSE.txt`, entry),
    ),
    ...['JBIG2', 'OPENJPEG', 'PDFJS_JBIG2', 'PDFJS_OPENJPEG'].map(
      (name) => new URL(`wasm/LICENSE_${name}`, pdf),
    ),
  ];
  for (const file of extras) {
    const text = await readFile(file, 'utf8').catch((cause) => {
      throw new Error(`无法读取后台第三方授权文件：${fileURLToPath(file)}`, { cause });
    });
    await appendFile(new URL(noticesFile, outDir), `\n## ${file.pathname.split('/').at(-1)}\n\n${text}\n`);
  }
}

/** @param {import('vite').ViteDevServer} server */
async function serveCms(server) {
  const { output } = await bundleCms();
  const assets = new Map(output.map((file) => [
    cmsAssetsPath + file.fileName,
    file.type === 'chunk' ? file.code : file.source,
  ]));

  server.middlewares.use((request, response, next) => {
    const path = request.url?.split('?')[0];
    const asset = assets.get(path);
    if (asset !== undefined) {
      response.setHeader('Content-Type', assetTypes[extname(path)] ?? 'application/octet-stream');
      response.end(asset);
      return;
    }

    // 走 Vite 的静态文件服务，保持后台页面没有热更新客户端。
    request.url = request.url?.replace(/^\/admin\/?(?=\?|$)/, '/admin/index.html');
    next();
  });
}

/** @type {import('astro').AstroIntegration} */
export const cms = {
  name: 'cmyy-cms',
  hooks: {
    'astro:config:setup': ({ command, updateConfig }) => {
      if (command !== 'dev') return;
      updateConfig({
        vite: {
          plugins: [{
            name: 'cmyy-cms-static-index',
            configureServer: serveCms,
          }],
        },
      });
    },
    'astro:build:done': async ({ dir, logger }) => {
      const cmsDir = new URL('admin/cms/', dir);
      await bundleCms(cmsDir);
      await writeCmsLicenses(cmsDir);
      const { kept, unpublished } = await pruneBlogImages(fileURLToPath(dir));
      const names = unpublished.slice(0, 5).join('、');
      const details = names ? `（${names}${unpublished.length > 5 ? ' 等' : ''}）` : '';
      logger.info(`草稿图片检查：保留 ${kept.length} 张，未发布 ${unpublished.length} 张${details}`);
    },
  },
};
