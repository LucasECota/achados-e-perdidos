import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('123456', 10);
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

  if ((await prisma.item.count()) === 0) {
    await prisma.item.createMany({
      data: [
        { type: 'LOST', title: 'Garrafa térmica azul', description: 'Garrafa de inox azul com adesivo da UFOP.', category: 'Garrafas e utensílios', location: 'Bloco de salas ICEB', date: new Date('2026-11-28'), authorId: ana.id },
        { type: 'FOUND', title: 'Chave com chaveiro vermelho', description: 'Molho com 3 chaves e chaveiro vermelho.', category: 'Chaves', location: 'Restaurante Universitário', date: new Date('2026-11-30'), authorId: joao.id },
        { type: 'FOUND', title: 'Calculadora científica', description: 'Casio fx-82, encontrada após a aula de Cálculo.', category: 'Eletrônicos', location: 'Biblioteca', date: new Date('2026-12-01'), authorId: ana.id },
      ],
    });
  }
  console.log('Seed concluído. Usuários de teste: ana@aluno.ufop.edu.br / joao@aluno.ufop.edu.br (senha 123456)');
}

main().finally(() => prisma.$disconnect());
