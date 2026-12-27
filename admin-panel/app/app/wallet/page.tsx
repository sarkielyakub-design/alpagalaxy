"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { customerApi } from "@/lib/customer-api";
import { redirectToPaystackCheckout } from "@/lib/paystack-checkout";

type Identity = { id: string; has_transaction_pin: boolean };
type PaymentMethods = { paystack: { mode: "live" | "test" | null; checkout: boolean; dedicated: boolean;
  reason?: string | null; dedicated_reason?: string | null; minimum_kobo?: number; maximum_kobo?: number };
  topify: { reason: string; dedicated?: boolean; sandbox_provisioning_available?: boolean } };
type Capabilities = { ngn_wallet_status: string; ngn_wallet_eligible?: boolean; ngn_bytid_required?: boolean; bank_account_management_eligible: boolean };
type Balance = { available_kobo: string; held_deposits_kobo: string };
type Account = { status: string; consent_required?: boolean; consented_at?: string | null; account_number?: string; account_name?: string; bank_name?: string };
type TopifyAccount = { provider: string; mode: string; bank_name: string; account_name: string; account_number: string; status: string };
type TopifyDeposit = { reference: string; amount_kobo: number; fee_kobo: number; net_kobo: number; status: string; created_at: string };
type Bank = { name: string; code: string };
type Resolved = { account_name: string; bank_code: string; account_number: string };
type Beneficiary = { id: string; bank_name: string; account_last4: string; account_name: string; status: string; review_reason?: string | null };
type Deposit = { reference: string; status: string; amount_kobo: number; authorization_url?: string; transaction_id?: string };
type Withdrawal = { reference: string; status: string; amount_kobo: number; fee_kobo: number;
  total_debit_kobo: number; refund_transaction_id?: string; created_at: string;
  recipient_name?: string; bank_name?: string; account_last4?: string };
type Quote = { available: boolean; unavailable_reasons: string[]; expires_at?: string; quote_token?: string;
  beneficiary_id: string; amount_kobo: number; fee_kobo?: number; total_debit_kobo?: number;
  minimum_kobo?: number; maximum_kobo?: number; daily_limit_kobo?: number; daily_remaining_kobo?: number;
  available_spendable_balance_kobo?: number };

const panel = "rounded-2xl border border-white/15 bg-white/[0.025] p-5";
const input = "mt-1 block w-full rounded-lg border border-white/20 bg-black p-2";
const button = "rounded-lg border border-amber-300/50 px-3 py-2 font-semibold text-amber-200 disabled:opacity-50";
const reasons: Record<string, string> = {
  configuration_unavailable: "Withdrawal terms are unavailable.", withdrawals_disabled: "Withdrawals are currently disabled.",
  ngn_eligibility_required: "NGN wallet eligibility requirements are not satisfied.",
  ngn_verification_required: "NGN wallet eligibility requirements are not satisfied.", beneficiary_ineligible: "Beneficiary ownership review is required.",
  pin_required: "Set your transaction PIN.", pin_locked: "Your transaction PIN is temporarily locked.",
  wallet_unavailable: "The wallet is unavailable.", amount_outside_limits: "Amount is outside the withdrawal limits.",
  daily_limit_exceeded: "Amount exceeds the remaining daily allowance.", insufficient_balance: "Insufficient spendable balance.",
};

function money(value: number | string) {
  const kobo = BigInt(value);
  const absolute = kobo < BigInt(0) ? -kobo : kobo;
  return `${kobo < BigInt(0) ? "-" : ""}NGN ${(absolute / BigInt(100)).toLocaleString()}.${String(absolute % BigInt(100)).padStart(2, "0")}`;
}

function kobo(value: FormDataEntryValue | null) {
  const raw = String(value ?? "").trim();
  if (!/^\d{1,13}(\.\d{1,2})?$/.test(raw)) throw new Error("Enter an NGN amount with up to two decimal places.");
  const [whole, fraction = ""] = raw.split(".");
  const result = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (result <= 0 || result > 10 ** 15) throw new Error("Enter a supported positive amount.");
  return result;
}

