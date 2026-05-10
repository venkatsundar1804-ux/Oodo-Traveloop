import bcrypt from "bcryptjs";
import { StatusCodes } from "http-status-codes";
import { localStore, withFallback } from "../lib/local-store.js";
import { prisma } from "../lib/prisma.js";
import { signToken } from "../utils/jwt.js";

export const registerUser = async ({ name, email, password }) => {
  if (!name || !email || !password) {
    const error = new Error("Name, email, and password are required.");
    error.statusCode = StatusCodes.BAD_REQUEST;
    throw error;
  }

  const existingUser = await withFallback(
    () =>
      prisma.user.findUnique({
        where: { email }
      }),
    () => localStore.findUserByEmail(email)
  );

  if (existingUser) {
    const error = new Error("Email is already registered.");
    error.statusCode = StatusCodes.CONFLICT;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await withFallback(
    () =>
      prisma.user.create({
        data: {
          name,
          email,
          passwordHash
        }
      }),
    () =>
      localStore.createUser({
        name,
        email,
        passwordHash
      })
  );

  const token = signToken({
    sub: user.id,
    email: user.email
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    const error = new Error("Email and password are required.");
    error.statusCode = StatusCodes.BAD_REQUEST;
    throw error;
  }

  const user = await withFallback(
    () =>
      prisma.user.findUnique({
        where: { email }
      }),
    () => localStore.findUserByEmail(email)
  );

  if (!user) {
    const error = new Error("Invalid credentials.");
    error.statusCode = StatusCodes.UNAUTHORIZED;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    const error = new Error("Invalid credentials.");
    error.statusCode = StatusCodes.UNAUTHORIZED;
    throw error;
  }

  const token = signToken({
    sub: user.id,
    email: user.email
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
};

export const getCurrentUser = async (userId) => {
  const user = await withFallback(
    () =>
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true
        }
      }),
    async () => {
      const localUser = await localStore.findUserById(userId);

      if (!localUser) {
        return null;
      }

      return {
        id: localUser.id,
        name: localUser.name,
        email: localUser.email,
        createdAt: localUser.createdAt
      };
    }
  );

  if (!user) {
    const error = new Error("User not found.");
    error.statusCode = StatusCodes.NOT_FOUND;
    throw error;
  }

  return user;
};
