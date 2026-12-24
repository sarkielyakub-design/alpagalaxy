export type VerificationCapabilities = {
  account_status: string;
  email_verified: boolean | null;
  ngn_wallet_status: string;
  ngn_wallet_eligible?: boolean;
  ngn_bytid_required?: boolean;
  crypto_verification_status: string;
  deposit_eligible: boolean;
  withdrawal_eligible: boolean;
  bank_account_management_eligible: boolean;
  utility_purchase_eligible: boolean;
  crypto_trading_eligible: boolean;
  restrictions: string[];
};
