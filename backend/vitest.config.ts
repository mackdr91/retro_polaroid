/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Vitest configuration for backend unit and integration tests.
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
