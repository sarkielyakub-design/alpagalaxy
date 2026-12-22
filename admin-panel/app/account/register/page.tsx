'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';

import { customerApi } from '@/lib/customer-api';

export default function CustomerRegister() {
  const router = useRouter();

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    referral_code: '',
  });

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('ref')?.trim().toUpperCase();
    if (code && /^ALPA[A-F0-9]{12}$/.test(code)) {
      void customerApi<{valid: boolean}>('/referrals/validate-code', {
        method: 'POST', body: JSON.stringify({code}),
      }).then(result => {
        if (result.valid) setForm(current => current.referral_code ? current : {...current, referral_code: code});
        else setError('The referral link is invalid or disabled.');
      }).catch(() => setError('The referral link could not be verified. Enter a code manually if you have one.'));
    }
  }, []);

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  function update(key: keyof typeof form, value: string) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);



    try {
      const result = await customerApi<{
        id: string;
        email: string;
        wallet_currency: string;
        account_number: string | null;
        bank_name: string | null;
        bank_code: string | null;
        message: string;
      }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          phone: form.phone || null,
          first_name: form.first_name || null,
          last_name: form.last_name || null,
          referral_code: form.referral_code.trim() || null,
        }),
      });

      setMessage(
        `${result.message} Your virtual account is ${
          result.account_number || 'being prepared'
        }.`,
      );

      setTimeout(() => router.replace('/account/login'), 1800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#070707] px-5 py-12 text-white">
      <div className="mx-auto w-full max-w-2xl">
        <Link href="/" className="block text-center text-2xl font-black">
          ALPA <span className="text-gold">GALAXY</span>
        </Link>

        <div className="mt-8 rounded-3xl border border-white/10 bg-[#101010] p-7 shadow-2xl">
          <h1 className="text-2xl font-black">Create your account</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Register for the Alpa Galaxy customer platform.
          </p>

          <form onSubmit={submit} className="mt-7 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="First name" value={form.first_name} onChange={e => update('first_name', e.target.value)} />
              <Input label="Last name" value={form.last_name} onChange={e => update('last_name', e.target.value)} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Email" type="email" required value={form.email} onChange={e => update('email', e.target.value)} />
              <Input label="Phone" value={form.phone} onChange={e => update('phone', e.target.value)} />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Password</label>
              <div className="relative mt-2">
                <input
                  className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 pr-12 text-sm outline-none focus:border-gold"
                  type={showPassword ? 'text' : 'password'}
                  minLength={8}
                  required
                  value={form.password}
                  onChange={e => update('password', e.target.value)}
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <Input label="Referral code (optional)" value={form.referral_code} onChange={e => update('referral_code', e.target.value.toUpperCase())} />
            {/^ALPA[A-F0-9]{12}$/.test(form.referral_code) && <a href={'alpagalaxy://referral?ref=' + encodeURIComponent(form.referral_code)} className="text-sm text-gold">Open the installed Android app</a>}

            {error && <div className="rounded-xl border border-red-900/70 bg-red-950/20 p-3 text-sm text-red-300">{error}</div>}
            {message && <div className="rounded-xl border border-emerald-900/70 bg-emerald-950/20 p-3 text-sm text-emerald-300">{message}</div>}

            <button disabled={busy} className="w-full rounded-xl bg-gold px-4 py-3 font-bold text-black disabled:opacity-50">
              {busy ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-zinc-500">
            Already have an account?{' '}
            <Link href="/account/login" className="text-gold2 hover:text-gold">Sign in</Link>
          </p>
        </div>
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
