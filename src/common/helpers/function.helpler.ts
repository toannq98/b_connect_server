import { PrismaClient } from 'src/modules-system/prisma/generated/prisma/client';

export async function generateUniqueUsername(
  firstName: string | null | undefined,
  lastName: string | null | undefined,
  prisma: PrismaClient,
): Promise<string> {
  let username = '';
  let exists = true;

  const base = `${firstName ?? ''}${lastName ?? ''}`
    .toLowerCase()
    .replace(/\s+/g, '');

  while (exists) {
    const random = Math.floor(Math.random() * 10_000); // 0 → 9999
    username = `${base}${random}`;

    const user = await prisma.users.findUnique({
      where: { username },
    });

    exists = Boolean(user);
  }

  return username;
}
