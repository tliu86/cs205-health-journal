import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { journalApi } from './journal-api.js'

function attach(server) {
  server.middlewares.use('/api/journal', journalApi())
}

export default defineConfig({
  plugins: [react(), { name: 'local-journal', configureServer: attach, configurePreviewServer: attach }],
  server: {host:'127.0.0.1'}, preview: {host:'127.0.0.1'}
})
