const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env.test') });

if (process.env.DB_FILE) {
  process.env.DB_FILE = path.resolve(__dirname, process.env.DB_FILE);
}

const { defineConfig } = require('vitest/config');

module.exports = defineConfig({
  test: {
    globals: true,
    environment: 'node',
    globalSetup: ['./tests/setup/reset-test-db.js'],
    fileParallelism: false
  }
});
