export type Onboarding = {
  user_id: string;
  first_name: string;
  last_name: string;
  /** The rest of what the BVN check compares, so the KYC step can show and correct it. */
  middle_name: string | null;
  date_of_birth: string | null; // YYYY-MM-DD
  gender: string | null;
  /** True once the BVN is verified: identity can then only be changed by staff. */
  identity_locked: boolean;
  email_address: string;
  email_verified: boolean;
  transaction_pin_set: boolean;
  kyc: {
    tier: number;
    bvn_present: boolean;
    nin_present: boolean;
    address_present: boolean;
    /** Failed BVN checks left before a 24-hour wait. */
    bvn_attempts_left: number;
  };
  kyc_complete: boolean;
  settlement_account_ready: boolean;
  merchant_created: boolean;
  business_name: string | null;
  pending_business_name: string | null;
  ready_to_accept_payments: boolean;
};

/** Live charges move real money; test charges are simulated. */
export type Mode = "live" | "test";

export type TestProfile = {
  keys_issued: boolean;
  public_key: string | null;
  secret_key_preview: string | null;
  webhook_url: string | null;
  webhook_configured: boolean;
};

export type Merchant = {
  merchant_id: string;
  business_name: string;
  public_key: string;
  secret_key_preview: string;
  webhook_url: string | null;
  webhook_configured: boolean;
  test: TestProfile;
  is_active: boolean;
  settlement_account_number: string | null;
  settlement_bank: string | null;
};

export type ChargeStatus = "pending" | "paid" | "expired";

export type Charge = {
  reference: string;
  amount: string;
  currency: string;
  status: ChargeStatus;
  method: "wallet" | "transfer" | "simulated" | null;
  livemode?: boolean;
  created_at: string | null;
  paid_at: string | null;
  expires_at: string | null;
};

export type ChargePage = {
  charges: Charge[];
  page: number;
  per_page: number;
  total: number;
  summary: { paid_count: number; paid_amount: string };
  mode?: Mode;
};

export type IssuedKeys = {
  merchant_id: string;
  business_name: string;
  public_key: string;
  secret_key: string;
  webhook_url: string | null;
  webhook_secret: string | null;
  test?: { public_key: string; secret_key: string; webhook_secret: string };
};
