'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { customerApi } from '@/lib/customer-api';

export default function CustomerLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);

    try {
      const result = await customerApi<{ access_token: string }>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        },
      );

      localStorage.setItem('customer_token', result.access_token);
      router.replace('/app');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#070707] px-5 py-12 text-white">
      <div className="w-full max-w-md">
        <Link href="/" className="block text-center text-2xl font-black">
          ALPA <span className="text-gold">GALAXY</span>
        </Link>

        <div className="mt-8 rounded-3xl border border-white/10 bg-[#101010] p-7 shadow-2xl">
          <h1 className="text-2xl font-black">Welcome back</h1>
          <p className="mt-2 text-sm text-zinc-500">Sign in to your customer account.</p>

          <form onSubmit={submit} className="mt-7 space-y-5">
            <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />

            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Password</label>
              <div className="relative mt-2">
                <input
                  className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 pr-12 text-sm outline-none focus:border-gold"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && <div className="rounded-xl border border-red-900/70 bg-red-950/20 p-3 text-sm text-red-300">{error}</div>}

            <button disabled={busy} className="w-full rounded-xl bg-gold px-4 py-3 font-bold text-black disabled:opacity-50">
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-5 flex justify-between text-sm">
            <Link href="/account/forgot-password" className="text-zinc-500 hover:text-white">Forgot password?</Link>
            <Link href="/account/register" className="text-gold2 hover:text-gold">Create account</Link>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-zinc-600">
          Admin access remains at <Link href="/login" className="text-zinc-400 hover:text-white">/login</Link>.
        </p>
      </div>
    </main>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, ...input } = props;
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</span>
      <input
        {...input}
        className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-sm outline-none focus:border-gold"
      />
    </label>
  );
}
