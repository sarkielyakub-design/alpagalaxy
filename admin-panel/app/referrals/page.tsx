'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';

const box = 'rounded-xl border border-amber-500/25 bg-zinc-950 p-4';
type Row = Record<string, unknown>;
type Report = Row & {items: Row[]; groups: Row[]; recovery: Row[]; review_signals: Row[]; top_referrers: Row[]};
const money = (value: unknown) => new Intl.NumberFormat('en-NG', {style:'currency',currency:'NGN'}).format(Number(value) / 100);
const fields = [
  ['invited','Invitations'], ['qualified','Qualified'], ['pending','Pending referrals'], ['reversed','Reversed commissions'],
  ['outstanding_kobo','Available obligations'], ['transferred_kobo','Transferred'], ['commission_expense_kobo','Commission expense'],
  ['gross_revenue_kobo','Gross revenue'], ['provider_cost_kobo','Provider cost'], ['net_profit_kobo','Net profit'],
  ['recovery_kobo','Under recovery review'],
];

export default function AdminReferrals() {
  const [report, setReport] = useState<Report>();
  const [rules, setRules] = useState('');
  const [status, setStatus] = useState('');
  const [offset, setOffset] = useState(0);
  const [dates, setDates] = useState({start:'',end:''});
  const [busy, setBusy] = useState(false);
  const query = new URLSearchParams({offset: String(offset)});
  if (dates.start) query.set('start', new Date(dates.start).toISOString());
  if (dates.end) query.set('end', new Date(dates.end).toISOString());
  const path = '/admin/referrals?' + query.toString();
  const load = useCallback(async () => {
    const result = await api<Report>(path);
    setReport(result);
  }, [path]);

  useEffect(() => { void load().catch(error => setStatus(error.message)); }, [load]);
  useEffect(() => {
    void api<Row>('/admin/referrals/rules').then(({version, monetary_enabled, ...terms}) => {
      setRules(JSON.stringify(terms, null, 2));
      setStatus('Campaign version ' + version + (monetary_enabled ? ' · Monetary processing enabled' : ' · Monetary processing disabled'));
    }).catch(error => setStatus(error.message));
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy || !window.confirm('Publish a new version of these referral rules?')) return;
    setBusy(true);
    try {
      const response = await api<{version: number}>('/admin/referrals/rules', {
        method:'POST', body: JSON.stringify(JSON.parse(rules)),
      });
      setStatus('Campaign version ' + response.version + ' saved.');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Unable to save rules.'); }
    finally { setBusy(false); }
  }

  async function download() {
    try {
      const csv = await api<string>(path + '&export=true');
      const url = URL.createObjectURL(new Blob([csv], {type: 'text/csv'}));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'referral-commissions.csv';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Unable to download report.'); }
  }

  return <div className="space-y-5">
    <h1 className="text-2xl font-bold text-amber-300">Referral Management</h1>
    {status && <p role="status">{status}</p>}
    <div className="flex flex-wrap gap-4">
      <label>Start date <input type="date" value={dates.start} onChange={e => {setOffset(0); setDates({...dates,start:e.target.value});}} /></label>
      <label>End date (exclusive) <input type="date" value={dates.end} onChange={e => {setOffset(0); setDates({...dates,end:e.target.value});}} /></label>
      <button onClick={() => void download()}>Download CSV page</button>
    </div>
    {report && <>
      <dl className="grid gap-3 sm:grid-cols-3">
        {fields.map(([key,label]) => <div className={box} key={key}><dt>{label}</dt><dd>{key.endsWith('_kobo') ? money(report[key]) : String(report[key])}</dd></div>)}
        <div className={box}><dt>Conversion</dt><dd>{Number(report.invited) ? (100 * Number(report.qualified) / Number(report.invited)).toFixed(1) : '0'}%</dd></div>
      </dl>
      <section className={box}><h2>Campaign and service performance</h2>
        {report.groups.map((row,index) => <p key={index}>Version {String(row.rule_version)} · {String(row.service)} · {String(row.rewards)} rewards · {money(row.expense_kobo)}</p>)}
      </section>
      <section className={box}><h2>Top referring customers</h2>
        {report.top_referrers.map((row,index) => <p className="break-all" key={index}>{String(row.referrer)} · {String(row.rewards)} rewards</p>)}
      </section>
      <section className={box}><h2>Referral activity for review</h2>
        {report.review_signals.map(row => <p className="break-all" key={String(row.referrer)}>
          {String(row.referrer)} · {String(row.invitations)} invitations in 24 hours
        </p>)}
        {!report.review_signals.length && <p>No invitation spikes detected.</p>}
      </section>
      <section className={box}><h2>Recovery cases</h2>
        {report.recovery.map((row,index) => <p className="break-all" key={index}>{String(row.purchase_id)} · {money(row.amount_kobo)} under review</p>)}
        {!report.recovery.length && <p>No recovery cases on this page.</p>}
      </section>
      <section className={box}><h2>Commission history</h2>
        {report.items.map((row,index) => <p className="break-all" key={index}>{String(row.purchase_id)} · {String(row.service)} · {money(Number(row.first_kobo) + Number(row.recurring_kobo))}</p>)}
        {!report.items.length && <p>No commissions in this period.</p>}
        {offset > 0 && <button onClick={() => setOffset(offset - 25)}>Previous</button>}{' '}
        {report.items.length === 25 && <button onClick={() => setOffset(offset + 25)}>Next</button>}
      </section>
    </>}
    {rules && <form className={box} onSubmit={save}>
      <label className="block">Campaign rule configuration
        <textarea className="mt-2 block w-full bg-black p-3 font-mono" rows={20} value={rules} onChange={e => setRules(e.target.value)} />
      </label>
      <button className="rounded bg-amber-400 px-3 py-2 text-black" disabled={busy}>Save rule version</button>
    </form>}
  </div>;
}
