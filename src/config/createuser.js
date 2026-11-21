import { prisma } from "../../lib/prisma.js";

async function newUser(username, email, password) {
  await prisma.user
    .create({
      data: { name: username, email: email, password: password },
    })
    .then(async () => {
      await prisma.$disconnect();
    })
    .catch(async (e) => {
      console.error(e);
      await prisma.$disconnect();
      process.exit(1);
    });
}

export { newUser };
