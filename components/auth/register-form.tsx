'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';

import { registerUser, type RegisterResult } from '@/app/actions/auth';

type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
};

type RegisterFormProps = {
  onSubmit?: (payload: RegisterPayload) => Promise<RegisterResult | { status: 'success' }>;
};

export function RegisterForm({ onSubmit }: RegisterFormProps) {
  const submitAction = onSubmit ?? registerUser;
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    const result = await submitAction({
      fullName,
      email,
      password,
    });

    if (result.status === 'error') {
      setError(result.message);
      setIsSubmitting(false);
      return;
    }

    setSuccess('Account created successfully. You can now sign in.');
    setFullName('');
    setEmail('');
    setPassword('');
    setIsSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-md flex-col gap-4 rounded border p-6" noValidate>
      <h1 className="text-2xl font-semibold">Create account</h1>

      <div className="flex flex-col gap-1">
        <label htmlFor="fullName" className="font-medium">
          Full Name
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          className="rounded border px-3 py-2"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className="rounded border px-3 py-2"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          className="rounded border px-3 py-2"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm">
          {error}
        </p>
      ) : null}

      {success ? (
        <p className="text-sm" aria-live="polite">
          {success}
        </p>
      ) : null}

      <button type="submit" className="rounded border px-4 py-2 font-medium" disabled={isSubmitting}>
        {isSubmitting ? 'Creating account...' : 'Create account'}
      </button>

      <p className="text-sm">
        Already registered?{' '}
        <Link href="/login" className="underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
