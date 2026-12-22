'use client';

import {FormEvent, useState} from 'react';
import {useRouter} from 'next/navigation';
import {clearCustomerToken, customerApi} from '@/lib/customer-api';

const input = 'block w-full rounded border border-zinc-700 bg-black p-2';

export default function PinRecoveryPage() {
  const router = useRouter();
  const [requested, setRequested] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (requested && data.get('pin') !== data.get('confirm')) {
      setMessage('PIN entries must match.');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await customerApi('/auth/transaction-pin/reset/' + (requested ? 'confirm' : 'request'), {
        method: 'POST',
        body: JSON.stringify(requested ? {code: String(data.get('code')).trim(), pin: data.get('pin')}
          : {password: data.get('password')}),
      });
      form.reset();
      if (requested) {
        clearCustomerToken();
        router.replace('/account/login');
      } else {
        setRequested(true);
        setMessage('Check your verified email for the recovery code.');
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Recovery is unavailable.'); }
    finally { setBusy(false); }
  }
  return <section className="max-w-md space-y-4">
    <h1 className="text-2xl font-semibold text-amber-300">Reset transaction PIN</h1>
    <p>Confirm your password and verify the code sent to your verified email.</p>
    {message && <p role="status">{message}</p>}
    <form onSubmit={submit} className="space-y-4">
      {!requested ? <label className="block">Account password
        <input className={input} name="password" type="password" autoComplete="current-password" required />
      </label> : <>
        <label className="block">Recovery code<input className={input} name="code" autoComplete="one-time-code" required /></label>
        <label className="block">New PIN<input className={input} name="pin" type="password" inputMode="numeric" pattern="[0-9]{4}" required /></label>
        <label className="block">Confirm PIN<input className={input} name="confirm" type="password" inputMode="numeric" pattern="[0-9]{4}" required /></label>
      </>}
      <button type="submit" disabled={busy} className="rounded bg-amber-400 px-3 py-2 text-black">
        {requested ? 'Reset PIN' : 'Send recovery code'}
      </button>
      {requested && <button type="button" disabled={busy} onClick={() => {setRequested(false); setMessage('');}}>Request a new code</button>}
    </form>
  </section>;
}
