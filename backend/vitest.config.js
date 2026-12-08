import path from 'node:path';
import os from 'node:os';
import { defineConfig } from 'vitest/config';

// Banco só dos testes (eles apagam tudo): nunca usa a DATABASE_URL do .env
const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ?? 'postgresql://achados:achados@localhost:5432/achados_test';

export default defineConfig({
  test: {
    environment: 'node',
    globalSetup: './tests/globalSetup.js',
    // Os testes compartilham o mesmo banco: rodam um arquivo por vez
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: testDatabaseUrl,
      JWT_SECRET: 'segredo-apenas-para-testes',
      JWT_EXPIRES_IN: '1h',
      ALLOWED_EMAIL_DOMAINS: 'ufop.edu.br,aluno.ufop.edu.br',
      UPLOAD_DIR: path.join(os.tmpdir(), 'achados-perdidos-test-uploads'),
    },
  },
});
