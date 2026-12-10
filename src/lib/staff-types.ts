export type CustomerSummary = {
  id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  email_address: string;
  mobile_number: string;
  business_name: string | null;
  account_number: string | null;
};

export type AuditEntry = {
  id: string;
  action: string;
  changes: Record<string, unknown>;
  reason: string;
  created_at: string;
  admin: string;
};

export type CustomerDetail = CustomerSummary & {
  gender: string | null;
  date_of_birth: string | null;
  email_verified: boolean;
  account_active: boolean;
  created_at: string | null;
  kyc: { bvn_last4: string | null; nin_last4: string | null; address: string | null; tier: number };
  bank_account: {
    account_number: string;
    bank_name: string;
    status: string;
    is_active: boolean;
    created_at: string | null;
  } | null;
  history: AuditEntry[];
};

export type AccountCheck = {
  status: "ok" | "kyc_incomplete" | "unavailable" | "unknown";
  account_name?: string;
  message?: string;
  checked_at?: number;
};

export const fullName = (c: { first_name: string; middle_name: string | null; last_name: string }) =>
  [c.first_name, c.middle_name, c.last_name].filter(Boolean).join(" ");
