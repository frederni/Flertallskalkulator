import { defineConfig } from 'vite';
import { basename, resolve } from 'path';

const SHARED_HEAD_TAGS = `
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; font-src 'self' https://cdnjs.cloudflare.com data:; img-src 'self' data: blob:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
    integrity="sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA=="
    crossorigin="anonymous" referrerpolicy="no-referrer" />`;

const PAGE_TITLES: Record<string, string> = {
    'index.html': 'Flertallskalkulator',
    'council.html': 'Flertallskalkulator',
    'party-constellations.html': 'Konstellasjoner',
};

function sharedHeadTagsPlugin() {
    return {
        name: 'shared-head-tags',
        transformIndexHtml(html: string, ctx?: { filename?: string }) {
            const filename = ctx?.filename ? basename(ctx.filename) : '';
            const pageTitle = PAGE_TITLES[filename] ?? PAGE_TITLES['index.html'];

            const withTitle = html.replace(/<title>.*?<\/title>/s, `<title>${pageTitle}</title>`);
            return withTitle.replace('</head>', `${SHARED_HEAD_TAGS}\n</head>`);
        },
    };
}

export default defineConfig({
    root: '.',
    base: './',
    resolve: {
        alias: {
            '@': resolve(__dirname, 'src'),
        },
    },
    plugins: [sharedHeadTagsPlugin()],
    build: {
        outDir: 'dist',
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                council: resolve(__dirname, 'council.html'),
                constellations: resolve(__dirname, 'party-constellations.html'),
            },
        },
    },
});
