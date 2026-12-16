// 检查 指定 暂存区 的文件类型
export default {
  // 服务端 TypeScript 文件
  'apps/server/**/*.{ts,tsx}': ['prettier --write', 'pnpm --filter server exec oxlint'],
  // 其他工作区代码
  'apps/web/**/*.{js,jsx,ts,tsx}': ['prettier --write'],
  'packages/**/*.{js,jsx,ts,tsx}': ['prettier --write'],
  // 根目录及工具配置文件
  '*.{mjs,cjs,mts,cts}': ['prettier --write'],
  // 文档及数据文件
  '*.{json,jsonc,md,mdx,yaml,yml,css,scss,html}': ['prettier --write'],
};
