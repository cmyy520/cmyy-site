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
  vite: {
    build: {
      // 样式按这些浏览器生成。默认目标会把媒体查询改写成 (width<=700px) 这种新写法，
      // Safari 16.4 以前（约 2023 年前的苹果设备）不认识，整条响应式规则会失效、手机排版错乱。
      // 写明到 Safari / iOS 15，压缩时就保留 (max-width:700px) 这种老写法。
      cssTarget: ['chrome100', 'edge100', 'firefox100', 'safari15', 'ios15'],
    },
  },
});