function trusted(value: string | null | undefined, origin: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.origin === origin && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

function paymentReason(reason: string | null | undefined) {
  return ({
    provider_disabled_by_configuration: "Paystack is disabled by the backend payment configuration.",
    provider_credentials_unavailable: "Paystack credentials are unavailable to the backend.",
    provider_configuration_invalid: "Paystack configuration requires administrator review.",
    hosted_live_credentials_required: "Production checkout requires approved live Paystack credentials.",
    live_credentials_not_verified: "Live Paystack credentials have not been verified.",
    live_operations_disabled: "Live Paystack checkout is disabled by the backend.",
    merchant_entitlement_not_confirmed: "This Paystack capability has not been confirmed for the merchant.",
    ngn_eligibility_required: "NGN wallet eligibility requirements must be satisfied first.",
    ngn_verification_required: "NGN wallet verification requirements must be satisfied first.",
    dedicated_accounts_disabled: "Paystack dedicated accounts are disabled by the backend.",
    dedicated_account_bank_not_configured: "A supported Paystack virtual-account bank is not configured.",
    provider_unavailable: "Paystack is currently unavailable.",
  } as Record<string, string>)[reason ?? ""] ?? "Availability is controlled by the payment backend.";
}

function post<T>(path: string, body?: object, key?: string) {
  return customerApi<T>(path, {
    method: "POST", body: body && JSON.stringify(body), headers: key ? { "Idempotency-Key": key } : undefined,
  });
}

function getKey(scope: string, amount: number) {
  const saved = sessionStorage.getItem(scope);
  if (saved) {
    const attempt = JSON.parse(saved) as { key: string; amount: number };
    if (attempt.amount !== amount) throw new Error("An earlier request needs verification. Retry with the original amount.");
    return attempt.key;
  }
  const key = crypto.randomUUID();
  sessionStorage.setItem(scope, JSON.stringify({ key, amount }));
  return key;
}

function archiveDepositAttempt(scope: string) {
  const saved = sessionStorage.getItem(scope);
  if (!saved) return;
  const current = JSON.parse(saved) as { key: string; amount: number; reference?: string };
  const archiveKey = `${scope}:previous`;
  const previous = JSON.parse(sessionStorage.getItem(archiveKey) ?? "[]") as unknown[];
  sessionStorage.setItem(archiveKey, JSON.stringify([current, ...previous].slice(0, 10)));
  sessionStorage.removeItem(scope);
}

export default function WalletPage() {
  const [user, setUser] = useState<Identity>();
  const [methods, setMethods] = useState<PaymentMethods>();
  const [capabilities, setCapabilities] = useState<Capabilities>();
  const [balance, setBalance] = useState<Balance>();
  const [account, setAccount] = useState<Account>();
  const [topifyAccounts, setTopifyAccounts] = useState<TopifyAccount[]>([]);
  const [topifyDeposits, setTopifyDeposits] = useState<TopifyDeposit[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [checkoutPopup, setCheckoutPopup] = useState<{ popup: Window; reference: string } | null>(null);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [bank, setBank] = useState("");
  const [number, setNumber] = useState("");
  const [resolved, setResolved] = useState<Resolved>();
  const [beneficiary, setBeneficiary] = useState("");
  const [quote, setQuote] = useState<Quote>();
  const [pinStep, setPinStep] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [deposit, setDeposit] = useState<Deposit>();
  const [withdrawal, setWithdrawal] = useState<Withdrawal>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [balanceError, setBalanceError] = useState(false);
  const [hasSavedDeposit, setHasSavedDeposit] = useState(false);
  const approved = capabilities?.ngn_wallet_eligible ?? capabilities?.ngn_wallet_status === "approved";
  const checkoutUrl = trusted(deposit?.authorization_url, "https://checkout.paystack.com");

  const refresh = useCallback(async () => {
    await Promise.allSettled([
      customerApi<Identity>("/auth/me").then(setUser),
      customerApi<Capabilities>("/auth/capabilities").then(setCapabilities),
      customerApi<PaymentMethods>("/payments/capabilities").then(setMethods),
      customerApi<Balance>("/wallet/funding-balances").then((result) => {
        setBalance(result); setBalanceError(false);
      }).catch(() => setBalanceError(true)),
      customerApi<Deposit[]>("/paystack/deposits").then(setDeposits),
      customerApi<Withdrawal[]>("/paystack/withdrawals").then(setWithdrawals),
      customerApi<TopifyAccount[]>("/payments/topify/virtual-accounts").then(setTopifyAccounts),
      customerApi<TopifyDeposit[]>("/payments/topify/deposits").then(setTopifyDeposits),
    ]);
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    if (user) setHasSavedDeposit(Boolean(sessionStorage.getItem(`alpa-paystack-deposit:${user.id}`)));
  }, [user]);

  const refreshPaystack = useCallback(async () => {
    await Promise.allSettled([
      customerApi<Account>("/paystack/virtual-account").then(setAccount),
      customerApi<{ banks: Bank[] }>("/paystack/banks").then(({ banks }) => setBanks(banks)),
      customerApi<Beneficiary[]>("/paystack/beneficiaries").then(setBeneficiaries),
    ]);
  }, []);
  useEffect(() => { void refreshPaystack(); }, [refreshPaystack]);

  useEffect(() => {
    if (!checkoutPopup) return;
    const timer = window.setInterval(() => {
      if (!checkoutPopup.popup.closed) return;
      window.clearInterval(timer);
      setCheckoutPopup(null);
      void customerApi<Deposit>(`/paystack/deposit/verify/${encodeURIComponent(checkoutPopup.reference)}`)
        .then((result) => {
          setDeposit(result);
          return refresh();
        })
        .catch((problem) => {
          setError(problem instanceof Error ? problem.message : "Payment status is awaiting backend verification.");
        });
    }, 600);
    return () => window.clearInterval(timer);
  }, [checkoutPopup, refresh]);

  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setError("");
    try { await action(); } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Wallet operation is unavailable.");
    } finally { setBusy(false); }
  }

  function depositScope() { return `alpa-paystack-deposit:${user?.id}`; }
  function withdrawalScope(target: string, amount: number) { return `alpa-paystack-withdrawal:${user?.id}:${target}:${amount}`; }

  function startDeposit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      if (!user || !approved || !methods?.paystack.checkout) return;
      const amount = kobo(form.get("amount"));
      // Open a blank tab synchronously from the user's click. The navigation
      // target is replaced only after the authenticated backend returns its
      // real, origin-validated Paystack authorization URL.
      const checkoutWindow = window.open("about:blank", "_blank");
      if (checkoutWindow) checkoutWindow.opener = null;
      const scope = depositScope();
      try {
        const result = await post<Deposit>("/paystack/deposit/initialize",
          { amount_kobo: amount }, getKey(scope, amount));
        const attempt = JSON.parse(sessionStorage.getItem(scope) ?? "{}");
        sessionStorage.setItem(scope, JSON.stringify({ ...attempt, reference: result.reference }));
        setHasSavedDeposit(true);
        setDeposit(result);
        const redirected = result.status === "pending" && redirectToPaystackCheckout(
          result.authorization_url,
          (authorizationUrl) => {
            if (checkoutWindow && !checkoutWindow.closed) {
              checkoutWindow.location.replace(authorizationUrl);
            } else {
              window.location.assign(authorizationUrl);
            }
          },
        );
        if (redirected && checkoutWindow && !checkoutWindow.closed) {
          setCheckoutPopup({ popup: checkoutWindow, reference: result.reference });
        }
        if (!redirected) {
          checkoutWindow?.close();
          if (result.status === "pending") setError("Paystack did not return a valid secure checkout link. Verify this deposit before retrying.");
        }
        await refresh();
      } catch (problem) {
        checkoutWindow?.close();
        throw problem;
      }
    });
  }

  function verifyDeposit(reference: string, release = false) {
    void run(async () => {
      const safe = encodeURIComponent(reference);
      const row = release
        ? await post<Deposit>(`/paystack/deposit/${safe}/release`)
        : await customerApi<Deposit>(`/paystack/deposit/verify/${safe}`);
      setDeposit(row);
      if (user) {
        const pending = JSON.parse(sessionStorage.getItem(depositScope()) ?? "{}");
        if (pending.reference === reference && ["credited", "test_verified", "held", "reversed", "failed"].includes(row.status)) {
          sessionStorage.removeItem(depositScope());
          setHasSavedDeposit(false);
        }
      }
      await refresh();
    });
  }

  function resolveBank(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const match = await post<Resolved>("/paystack/validate-bank-account", { bank_code: bank, account_number: number });
      if (match.bank_code !== bank || match.account_number !== number) throw new Error("Bank account response did not match.");
      setResolved(match);
    });
  }

  function saveBeneficiary() {
    void run(async () => {
      if (!resolved) return;
      await post("/paystack/beneficiaries", { bank_code: resolved.bank_code, account_number: resolved.account_number });
      setResolved(undefined);
      await refreshPaystack();
    });
  }

  function reviewWithdrawal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      setQuote(undefined);
      setPinStep(false);
      const amount = kobo(form.get("amount"));
      const next = await post<Quote>("/paystack/withdraw/quote", { beneficiary_id: beneficiary, amount_kobo: amount });
      if (next.beneficiary_id !== beneficiary || next.amount_kobo !== amount) throw new Error("Withdrawal quote did not match.");
      setQuote(next);
    });
  }

  function useMaximumWithdrawal() {
    void run(async () => {
      if (!beneficiary || !balance) return;
      const spendable = Number(balance.available_kobo);
      if (!Number.isSafeInteger(spendable) || spendable <= 0) throw new Error("Available spendable balance is unavailable.");
      const terms = await post<Quote>("/paystack/withdraw/quote", { beneficiary_id: beneficiary, amount_kobo: spendable });
      const fee = terms.fee_kobo;
      const maximum = terms.maximum_kobo;
      const daily = terms.daily_remaining_kobo;
      const serverBalance = terms.available_spendable_balance_kobo;
      if ([fee, maximum, daily, serverBalance].some((value) => value == null)) throw new Error("Withdrawal limits are unavailable.");
      const amount = Math.min(serverBalance! - fee!, maximum!, daily!);
      if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error("No amount is currently eligible for withdrawal.");
      setWithdrawalAmount(`${Math.floor(amount / 100)}.${String(amount % 100).padStart(2, "0")}`);
      setQuote(undefined); setPinStep(false);
    });
  }

  function confirmWithdrawal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const pin = String(new FormData(form).get("pin"));
    form.reset();
    void run(async () => {
      if (!user || !quote?.available || !quote.quote_token) return;
      if (!quote.expires_at || Date.parse(quote.expires_at) <= Date.now()) throw new Error("Quote expired. Review updated terms.");
      const scope = withdrawalScope(quote.beneficiary_id, quote.amount_kobo);
      const row = await post<Withdrawal>("/paystack/withdraw", {
        beneficiary_id: quote.beneficiary_id, amount_kobo: quote.amount_kobo,
        transaction_pin: pin, quote_token: quote.quote_token,
      }, getKey(scope, quote.amount_kobo));
      sessionStorage.removeItem(scope);
      setWithdrawal(row); setQuote(undefined);
      setPinStep(false);
      await refresh();
    });
  }

  function savePin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    form.reset();
    void run(async () => {
      await post("/auth/transaction-pin", {
        pin: data.get("new_pin"), ...(user?.has_transaction_pin ? { current_pin: data.get("current_pin") } : {}),
      });
      await refresh();
    });
  }

  return <section className="mx-auto max-w-5xl space-y-5">
    <header><h1 className="text-3xl font-bold text-amber-300">NGN wallet</h1></header>
    {error && <p role="alert" className="text-amber-200">{error}</p>}
    {balance ? <div className="grid gap-3 sm:grid-cols-2">
      <div className={panel}><h2>Available balance</h2><p className="mt-2 text-xl font-semibold">{money(balance.available_kobo)}</p></div>
      <div className={panel}><h2>Held deposits</h2><p className="mt-2 text-xl font-semibold">{money(balance.held_deposits_kobo)}</p></div>
    </div> : <p role="status">{balanceError ? "Wallet balances are temporarily unavailable." : "Loading wallet balances…"}</p>}
    <section className={panel + " space-y-2"}>
      <h2 className="text-lg font-semibold">NGN wallet eligibility</h2><p className="capitalize">{capabilities?.ngn_wallet_status.replaceAll("_", " ") ?? "Status unavailable"}</p>{!approved && <p>{capabilities?.ngn_bytid_required ? "BytID verification is required by the current NGN policy. Your cryptocurrency status remains separate." : "Your NGN wallet is restricted or under review. Contact support to review eligibility. Bank account management remains available where permitted."}</p>}</section>
    <div className="grid gap-4 lg:grid-cols-2">
      <section className={panel + " space-y-3"}>
        <h2 className="text-lg font-semibold">Add money</h2>
        {(methods?.topify.dedicated || methods?.topify.sandbox_provisioning_available || topifyAccounts.length > 0) && <div className="space-y-2 border-b border-white/10 pb-3">
          <h3 className="font-semibold">Topify bank transfer</h3>
          <p className="text-sm text-zinc-400">{methods?.topify.sandbox_provisioning_available
            ? "Sandbox account provisioning is available for integration testing. No live Topify accounts or deposits are enabled."
            : (methods?.topify.reason ?? "Provider availability is being checked.").replaceAll("_", " ")}</p>
          {methods?.topify.sandbox_provisioning_available && topifyAccounts.length === 0 && <button className={button} disabled={busy || !approved}
            onClick={() => void run(async () => {
              setTopifyAccounts(await post<TopifyAccount[]>("/payments/topify/virtual-account/provision"));
              await refresh();
            })}>Request sandbox bank account</button>}
          {topifyAccounts.map(item => <div key={item.account_number} className="rounded-lg border border-white/10 p-3 text-sm">
            <p>{item.bank_name} · {item.account_name} · {item.status}</p>
            <p className="break-all">{item.account_number}</p>
            <button className={button} onClick={() => void navigator.clipboard.writeText(item.account_number)}>Copy account number</button>
            <p className="mt-1 text-xs text-zinc-500">Topify test-mode account. Do not send real funds.</p>
          </div>)}
          {topifyDeposits.map(item => <p key={item.reference} className="break-all text-sm">
            Topify · {money(item.net_kobo)} net · {item.status.replaceAll("_", " ")} · {item.reference}
          </p>)}
        </div>}
        <p className="text-sm text-zinc-400">Paystack Checkout · {methods?.paystack.checkout
          ? methods.paystack.mode === "test" ? "Sandbox mode" : "Available"
          : paymentReason(methods?.paystack.reason)}</p>
        <p className="text-sm text-zinc-400">Paystack virtual account · {account?.status.replaceAll("_", " ") ?? "Unavailable"}</p>
        {!methods?.paystack.dedicated && <p className="text-sm text-zinc-400">{paymentReason(methods?.paystack.dedicated_reason)}</p>}
        {account?.account_number && <p>{account.bank_name} · {account.account_number} · {account.account_name}</p>}
        {methods?.paystack.dedicated && account?.consent_required && <button className={button} disabled={busy} onClick={() => {
          if (!window.confirm("Paystack will receive the details needed to request your dedicated NGN deposit account. Do you consent?")) return;
          void run(async () => {
            setAccount(await post<Account>("/paystack/virtual-account", { consent_version: "paystack-dva-v1" }));
            for (let attempt = 0; attempt < 6; attempt++) {
              const latest = await customerApi<Account>("/paystack/virtual-account");
              setAccount(latest);
              if (latest.status !== "pending") break;
              await new Promise((resolve) => window.setTimeout(resolve, 2000));
            }
          });
        }}>Agree and request dedicated account</button>}
        {account?.status === "pending" && <button className={button} disabled={busy} onClick={() => void run(async () => {
          for (let attempt = 0; attempt < 6; attempt++) {
            const latest = await customerApi<Account>("/paystack/virtual-account");
            setAccount(latest);
            if (latest.status !== "pending") break;
            await new Promise((resolve) => window.setTimeout(resolve, 2000));
          }
        })}>Refresh account assignment</button>}
        {account?.account_number && <div className="space-y-2 rounded-lg border border-white/10 p-3">
          <p>{account.bank_name} · {account.account_name}</p><p className="break-all">{account.account_number}</p>
          <button className={button} onClick={() => void navigator.clipboard.writeText(account.account_number!)}>Copy account number</button>
          <button className={button} onClick={() => {
            const text = `ALPA GALAXY NGN deposit account\nBank: ${account.bank_name}\nAccount name: ${account.account_name}\nAccount number: ${account.account_number}`;
            if (navigator.share) void navigator.share({ text }); else void navigator.clipboard.writeText(text);
          }}>Share account details</button>
        </div>}
        <form onSubmit={startDeposit} className="space-y-2">
          <label className="block">Deposit amount in NGN<input className={input} inputMode="decimal" name="amount" required /></label>
          <button className={button} disabled={busy || !methods?.paystack.checkout || !user}>Continue to Paystack checkout</button>
        </form>
        {checkoutUrl && deposit?.status === "pending" && <a className="block text-amber-300" href={checkoutUrl} target="_blank" rel="noreferrer">Open secure Paystack checkout</a>}
        {deposit && <div className="border-t border-white/10 pt-3">
          <strong>Deposit receipt</strong>
          <p className="break-all">{deposit.reference} · {money(deposit.amount_kobo)} · {deposit.status.replaceAll("_", " ")}</p>
          <button className={button} disabled={busy} onClick={() => verifyDeposit(deposit.reference)}>Verify deposit</button>
          {deposit.status === "held" && <button className={button} disabled={busy || !approved} onClick={() => verifyDeposit(deposit.reference, true)}>Request held deposit release</button>}
        </div>}
        {deposits.map((item) => <button className="block text-left text-sm text-amber-200" key={item.reference} onClick={() => setDeposit(item)}>
          {money(item.amount_kobo)} · {item.status.replaceAll("_", " ")} · {item.reference}
        </button>)}
        {user && hasSavedDeposit && <button className={button} disabled={busy} onClick={() => {
          if (!window.confirm("This attempt remains in history and will continue to be reconciled. Start a new payment with a fresh reference?")) return;
          archiveDepositAttempt(depositScope()); setHasSavedDeposit(false); setDeposit(undefined); setError("");
        }}>Start New Payment</button>}
      </section>
      <section className={panel + " space-y-3"}>
        <h2 className="text-lg font-semibold">Bank beneficiary</h2>
        <form className="space-y-2" onSubmit={resolveBank}>
          <label className="block">Bank<select className={input} required value={bank} disabled={busy} onChange={(event) => { setBank(event.target.value); setResolved(undefined); }}>
            <option value="">Choose a bank</option>{banks.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
          </select></label>
          <label className="block">Account number<input className={input} inputMode="numeric" value={number} pattern="[0-9]{10}" maxLength={10} required disabled={busy}
            onChange={(event) => { setNumber(event.target.value); setResolved(undefined); }} /></label>
          <button className={button} disabled={busy || capabilities?.bank_account_management_eligible === false}>Resolve account name</button>
        </form>
        {resolved && <div className="space-y-2"><p>{resolved.account_name}</p><p className="text-sm text-zinc-400">Beneficiary ownership requires review.</p>
          <button className={button} disabled={busy} onClick={saveBeneficiary}>Save beneficiary</button></div>}
        {beneficiaries.map((item) => <p className="text-sm" key={item.id}>{item.account_name} · {item.bank_name} ending {item.account_last4} · {item.status.replaceAll("_", " ")}{item.review_reason ? ` · ${item.review_reason}` : ""}</p>)}
      </section>
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <section className={panel + " space-y-3"}>
        <h2 className="text-lg font-semibold">Withdraw to bank</h2>
        <form className="space-y-2" onSubmit={reviewWithdrawal}>
          <label className="block">Approved beneficiary<select className={input} required value={beneficiary} disabled={busy}
            onChange={(event) => { setBeneficiary(event.target.value); setQuote(undefined); setPinStep(false); }}>
            <option value="">Choose a beneficiary</option>
            {beneficiaries.filter((item) => item.status === "verified").map((item) => <option key={item.id} value={item.id}>
              {item.account_name} · {item.bank_name} ending {item.account_last4}
            </option>)}
          </select></label>
          <label className="block">Withdrawal amount in NGN<input className={input} inputMode="decimal" name="amount" required disabled={busy} value={withdrawalAmount} onChange={(event) => { setWithdrawalAmount(event.target.value); setQuote(undefined); setPinStep(false); }} /></label>
          <button type="button" className={button} disabled={busy || !beneficiary || !balance} onClick={useMaximumWithdrawal}>Use maximum eligible amount</button>
          <button className={button} disabled={busy || !beneficiary}>Review withdrawal</button>
        </form>
        {quote && <div className="space-y-2 border-t border-white/10 pt-3">
          <p>Amount {money(quote.amount_kobo)}</p>
          {([["Fee", quote.fee_kobo], ["Total deduction", quote.total_debit_kobo], ["Minimum", quote.minimum_kobo], ["Maximum", quote.maximum_kobo],
            ["Daily limit", quote.daily_limit_kobo], ["Remaining today", quote.daily_remaining_kobo]] as const).map(([label, value]) =>
            value != null && <p key={label}>{label} {money(value)}</p>)}
          {quote.unavailable_reasons.map((reason) => <p key={reason}>{reasons[reason] ?? "Withdrawal is unavailable."}</p>)}
          {quote.available && !pinStep && <button className={button} disabled={busy || !quote.expires_at || Date.parse(quote.expires_at) <= Date.now()} onClick={() => setPinStep(true)}>Continue to transaction PIN</button>}
          {quote.available && pinStep && <form onSubmit={confirmWithdrawal} className="space-y-2">
            <p>Confirm the reviewed amount and destination, then enter your transaction PIN.</p>
            <label className="block">Transaction PIN<input className={input} required name="pin" type="password" inputMode="numeric" autoComplete="off" pattern="[0-9]{4}" maxLength={4} /></label>
            <button className={button} disabled={busy}>Authorize withdrawal</button>
          </form>}
        </div>}
        {withdrawals.map((item) => <button className="block text-left text-sm text-amber-200" key={item.reference} onClick={() => setWithdrawal(item)}>
          {money(item.amount_kobo)} · {item.status.replaceAll("_", " ")}
        </button>)}
        {withdrawal && <div className="space-y-1 border-t border-white/10 pt-3">
          <strong>Withdrawal receipt</strong><p className="break-all">{withdrawal.reference}</p>
          {withdrawal.recipient_name && <p>Recipient {withdrawal.recipient_name}</p>}
          {withdrawal.bank_name && <p>{withdrawal.bank_name} · account ending {withdrawal.account_last4}</p>}
          <p>Status {withdrawal.status === "unknown" ? "Outcome unknown — funds remain reserved pending provider verification" : withdrawal.status.replaceAll("_", " ")}</p>
          <p>Principal {money(withdrawal.amount_kobo)} · Fee {money(withdrawal.fee_kobo)} · Total debit {money(withdrawal.total_debit_kobo)}</p>
          {withdrawal.refund_transaction_id && <p>Refund reference {withdrawal.refund_transaction_id}</p>}
          <button className={button} disabled={busy} onClick={() => void run(async () => {
            setWithdrawal(await customerApi<Withdrawal>("/paystack/withdrawals/" + encodeURIComponent(withdrawal.reference)));
            await refresh();
          })}>Refresh withdrawal status</button>
        </div>}
      </section>
      {user && <section className={panel + " space-y-3"}>
        <h2 className="text-lg font-semibold">Transaction PIN</h2>
        <form onSubmit={savePin} className="space-y-2">
          {user.has_transaction_pin && <label className="block">Current PIN<input className={input} type="password" inputMode="numeric" name="current_pin" autoComplete="off" required pattern="[0-9]{4}" maxLength={4} /></label>}
          <label className="block">New PIN<input className={input} type="password" inputMode="numeric" name="new_pin" autoComplete="off" required pattern="[0-9]{4}" maxLength={4} /></label>
          <button className={button} disabled={busy}>{user.has_transaction_pin ? "Change transaction PIN" : "Set transaction PIN"}</button>
        </form>
      </section>}
    </div>
  </section>;
}
