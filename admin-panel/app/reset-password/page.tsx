'use client';

import { FormEvent, Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';

import { customerApi } from '@/lib/customer-api';

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="p-6 text-center" role="status">Loading password reset...</p>}>
      <ResetPasswordForm />
    </Suspense>
  );
}

function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = useMemo(() => params.get('token') || '', [params]);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!token) {
      setError('This password reset link is missing its token.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      const result = await customerApi<{ message: string }>(
        '/auth/reset-password',
        {
          method: 'POST',
          body: JSON.stringify({
            token,
            new_password: password,
          }),
        },
      );

      setMessage(result.message);

      setTimeout(() => {
        router.replace('/account/login');
      }, 1600);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password');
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

        <h1 className="mt-8 text-2xl font-black">Create a new password</h1>

        <form onSubmit={submit} className="mt-7 space-y-5">
          <Input label="New password" type="password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} />
          <Input label="Confirm password" type="password" minLength={8} required value={confirm} onChange={e => setConfirm(e.target.value)} />

          {error && <div className="rounded-xl border border-red-900/70 bg-red-950/20 p-3 text-sm text-red-300">{error}</div>}
          {message && <div className="rounded-xl border border-emerald-900/70 bg-emerald-950/20 p-3 text-sm text-emerald-300">{message}</div>}

          <button disabled={busy} className="w-full rounded-xl bg-gold px-4 py-3 font-bold text-black disabled:opacity-50">
            {busy ? 'Updating…' : 'Update password'}
          </button>
        </form>

        <Link href="/account/login" className="mt-5 block text-center text-sm text-zinc-500 hover:text-white">
          Back to login
        </Link>
      </div>
    </main>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, ...input } = props;
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</span>
      <input {...input} className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-gold" />
    </label>
  );
}
