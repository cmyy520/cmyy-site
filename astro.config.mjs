// @ts-check
import { defineConfig } from 'astro/config';
import { cms } from './scripts/cms-integration.mjs';

export default defineConfig({
  integrations: [cms],
  build: {
    // 首页样式不大，直接写进页面，少一次网络请求
    inlineStylesheets: 'auto',
  },
});
