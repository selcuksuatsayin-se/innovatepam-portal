import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="text-3xl font-semibold">InnovatEPAM Portal</h1>
      <p className="text-base">Authentication MVP</p>
      <div className="flex gap-3">
        <Link href="/register" className="rounded border px-4 py-2">
          Register
        </Link>
        <Link href="/login" className="rounded border px-4 py-2">
          Login
        </Link>
      </div>
    </main>
  );
}
