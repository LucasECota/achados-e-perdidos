import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const backendDir = path.resolve(import.meta.dirname, '..');
const testDb = path.join(backendDir, 'prisma', 'test.db');
const uploadDir = path.join(os.tmpdir(), 'achados-perdidos-test-uploads');

/** Cria um banco de teste limpo (prisma/test.db) aplicando as migrations. */
export function setup() {
  fs.rmSync(testDb, { force: true });
  fs.rmSync(`${testDb}-journal`, { force: true });
  fs.rmSync(uploadDir, { recursive: true, force: true });
  fs.mkdirSync(uploadDir, { recursive: true });
  execSync('npx prisma migrate deploy', {
    cwd: backendDir,
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'ignore',
  });
}

export function teardown() {
  fs.rmSync(uploadDir, { recursive: true, force: true });
}
