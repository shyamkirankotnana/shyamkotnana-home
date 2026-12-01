import { defineConfig } from 'vite';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const fresh = (file) => import(pathToFileURL(root + file).href + '?t=' + Date.now());

// Renders the text from src/content.js into index.html, so the built page ships real HTML for SEO.
function contentPages() {
  return {
    name: 'content-pages',
    async transformIndexHtml(html) {
      const [{ content }, render] = await Promise.all([fresh('src/content.js'), fresh('src/sections.js')]);
      return html
        .replace('<!--@head-->', render.renderHead(content))
        .replace('<!--@body-->', render.renderBody(content));
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith('src/content.js') || file.endsWith('src/sections.js')) {
        server.ws.send({ type: 'full-reload' });
        return [];
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [contentPages()],
  build: { chunkSizeWarningLimit: 800 },
});
