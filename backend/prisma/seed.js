import fs from 'node:fs/promises';
import path from 'node:path';
import { hash } from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const IMAGES_DIR = path.join(import.meta.dirname, 'seed-images');
const UPLOAD_DIR = process.env.UPLOAD_DIR ?? path.join(import.meta.dirname, '..', 'uploads');

/** Copia a ilustração para a pasta de uploads e devolve a URL servida pela API. */
async function publishImage(file) {
  const name = `exemplo-${file}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.copyFile(path.join(IMAGES_DIR, file), path.join(UPLOAD_DIR, name));
  return `/uploads/${name}`;
}

async function main() {
  const passwordHash = await hash('123456', 10);
  const ana = await prisma.user.upsert({
    where: { email: 'ana@aluno.ufop.edu.br' },
    update: {},
    create: { name: 'Ana Souza', email: 'ana@aluno.ufop.edu.br', passwordHash },
  });
  const joao = await prisma.user.upsert({
    where: { email: 'joao@aluno.ufop.edu.br' },
    update: {},
    create: { name: 'João Lima', email: 'joao@aluno.ufop.edu.br', passwordHash },
  });

  const examples = [
    { image: 'garrafa-termica.svg', type: 'LOST', title: 'Garrafa térmica azul', description: 'Garrafa de inox azul com adesivo da UFOP.', category: 'Garrafas e utensílios', location: 'Bloco de salas ICEB', date: new Date('2026-11-28'), authorId: ana.id },
    { image: 'chaves.svg', type: 'FOUND', title: 'Chave com chaveiro vermelho', description: 'Molho com 3 chaves e chaveiro vermelho.', category: 'Chaves', location: 'Restaurante Universitário', date: new Date('2026-11-30'), authorId: joao.id },
    { image: 'calculadora.svg', type: 'FOUND', title: 'Calculadora científica', description: 'Casio fx-82, encontrada após a aula de Cálculo.', category: 'Eletrônicos', location: 'Biblioteca', date: new Date('2026-12-01'), authorId: ana.id },
  ];

  // Os objetos de exemplo só são criados em um banco sem publicações
  const emptyDatabase = (await prisma.item.count()) === 0;

  for (const { image, ...data } of examples) {
    const existing = await prisma.item.findFirst({ where: { title: data.title, authorId: data.authorId } });

    if (!existing && emptyDatabase) {
      await prisma.item.create({ data: { ...data, imageUrl: await publishImage(image) } });
    } else if (existing && (!existing.imageUrl || existing.imageUrl === `/uploads/exemplo-${image}`)) {
      // Completa exemplos sem foto (e repõe o arquivo se sumiu), sem trocar fotos enviadas por alguém
      await prisma.item.update({ where: { id: existing.id }, data: { imageUrl: await publishImage(image) } });
    }
  }

  console.log('Seed concluído. Usuários de teste: ana@aluno.ufop.edu.br / joao@aluno.ufop.edu.br (senha 123456)');
}

main().finally(() => prisma.$disconnect());
