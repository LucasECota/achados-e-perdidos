import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const backendDir = path.resolve(import.meta.dirname, '..');
const uploadDir = path.join(os.tmpdir(), 'achados-perdidos-test-uploads');

/** Aplica as migrations no banco de teste; os dados são apagados por resetDb(). */
export function setup(project) {
  fs.rmSync(uploadDir, { recursive: true, force: true });
  fs.mkdirSync(uploadDir, { recursive: true });
  execSync('npx prisma migrate deploy', {
    cwd: backendDir,
    env: { ...process.env, DATABASE_URL: project.config.env.DATABASE_URL },
    stdio: 'pipe',
  });
}

export function teardown() {
  fs.rmSync(uploadDir, { recursive: true, force: true });
}
