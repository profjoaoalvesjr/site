import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://joaoalves.mat.br',   // trocar aqui se o domínio for outro
  trailingSlash: 'always',
  build: { format: 'directory' },
});
