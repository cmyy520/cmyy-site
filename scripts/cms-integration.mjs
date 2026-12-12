import { createRequire } from 'node:module';
import { extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pruneBlogImages } from './blog-images.mjs';

// 用 Astro 自己依赖的 Vite 打包 npm 入口，连同按需加载的语言文件一起留在本地。
const requireFromAstro = createRequire(import.meta.resolve('astro'));
const cmsAssetsPath = '/admin/cms/';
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
      rolldownOptions: {
        input: fileURLToPath(new URL('./cms-client.mjs', import.meta.url)),
        output: { entryFileNames: 'index.js' },
      },
    },
  });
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
      await bundleCms(new URL('admin/cms/', dir));
      const { kept, unpublished } = await pruneBlogImages(fileURLToPath(dir));
      const names = unpublished.slice(0, 5).join('、');
      const details = names ? `（${names}${unpublished.length > 5 ? ' 等' : ''}）` : '';
      logger.info(`草稿图片检查：保留 ${kept.length} 张，未发布 ${unpublished.length} 张${details}`);
    },
  },
};
