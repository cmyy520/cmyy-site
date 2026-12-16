// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { cms } from './scripts/cms-integration.mjs';
import { articleFont } from './scripts/article-font.mjs';

export default defineConfig({
  // 部署确定域名后只改这一处，RSS 和网站地图都会跟着变。
  site: 'https://example.com',
  integrations: [
    cms,
    articleFont,
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);
        return pathname !== '/admin' && !pathname.startsWith('/admin/');
      },
    }),
  ],
  build: {
    // 首页样式不大，直接写进页面，少一次网络请求
    inlineStylesheets: 'auto',
  },
});
