// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  build: {
    // 首页样式不大，直接写进页面，少一次网络请求
    inlineStylesheets: 'auto',
  },
});
