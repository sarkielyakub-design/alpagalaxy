'use client';

import {
  FormEvent,
  useState,
} from 'react';

import { useRouter } from 'next/navigation';

import {
  Eye,
  EyeOff,
} from 'lucide-react';

import { api } from '@/lib/api';

import {
  Button,
  Card,
  ErrorBox,
  Field,
} from '@/components/ui';

import type { Admin } from '@/types/api';

export default function Login() {
  const router = useRouter();

  const [email, setEmail] =
    useState('');

  const [password, setPassword] =
    useState('');

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] =
    useState('');

  const [busy, setBusy] =
    useState(false);

  /*
   * ==========================================
   * LOGIN
   * ==========================================
   */
  async function submit(
    e: FormEvent<HTMLFormElement>,
  ) {
    e.preventDefault();

    setError('');
    setBusy(true);

    try {
      const response =
        await api<{
          access_token: string;
          admin: Admin;
        }>(
          '/admin/login',
          {
            method: 'POST',
            body: JSON.stringify({
              email,
              password,
            }),
          },
        );

      localStorage.setItem(
        'admin_token',
        response.access_token,
      );

      router.replace('/dashboard');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="
      flex
      min-h-screen
      items-center
      justify-center
      bg-[radial-gradient(circle_at_top,#251f0c,transparent_40%)]
      p-5
    ">

      <Card className="
        w-full
        max-w-md
        p-8
      ">

        {/* ======================================
            LOGO
        ====================================== */}
        <div className="
          mb-8
          text-center
        ">

          <div className="
            text-2xl
            font-black
            tracking-tight
          ">
            ALPA{' '}
            <span className="text-gold">
              GALAXY
            </span>
          </div>

          <div className="
            mt-1
            text-xs
            uppercase
            tracking-[.3em]
            text-zinc-600
          ">
            Admin Console
          </div>

        </div>

        {/* ======================================
            LOGIN FORM
        ====================================== */}
        <form
          onSubmit={submit}
          className="space-y-5"
        >

          {/* EMAIL */}
          <Field
            label="Email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            placeholder="admin@example.com"
          />

          {/* PASSWORD */}
          <div className="relative">

            <Field
              label="Password"
              type={
                showPassword
                  ? 'text'
                  : 'password'
              }
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              placeholder="••••••••"
              className="pr-12"
            />

            {/* PASSWORD VISIBILITY BUTTON */}
            <button
              type="button"
              aria-label={
                showPassword
                  ? 'Hide password'
                  : 'Show password'
              }
              aria-pressed={showPassword}
              onClick={() =>
                setShowPassword(
                  (value) => !value,
                )
              }
              className="
                absolute
                right-3
                top-[31px]
                flex
                h-9
                w-9
                items-center
                justify-center
                rounded-lg
                text-zinc-500
                transition
                hover:bg-white/5
                hover:text-white
                focus:outline-none
                focus:ring-2
                focus:ring-gold/50
              "
            >
              {showPassword ? (
                <EyeOff
                  size={18}
                  strokeWidth={2}
                />
              ) : (
                <Eye
                  size={18}
                  strokeWidth={2}
                />
              )}
            </button>

          </div>

          {/* ERROR */}
          {error && (
            <ErrorBox message={error} />
          )}

          {/* LOGIN BUTTON */}
          <Button
            type="submit"
            disabled={busy}
          >
            {busy
              ? 'Signing in…'
              : 'Sign in'}
          </Button>

        </form>

      </Card>

    </main>
  );
}