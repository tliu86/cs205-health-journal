import {defineConfig} from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  workers: 1,
  use: {
    channel: process.platform === 'win32' ? 'msedge' : 'chromium',
    timezoneId: 'America/Los_Angeles'
  }
})
