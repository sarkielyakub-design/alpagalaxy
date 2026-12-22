'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { customerApi } from '@/lib/customer-api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);

    try {
      const result = await customerApi<{ message: string }>(
        '/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        },
      );
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process request');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#070707] px-5 py-12 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#101010] p-7">
        <Link href="/" className="block text-center text-2xl font-black">
          ALPA <span className="text-gold">GALAXY</span>
        </Link>

        <h1 className="mt-8 text-2xl font-black">Reset your password</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-500">
          Enter your email and the backend will send a reset link if an active account exists.
        </p>

        <form onSubmit={submit} className="mt-7 space-y-5">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-gold"
            />
          </label>

          {error && <div className="rounded-xl border border-red-900/70 bg-red-950/20 p-3 text-sm text-red-300">{error}</div>}
          {message && <div className="rounded-xl border border-emerald-900/70 bg-emerald-950/20 p-3 text-sm text-emerald-300">{message}</div>}

          <button disabled={busy} className="w-full rounded-xl bg-gold px-4 py-3 font-bold text-black disabled:opacity-50">
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
        </form>

        <Link href="/account/login" className="mt-5 block text-center text-sm text-zinc-500 hover:text-white">
          Back to login
        </Link>
      </div>
    </main>
  );
}
