import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    env: { NODE_ENV: 'test' },
    /* Each file starts its own in-memory replica set; running them one by one keeps it light */
    fileParallelism: false,
    /* The first run downloads the mongod binary */
    hookTimeout: 180_000,
    testTimeout: 30_000,
  },
})
