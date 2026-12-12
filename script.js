import { prisma } from "./lib/prisma.js";

async function main() {
  // const user = await prisma.user.deleteMany();
  await prisma.files.deleteMany();

  // Fetch all users
  const allUsers = await prisma.user.findMany({});
  console.log("All users:", JSON.stringify(allUsers, null, 2));
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
