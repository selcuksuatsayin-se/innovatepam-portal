'use server';

import { Role } from '@prisma/client';

import { signOut } from '@/lib/auth/auth';
import { prisma } from '@/lib/db/prisma';
import { hashPassword } from '@/lib/auth/password';
import { loginSchema, registerSchema, type RegisterInput } from '@/lib/validation/auth';

type RegisterSuccess = {
  status: 'success';
  user: {
    id: string;
    email: string;
    fullName: string;
    role: Role;
  };
};

type RegisterErrorCode = 'VALIDATION_ERROR' | 'EMAIL_ALREADY_EXISTS' | 'INTERNAL_ERROR';

type RegisterError = {
  status: 'error';
  code: RegisterErrorCode;
  message: string;
};

export type RegisterResult = RegisterSuccess | RegisterError;

export async function registerUser(input: RegisterInput): Promise<RegisterResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: 'error',
      code: 'VALIDATION_ERROR',
      message: parsed.error.issues[0]?.message ?? 'Invalid registration data.',
    };
  }

  const normalizedEmail = parsed.data.email.toLowerCase();

  try {
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return {
        status: 'error',
        code: 'EMAIL_ALREADY_EXISTS',
        message: 'An account with this email already exists.',
      };
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        fullName: parsed.data.fullName,
        email: normalizedEmail,
        passwordHash,
        role: Role.SUBMITTER,
      },
    });

    return {
      status: 'success',
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  } catch {
    return {
      status: 'error',
      code: 'INTERNAL_ERROR',
      message: 'Unable to create account. Please try again.',
    };
  }
}

export async function logoutUser(): Promise<{ status: 'success' }> {
  await signOut({ redirectTo: '/login' });
  return { status: 'success' };
}

export async function validateLoginInput(input: { email: string; password: string }): Promise<boolean> {
  const parsed = loginSchema.safeParse(input);
  return parsed.success;
}
