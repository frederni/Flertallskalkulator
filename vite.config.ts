import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    root: '.',
    base: './',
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
