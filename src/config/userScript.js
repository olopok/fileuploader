import { prisma } from "../../lib/prisma.js";

async function newUser(username, email, password) {
  return prisma.user.create({
    data: { name: username, email, password },
  });
}

async function getUserByEmail(email) {
  return prisma.user.findUnique({
    where: { email },
  });
}

async function getUserById(id) {
  return prisma.user.findUnique({
    where: { id },
  });
}

export { newUser, getUserByEmail, getUserById };
