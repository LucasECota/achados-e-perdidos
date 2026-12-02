import path from 'node:path';
import os from 'node:os';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: './tests/globalSetup.js',
    // Os testes compartilham um banco SQLite: rodam um arquivo por vez
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'file:./test.db',
      JWT_SECRET: 'segredo-apenas-para-testes',
      JWT_EXPIRES_IN: '1h',
      ALLOWED_EMAIL_DOMAINS: 'ufop.edu.br,aluno.ufop.edu.br',
      UPLOAD_DIR: path.join(os.tmpdir(), 'achados-perdidos-test-uploads'),
    },
  },
});
