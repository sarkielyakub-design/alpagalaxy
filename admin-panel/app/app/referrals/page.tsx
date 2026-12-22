'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { customerApi } from '@/lib/customer-api';

type Summary = {
  code: string; link: string | null; available_kobo: number; pending_kobo: number;
  lifetime_kobo: number; transferred_kobo: number; recovery_kobo: number;
  invited: number; qualified: number; pending_referrals: number;
  minimum_transfer_kobo: number; transfers_enabled: boolean;
};
type Entry = { created_at: string; service?: string; status?: string; reference?: string;
  first_kobo?: number; recurring_kobo?: number; amount_kobo?: number; qualified?: boolean };
const money = (value: number) => new Intl.NumberFormat('en-NG', {style:'currency', currency:'NGN'}).format(value / 100);
const collections = ['commissions', 'invited-users', 'transactions'] as const;

export default function Referrals() {
  const [summary, setSummary] = useState<Summary>();
  const [terms, setTerms] = useState('');
  const [tab, setTab] = useState<typeof collections[number]>('commissions');
  const [page, setPage] = useState(0);
  const [entries, setEntries] = useState<Entry[]>();
  const [next, setNext] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const [data, rules, history] = await Promise.all([
      customerApi<Summary>('/referrals/me'),
      customerApi<{conditions: string}>('/referrals/rules'),
      customerApi<{items: Entry[]; next_offset: number | null}>('/referrals/' + tab + '?offset=' + page),
    ]);
    setSummary(data);
    setTerms(rules.conditions);
    setEntries(history.items);
    setNext(history.next_offset);
  }, [page, tab]);

  useEffect(() => { void refresh().catch(error => setMessage(error.message)); }, [refresh]);

  async function share() {
    if (!summary?.link) return;
    try {
      if (navigator.share) await navigator.share({title: 'ALPA GALAXY', text: 'Join ALPA GALAXY with my referral link.', url: summary.link});
      else { await navigator.clipboard.writeText(summary.link); setMessage('Referral link copied.'); }
    } catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) setMessage('Unable to share this link.'); }
  }

  async function transfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !summary) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const raw = String(data.get('amount')).trim();
    if (!/^\d{1,10}(\.\d{1,2})?$/.test(raw)) { setMessage('Enter a valid NGN amount.'); return; }
    const [whole, cents = ''] = raw.split('.');
    const amount = Number(whole) * 100 + Number(cents.padEnd(2, '0'));
    if (!window.confirm('Transfer ' + money(amount) + ' to your NGN wallet?')) return;
    setBusy(true);
    try {
      const scope = 'alpa.referral.transfer.' + summary.code + '.' + amount;
      const key = sessionStorage.getItem(scope) ?? crypto.randomUUID();
      sessionStorage.setItem(scope, key);
      const result = await customerApi<{reference: string}>('/referrals/transfer-to-wallet', {
        method: 'POST', headers: {'Idempotency-Key': key},
        body: JSON.stringify({amount_kobo: amount, pin: data.get('pin')}),
      });
      sessionStorage.removeItem(scope);
      form.reset();
      setMessage('Transfer completed. Receipt ' + result.reference);
      await refresh();
      window.dispatchEvent(new Event('alpa-wallet-refresh'));
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Transfer unavailable.'); }
    finally { setBusy(false); }
  }

  return <div className="space-y-5">
    <h1 className="text-2xl font-bold text-amber-300">Refer and Earn</h1>
    {message && <p role="status">{message}</p>}
    {!summary && <button onClick={() => void refresh().catch(error => setMessage(error.message))}>Retry loading referrals</button>}
    {summary && <>
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {([['Available', summary.available_kobo], ['Pending', summary.pending_kobo], ['Transferred', summary.transferred_kobo], ['Lifetime', summary.lifetime_kobo]] as const).map(([label,value]) =>
          <div className="rounded-xl border border-amber-500/30 p-4" key={label}><dt>{label}</dt><dd>{money(value)}</dd></div>)}
      </dl>
      <p>{summary.invited} invited · {summary.qualified} qualified · {summary.pending_referrals} pending</p>
      <div className="flex flex-wrap gap-4">
        <strong>{summary.code}</strong>
        <button onClick={() => void navigator.clipboard.writeText(summary.code).then(() => setMessage('Code copied.')).catch(() => setMessage('Copy unavailable.'))}>Copy code</button>
        {summary.link && <>
          <button onClick={() => void navigator.clipboard.writeText(summary.link!).then(() => setMessage('Link copied.')).catch(() => setMessage('Copy unavailable.'))}>Copy link</button>
          <button onClick={() => void share()}>Invite friends</button>
        </>}
      </div>
      {summary.recovery_kobo > 0 && <p>Earnings are under recovery review.</p>}
      {summary.transfers_enabled ? <form className="flex flex-wrap gap-3" onSubmit={transfer}>
        <label>NGN amount (minimum {money(summary.minimum_transfer_kobo)}) <input className="block bg-zinc-900 p-2" name="amount" required inputMode="decimal" /></label>
        <label>Transaction PIN <input className="block bg-zinc-900 p-2" name="pin" type="password" pattern="[0-9]{4}" maxLength={4} required inputMode="numeric" /></label>
        <button disabled={busy || summary.recovery_kobo > 0}>Transfer earnings</button>
      </form> : <p>Referral transfers are currently disabled.</p>}
    </>}
    <label>History <select value={tab} onChange={e => {setEntries(undefined); setPage(0); setTab(e.target.value as typeof tab);}}>
      {collections.map(value => <option key={value} value={value}>{value.replaceAll('-', ' ')}</option>)}
    </select></label>
    <ul className="space-y-2">
      {entries?.map((entry, index) => <li className="rounded border border-white/10 p-2" key={entry.reference ?? entry.created_at + index}>
        {new Date(entry.created_at).toLocaleString()} · {entry.service ?? entry.reference ?? (entry.qualified ? 'Qualified referral' : 'Pending referral')}
        {entry.status && ' · ' + entry.status}
        {entry.amount_kobo !== undefined ? ' · ' + money(entry.amount_kobo) : entry.first_kobo !== undefined ? ' · ' + money(entry.first_kobo + (entry.recurring_kobo ?? 0)) : ''}
      </li>)}
    </ul>
    {!entries ? <p>Loading history…</p> : !entries.length && <p>No history yet.</p>}
    <div className="flex gap-4">{page > 0 && <button onClick={() => setPage(Math.max(0, page - 25))}>Previous</button>}
    {next !== null && <button onClick={() => setPage(next)}>Next</button>}</div>
    <details><summary>Referral rules and terms</summary><p>{terms}</p></details>
  </div>;
}
