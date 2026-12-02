import { prisma } from "../../../prisma/prisma.js"

export const  findUserByEmail = (email : string)=>{
return prisma.user.findUnique({
    where:{email,},
    select:{
        id:true,
        name:true,
        email:true,
        passwordHash:true,
        role:true,
    },
});
}

export const findUserById = (id: string) => {
  return prisma.user.findUnique({
    where: { id },
    select: {
      name: true,
      email: true,
      role: true,
    },
  });
};

export const findUserByIdWithPassword = (id: string) => {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      role: true,
    },
  });
};

export const updateUserProfile = (
  id: string,
  data: { name?: string; email?: string; passwordHash?: string },
) => {
  return prisma.user.update({
    where: { id },
    data,
    select: {
      name: true,
      email: true,
      role: true,
    },
  });
};