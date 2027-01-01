import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // acorn-jsx asks for acorn in another format, which would put a second copy of it in the build.
  resolve: { alias: { acorn: fileURLToPath(new URL('./node_modules/acorn/dist/acorn.mjs', import.meta.url)) } },
  server: {
    // In development, send API requests to the local server started with `node server.js`.
    // xfwd passes the original host along, which the same-origin check needs.
    proxy: {
      '/api': { target: 'http://localhost:3001', xfwd: true },
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Libraries change rarely: keeping them in their own files means a new version of the app
        // doesn't make returning visitors download them again.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/ },
          ],
        },
      },
    },
  },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
