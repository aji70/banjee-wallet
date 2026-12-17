import { API_BASE_URL, TENANT_ID, TENANT_SLUG } from "@/lib/constants";
import type { MobileNetworkId } from "@/lib/constants";
import type {
  AdminMetrics,
  BankSendQuote,
  BettingCompany,
  BillResult,
  CablePackage,
  CableProviderId,
  Disco,
  MeterType,
  UtilityResult,
  Network,
  PortalRecipient,
  RampBankSendResult,
  RampBankSendStatus,
  SellResult,
  UsdcTransferResult,
  PortalTxStatus,
  FundingAccount,
  KycSnapshot,
  PayoutAccount,
  Profile,
  ReferralItem,
  RewardHistoryItem,
  RewardsSummary,
  PayoutRecord,
  ApiEnvelope,
  AuthResponse,
  AuthUser,
  Contact,
  CryptoWallet,
  DataPlan,
  DisputeTicket,
  KycQueueItem,
  ProviderStatus,
  Rates,
  TokenPair,
  Transaction,
  WalletBalance,
} from "@/types";
import { useAuthStore } from "@/store/auth";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  headers?: Record<string, string>;
  skipEnvelope?: boolean;
  /** Avoid refresh↔retry loops on /auth/refresh itself. */
  skipAuthRefresh?: boolean;
};

function tenantHeaders(): Record<string, string> {
  const h: Record<string, string> = {};
  if (TENANT_ID) h["X-Tenant-Id"] = TENANT_ID;
  else if (TENANT_SLUG) h["X-Tenant-Slug"] = TENANT_SLUG;
  return h;
}

function unwrap<T>(json: unknown): T {
  let cur: unknown = json;
  // Peel Nest / gateway envelopes — some paths wrap more than once.
  for (let i = 0; i < 4; i++) {
    if (!isApiEnvelope(cur)) break;
    const env = cur;
    if (!env.success) {
      throw new ApiError(
        (env as { message?: string }).message ?? "Request failed",
        400,
        env,
      );
    }
    cur = env.data;
  }
  return cur as T;
}

/** Nest success envelopes only — never peel a txn payload that happens to have `data`. */
function isApiEnvelope(value: unknown): value is ApiEnvelope<unknown> {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  if (!("success" in row) || !("data" in row)) return false;
  if (typeof row.success !== "boolean") return false;
  // Domain payloads (bank send / sell / bills) carry these — do not treat as envelopes.
  if (
    "ref" in row ||
    "reference" in row ||
    "amountNgn" in row ||
    "amountUsdc" in row ||
    "payoutNgn" in row ||
    "txHash" in row
  ) {
    return false;
  }
  return true;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

/** Prefer the payload itself; if still nested under `data`, dig once. */
function payloadRecord(raw: unknown): Record<string, unknown> {
  let row = asRecord(raw);
  if (
    !pickRef(row) &&
    row.data &&
    typeof row.data === "object" &&
    !Array.isArray(row.data)
  ) {
    row = asRecord(row.data);
  }
  return row;
}

function pickRef(row: Record<string, unknown>): string {
  const direct = strField(row.ref ?? row.reference);
  if (direct) return direct;
  const message = strField(row.message);
  const fromMessage = message.match(/\bRef\s+(\S+)/i);
  return fromMessage?.[1] ?? "";
}

function numField(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }
  if (
    value &&
    typeof value === "object" &&
    "toNumber" in value &&
    typeof (value as { toNumber?: unknown }).toNumber === "function"
  ) {
    const n = (value as { toNumber: () => number }).toNumber();
    return Number.isFinite(n) ? n : fallback;
  }
  return fallback;
}

function strField(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (value == null) return fallback;
  return String(value);
}

function portalStatus(value: unknown): PortalTxStatus {
  const s = strField(value, "processing").toLowerCase();
  if (s === "completed" || s === "paid" || s === "success") return "completed";
  if (s === "failed" || s === "cancelled") return "failed";
  return "processing";
}

function normalizeSellResult(raw: unknown): SellResult {
  const row = payloadRecord(raw);
  return {
    ref: pickRef(row),
    status: portalStatus(row.status),
    amountUsdc: numField(row.amountUsdc ?? row.amount_usdc),
    rateNgn: numField(row.rateNgn ?? row.rate_ngn),
    feeNgn: numField(row.feeNgn ?? row.fee_ngn),
    payoutNgn: numField(
      row.payoutNgn ?? row.payout_ngn ?? row.amountNgn ?? row.amount_ngn,
    ),
    network: strField(row.network, "stellar") === "celo" ? "celo" : "stellar",
    accountName: strField(row.accountName ?? row.account_name),
    bankName: strField(row.bankName ?? row.bank_name),
    accountNumber: strField(row.accountNumber ?? row.account_number),
  };
}

function normalizeBankSendResult(raw: unknown): RampBankSendResult {
  const row = payloadRecord(raw);
  return {
    ref: pickRef(row),
    status: portalStatus(row.status),
    amountNgn: numField(row.amountNgn ?? row.amount_ngn),
    amountUsdc: numField(row.amountUsdc ?? row.amount_usdc),
    network: strField(row.network, "stellar") === "celo" ? "celo" : "stellar",
    accountName: strField(row.accountName ?? row.account_name),
    bankName: strField(row.bankName ?? row.bank_name),
    accountNumber: strField(row.accountNumber ?? row.account_number),
  };
}

function normalizeBankSendStatus(raw: unknown): RampBankSendStatus {
  const row = payloadRecord(raw);
  return {
    ref: pickRef(row),
    status: portalStatus(row.status),
    amountNgn: numField(row.amountNgn ?? row.amount_ngn),
    amountUsdc: numField(row.amountUsdc ?? row.amount_usdc),
    bankName: strField(row.bankName ?? row.bank_name),
    accountName: strField(row.accountName ?? row.account_name),
    accountNumber: strField(row.accountNumber ?? row.account_number),
  };
}

function errorCode(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;
  const err = (body as { error?: unknown }).error;
  if (
    err &&
    typeof err === "object" &&
    typeof (err as { code?: unknown }).code === "string"
  ) {
    return (err as { code: string }).code;
  }
  return null;
}

/** Backend error code (e.g. `INSUFFICIENT_BALANCE`) carried by an ApiError, if any. */
export function apiErrorCode(err: ApiError): string | null {
  return errorCode(err.body);
}

function isAuthFailure(status: number, body: unknown): boolean {
  if (status !== 401 && status !== 403) return false;
  const code = errorCode(body);
  if (!code) return status === 401;
  return [
    "TOKEN_EXPIRED",
    "TOKEN_INVALID",
    "UNAUTHENTICATED",
    "SESSION_EXPIRED",
    "REFRESH_TOKEN_REUSE_DETECTED",
  ].includes(code);
}

/** Single-flight so parallel 401s only rotate once. */
let refreshInFlight: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    const { refreshToken, setTokens, clearSession } = useAuthStore.getState();
    if (!refreshToken) {
      clearSession();
      return null;
    }
    try {
      const pair = await apiFetchRaw<TokenPair>("/auth/refresh", {
        method: "POST",
        body: { refreshToken },
        skipAuthRefresh: true,
      });
      if (!pair?.accessToken || !pair?.refreshToken) {
        clearSession();
        return null;
      }
      setTokens(pair.accessToken, pair.refreshToken);
      return pair.accessToken;
    } catch {
      clearSession();
      return null;
    }
  })().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
}

async function apiFetchRaw<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, token, headers = {}, skipEnvelope } = options;
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...tenantHeaders(),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Network request failed", 0);
  }

  const text = await res.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }

  if (!res.ok) {
    let msg = "Request failed";
    if (json && typeof json === "object") {
      const obj = json as Record<string, unknown>;
      if (typeof obj.message === "string" && obj.message) {
        msg = obj.message;
      } else if (obj.error && typeof obj.error === "object") {
        const err = obj.error as Record<string, unknown>;
        if (typeof err.message === "string" && err.message) msg = err.message;
        else if (typeof err.code === "string") msg = err.code;
      } else if (typeof obj.error === "string" && obj.error) {
        msg = obj.error;
      } else if (res.statusText) {
        msg = res.statusText;
      }
    } else if (res.statusText) {
      msg = res.statusText;
    }
    throw new ApiError(msg, res.status, json);
  }

  if (skipEnvelope) return json as T;
  return unwrap<T>(json);
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  try {
    return await apiFetchRaw<T>(path, options);
  } catch (err) {
    const failed = err instanceof ApiError ? err : null;
    const canRefresh =
      failed &&
      isAuthFailure(failed.status, failed.body) &&
      Boolean(options.token) &&
      !options.skipAuthRefresh &&
      !path.includes("/auth/refresh") &&
      !path.includes("/auth/customer/login") &&
      !path.includes("/auth/admin/login");

    if (!canRefresh) throw err;

    const next = await refreshAccessToken();
    if (!next) {
      throw new ApiError(
        "Your session expired. Please log in again.",
        401,
        failed.body,
      );
    }
    return apiFetchRaw<T>(path, {
      ...options,
      token: next,
      skipAuthRefresh: true,
    });
  }
}

/** Client-side API — live Nest/WhatsApp backend only (no mocks). */
export const api = {
  async customerLogin(phone: string, pin: string): Promise<AuthResponse> {
    return apiFetch<AuthResponse>("/auth/customer/login", {
      method: "POST",
      body: { phone, pin },
    });
  },

  async customerRegister(payload: {
    phone: string;
    fullName: string;
    username: string;
    email?: string;
    pin: string;
    referralCode?: string;
  }): Promise<AuthResponse> {
    return apiFetch<AuthResponse>("/auth/customer/register", {
      method: "POST",
      body: payload,
    });
  },

  async adminLogin(phone: string, pin: string): Promise<AuthResponse> {
    return apiFetch<AuthResponse>("/auth/admin/login", {
      method: "POST",
      body: { phone, pin },
    });
  },

  async refresh(refreshToken: string): Promise<TokenPair> {
    return apiFetch<TokenPair>("/auth/refresh", {
      method: "POST",
      body: { refreshToken },
      skipAuthRefresh: true,
    });
  },

  async logout(token: string) {
    return apiFetch("/auth/logout", { method: "POST", token });
  },

  async me(token: string): Promise<{ userId: string; tenantId: string }> {
    return apiFetch("/auth/me", { token });
  },

  async getNgnBalance(token: string): Promise<WalletBalance> {
    const raw = await apiFetch<{
      balance: { amount: string };
      available: { amount: string };
      locked: { amount: string };
      currency: string;
    }>("/wallet/balance", { token });
    return {
      balance: raw.balance?.amount ?? "0",
      available: raw.available?.amount ?? "0",
      locked: raw.locked?.amount ?? "0",
      currency: raw.currency ?? "NGN",
    };
  },

  async getCryptoWallets(token: string): Promise<CryptoWallet[]> {
    const raw = await apiFetch<CryptoWallet[] | null>("/ramp-portal/wallets", {
      token,
    });
    const list = Array.isArray(raw) ? raw : [];
    return list.map((w) => {
      const usdc = Number(w.balanceUsdc ?? 0);
      const usdt = Number(w.balanceUsdt ?? 0);
      const cusd = Number(w.balanceCusd ?? 0);
      const total =
        w.balanceTotal != null && Number.isFinite(Number(w.balanceTotal))
          ? Number(w.balanceTotal)
          : w.type === "celo"
            ? Math.round((usdc + usdt + cusd) * 1e6) / 1e6
            : usdc;
      return {
        ...w,
        balanceUsdc: usdc,
        balanceUsdt: w.type === "celo" ? usdt : w.balanceUsdt,
        balanceCusd: w.type === "celo" ? cusd : w.balanceCusd,
        balanceTotal: total,
        balanceXlm: w.balanceXlm != null ? Number(w.balanceXlm) : w.balanceXlm,
      };
    });
  },

  async getRampProfile(token: string): Promise<{
    phone: string | null;
    username: string | null;
    whatsappName: string | null;
    email: string | null;
    stellarAddress: string | null;
    celoAddress: string | null;
    isOnboarded: boolean;
  }> {
    return apiFetch("/ramp-portal/profile", { token });
  },

  async getTransactions(
    token: string,
    params?: { limit?: number },
  ): Promise<{ items: Transaction[]; total: number }> {
    const limit = params?.limit ?? 50;
    try {
      const raw = await apiFetch<{
        items: Array<{
          id: string;
          source?: string;
          type: string;
          direction: string;
          status: string;
          amountUsdc?: number;
          amountNgn?: number;
          network?: string | null;
          counterparty?: string | null;
          narration?: string | null;
          reference?: string | null;
          groupKey?: string | null;
          txHash?: string | null;
          txUrl?: string | null;
          createdAt: string;
        }>;
        total: number;
      }>(`/ramp-portal/activity?limit=${limit}`, { token });

      const items: Transaction[] = (raw.items ?? []).map((row) => ({
        id: row.id,
        type: mapPortalType(row.type),
        amountUsdc: row.amountUsdc,
        amountNgn: row.amountNgn,
        status: mapActivityStatus(row.status),
        network:
          row.network === "stellar" || row.network === "celo"
            ? row.network
            : undefined,
        counterparty:
          row.counterparty ?? row.narration ?? row.reference ?? undefined,
        narration: row.narration,
        reference: row.reference ?? row.groupKey,
        direction: row.direction,
        source: row.source === "onchain" ? "onchain" : "ledger",
        groupKey: row.groupKey,
        txHash: row.txHash ?? undefined,
        txUrl: row.txUrl ?? undefined,
        createdAt: row.createdAt,
      }));
      return { items, total: raw.total ?? items.length };
    } catch {
      // Fallback to NGN ledger-only statement if activity route is unavailable
      const raw = await apiFetch<{
        items: Array<{
          id: string;
          direction: string;
          type: string;
          status: string;
          amount: { amount: string };
          narration: string | null;
          reference: string;
          createdAt: string;
        }>;
      }>(`/wallet/statement?limit=${limit}`, { token });

      const items: Transaction[] = raw.items.map((row) => {
        const ngn = Number(row.amount?.amount ?? 0);
        return {
          id: row.id,
          type: mapLedgerType(row.type, row.direction),
          amountNgn: ngn,
          status: mapActivityStatus(row.status),
          counterparty: row.narration ?? row.reference,
          narration: row.narration,
          reference: row.reference,
          direction: row.direction,
          source: "ledger" as const,
          createdAt: row.createdAt,
        };
      });
      return { items, total: items.length };
    }
  },

  async downloadStatement(
    token: string,
    opts: { from: string; to: string; format: "csv" | "pdf" | "json" },
  ): Promise<Blob> {
    const q = new URLSearchParams({
      from: opts.from,
      to: opts.to,
      format: opts.format,
    });
    const res = await fetch(`${API_BASE_URL}/ramp-portal/statement?${q}`, {
      headers: {
        Accept: "*/*",
        ...tenantHeaders(),
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!res.ok) {
      throw new ApiError("Statement download failed", res.status);
    }
    return res.blob();
  },

  async getAdminCustomers(
    token: string,
    params?: { search?: string; page?: number },
  ): Promise<{
    items: Array<{
      id: string;
      phoneE164: string | null;
      fullName: string | null;
      username: string | null;
      status: string;
      createdAt: string;
    }>;
    total: number;
  }> {
    const q = new URLSearchParams();
    if (params?.search) q.set("search", params.search);
    if (params?.page) q.set("page", String(params.page));
    q.set("limit", "50");
    const raw = await apiFetch<{
      items: Array<{
        id: string;
        phoneE164: string | null;
        fullName: string | null;
        username: string | null;
        status: string;
        createdAt: string;
      }>;
      meta?: { total?: number };
    }>(`/admin/customers?${q}`, { token });
    return {
      items: raw.items ?? [],
      total: raw.meta?.total ?? raw.items?.length ?? 0,
    };
  },

  async getAdminCustomerLedger(
    token: string,
    userId: string,
  ): Promise<{
    items: Transaction[];
    reconciliation: {
      onchain: { stellarUsdc: number; celoTotal: number };
      ledgerNgn: { balance: number; available: number; locked: number };
      flags: string[];
    };
  }> {
    const raw = await apiFetch<{
      items: Array<Record<string, unknown>>;
      reconciliation: {
        onchain: { stellarUsdc: number; celoTotal: number };
        ledgerNgn: { balance: number; available: number; locked: number };
        flags: string[];
      };
    }>(`/admin/customers/${userId}/ledger`, { token });

    const items: Transaction[] = (raw.items ?? []).map((row) => ({
      id: String(row.id),
      type: mapPortalType(String(row.type ?? "send")),
      amountUsdc: row.amountUsdc != null ? Number(row.amountUsdc) : undefined,
      amountNgn: row.amountNgn != null ? Number(row.amountNgn) : undefined,
      status: mapActivityStatus(String(row.status ?? "success")),
      network:
        row.network === "stellar" || row.network === "celo"
          ? row.network
          : undefined,
      counterparty: (row.counterparty as string) ?? undefined,
      narration: (row.narration as string) ?? null,
      reference: (row.reference as string) ?? null,
      direction: (row.direction as string) ?? undefined,
      source: row.source === "onchain" ? "onchain" : "ledger",
      txHash: (row.txHash as string) ?? undefined,
      txUrl: (row.txUrl as string) ?? undefined,
      createdAt: String(row.createdAt),
    }));
    return { items, reconciliation: raw.reconciliation };
  },

  async downloadAdminStatement(
    token: string,
    userId: string,
    opts: { from: string; to: string; format: "csv" | "pdf" },
  ): Promise<Blob> {
    const q = new URLSearchParams({
      from: opts.from,
      to: opts.to,
      format: opts.format,
    });
    const res = await fetch(
      `${API_BASE_URL}/admin/customers/${userId}/statement/export?${q}`,
      {
        headers: {
          Accept: "*/*",
          ...tenantHeaders(),
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      },
    );
    if (!res.ok) throw new ApiError("Admin statement failed", res.status);
    return res.blob();
  },

  async getRates(token?: string): Promise<Rates> {
    return apiFetch<Rates>("/ramp-portal/rates", {
      token: token ?? null,
    });
  },

  async getAdminRates(token: string): Promise<Rates> {
    return apiFetch<Rates>("/admin/ramp-rates", { token });
  },

  async updateAdminRates(
    token: string,
    body: {
      sellRateNgn?: number;
      buyRateNgn?: number;
      maxOrderUsdc?: number;
      minBankSendNgn?: number;
      maxBankSendNgn?: number;
      sellFeeNgn?: number;
    },
  ): Promise<Rates> {
    return apiFetch<Rates>("/admin/ramp-rates", {
      method: "PUT",
      token,
      body,
    });
  },

  async getContacts(_token: string): Promise<Contact[]> {
    return [];
  },

  async getDataPlans(
    token: string,
    network: MobileNetworkId,
  ): Promise<DataPlan[]> {
    return apiFetch(
      `/ramp-portal/data-plans?network=${encodeURIComponent(network)}`,
      { token },
    );
  },

  async getBanks(token: string): Promise<{ code: string; name: string }[]> {
    return apiFetch("/payouts/banks", { token });
  },

  async getPayoutAccounts(token: string): Promise<PayoutAccount[]> {
    return apiFetch("/ramp-portal/payout-accounts", { token });
  },

  async resolveAccount(
    token: string,
    accountNumber: string,
    bankCode: string,
  ): Promise<{ accountName: string }> {
    return apiFetch(
      `/payouts/resolve-account?accountNumber=${accountNumber}&bankCode=${bankCode}`,
      { token },
    );
  },

  async getAdminMetrics(token: string): Promise<AdminMetrics> {
    const raw = await apiFetch<Record<string, unknown>>("/admin/dashboard", {
      token,
    });
    const customers = (raw.customers ?? {}) as Record<string, number>;
    const money = (raw.money ?? {}) as {
      totalBalance?: { amount?: string };
      walletsActive?: number;
      volume?: {
        ngnMoved24h?: number;
        usdcMoved24h?: number;
        ngnMovedAllTime?: number;
        usdcMovedAllTime?: number;
        bankSendNgn24h?: number;
        billsNgn24h?: number;
        airtimeNgn24h?: number;
        billsCount24h?: number;
        bankSendCount24h?: number;
      };
    };
    const messaging = (raw.messaging ?? {}) as Record<string, number>;
    const health = (raw.health ?? {}) as Record<string, number>;
    const members = (raw.members ?? {}) as Record<string, number>;
    const floatNgn = Number(money.totalBalance?.amount ?? 0);
    const volume = money.volume ?? {};
    return {
      totalUsers: customers.total ?? 0,
      activeUsers: customers.active ?? 0,
      kycVerified: 0,
      suspendedUsers: customers.suspended ?? 0,
      walletFloatNgn: floatNgn,
      volumeNgn24h: Number(volume.ngnMoved24h ?? 0),
      volumeUsdc24h: Number(volume.usdcMoved24h ?? 0),
      volumeNgnAllTime: Number(volume.ngnMovedAllTime ?? 0),
      volumeUsdcAllTime: Number(volume.usdcMovedAllTime ?? 0),
      billsNgn24h: Number(volume.billsNgn24h ?? 0),
      airtimeNgn24h: Number(volume.airtimeNgn24h ?? 0),
      bankSendNgn24h: Number(volume.bankSendNgn24h ?? 0),
      billsCount24h: Number(volume.billsCount24h ?? 0),
      bankSendCount24h: Number(volume.bankSendCount24h ?? 0),
      volumeNgn: floatNgn,
      avgTxSize: money.walletsActive ?? 0,
      successRate: 100,
      failedTransactions: health.failedWebhooksLast24h ?? 0,
      stellarVaultBalance: 0,
      celoVaultBalance: 0,
      inboundLast24h: messaging.inboundLast24h ?? 0,
      outboundLast24h: messaging.outboundLast24h ?? 0,
      conversationsOpen: messaging.conversationsOpen ?? 0,
      membersTotal: members.total ?? 0,
      generatedAt:
        typeof raw.generatedAt === "string"
          ? raw.generatedAt
          : new Date().toISOString(),
    };
  },

  async getAdminTransactions(token: string): Promise<Transaction[]> {
    try {
      const raw = await apiFetch<{
        items: Array<Record<string, unknown>>;
      }>("/admin/transactions?limit=200", { token });

      return (raw.items ?? []).map((row) => ({
        id: String(row.id),
        type: mapPortalType(String(row.type ?? "send")),
        amountUsdc: row.amountUsdc != null ? Number(row.amountUsdc) : undefined,
        amountNgn: row.amountNgn != null ? Number(row.amountNgn) : undefined,
        status: mapActivityStatus(String(row.status ?? "success")),
        network:
          row.network === "stellar" || row.network === "celo"
            ? row.network
            : undefined,
        counterparty: (row.counterparty as string) ?? undefined,
        narration: (row.narration as string) ?? null,
        reference: (row.reference as string) ?? null,
        provider: (row.provider as string) ?? undefined,
        createdAt: String(row.createdAt),
        metadata: row.userId ? { userId: String(row.userId) } : undefined,
      }));
    } catch {
      // Older backends without GET /admin/transactions — last-resort sample.
      const customers = await this.getAdminCustomers(token, { page: 1 });
      const sample = customers.items.slice(0, 8);
      const chunks = await Promise.all(
        sample.map(async (c) => {
          try {
            const led = await this.getAdminCustomerLedger(token, c.id);
            return led.items.map((tx) => ({
              ...tx,
              counterparty: tx.counterparty ?? c.fullName ?? c.username ?? c.id,
              metadata: { userId: c.id },
            }));
          } catch {
            return [] as Transaction[];
          }
        }),
      );
      return chunks
        .flat()
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 200);
    }
  },

  async getProviders(_token: string): Promise<ProviderStatus[]> {
    return [];
  },

  async getKycQueue(_token: string): Promise<KycQueueItem[]> {
    return [];
  },

  async getDisputes(_token: string): Promise<DisputeTicket[]> {
    return [];
  },

  /** Who a USDC transfer will go to: @username, saved contact or address. */
  async resolveRecipients(
    token: string,
    query: string,
    network: Network,
  ): Promise<PortalRecipient[]> {
    const q = new URLSearchParams({ query, network });
    return apiFetch(`/ramp-portal/recipients?${q}`, { token });
  },

  async sendUsdc(
    token: string,
    body: { recipient: string; amount: string; network: Network; pin: string },
    idempotencyKey: string,
  ): Promise<UsdcTransferResult> {
    return apiFetch("/ramp-portal/transfers/usdc", {
      method: "POST",
      token,
      body,
      headers: { "Idempotency-Key": idempotencyKey },
    });
  },

  async quoteBankSendFromUsdc(
    token: string,
    amountNgn: number,
  ): Promise<BankSendQuote> {
    return apiFetch(`/ramp-portal/bank-sends/quote?amountNgn=${amountNgn}`, {
      token,
    });
  },

  /** Bank transfer paid from USDC — the same fulfilment as WhatsApp's bank send. */
  async bankSendFromUsdc(
    token: string,
    body: {
      bankCode: string;
      accountNumber: string;
      amountNgn: string;
      network: Network;
      pin: string;
    },
    idempotencyKey: string,
  ): Promise<RampBankSendResult> {
    const raw = await apiFetch<unknown>("/ramp-portal/bank-sends", {
      method: "POST",
      token,
      body,
      headers: { "Idempotency-Key": idempotencyKey },
    });
    return normalizeBankSendResult(raw);
  },

  async getRampBankSend(
    token: string,
    ref: string,
  ): Promise<RampBankSendStatus> {
    const raw = await apiFetch<unknown>(
      `/ramp-portal/bank-sends/${encodeURIComponent(ref)}`,
      {
        token,
      },
    );
    return normalizeBankSendStatus(raw);
  },

  /**
   * When the POST response was lost, recover the bank-send reference from the
   * caller's recent ZyRampBankSend rows (not Activity ledger legs, which use
   * PAY-…_credit and never include the account number).
   */
  async findRecentBankSendRef(
    token: string,
    opts: { amountNgn: number; accountHint?: string },
  ): Promise<string | null> {
    const target = Math.round(Number(opts.amountNgn));
    if (!Number.isFinite(target) || target <= 0) return null;
    const hint = (opts.accountHint || "").replace(/\D/g, "").slice(-4);

    try {
      const rows = await apiFetch<
        Array<{
          ref: string;
          amountNgn: number;
          accountNumber?: string;
        }>
      >("/ramp-portal/bank-sends/recent", { token });
      const list = Array.isArray(rows) ? rows : [];
      const match = list.find((row) => {
        if (!row.ref?.trim()) return false;
        if (Math.round(Number(row.amountNgn)) !== target) return false;
        if (hint) {
          const acct = String(row.accountNumber || "").replace(/\D/g, "");
          if (acct && !acct.endsWith(hint)) return false;
        }
        return true;
      });
      if (match?.ref) return match.ref.trim();
      // Same amount, any account — newest first from the API.
      const byAmount = list.find(
        (row) =>
          row.ref?.trim() && Math.round(Number(row.amountNgn)) === target,
      );
      if (byAmount?.ref) return byAmount.ref.trim();
    } catch {
      /* fall through to Activity */
    }

    const { items } = await this.getTransactions(token, { limit: 40 });
    const match = items.find((tx) => {
      const raw = (tx.groupKey || tx.reference || "").trim();
      const ref = raw.replace(/_(?:credit|debit|fund|payout|delivery)$/i, "");
      if (!ref || !/^(bs_|PAY-)/i.test(ref)) return false;
      if (tx.amountNgn != null && Math.round(Number(tx.amountNgn)) !== target) {
        return false;
      }
      return true;
    });
    const raw = (match?.groupKey || match?.reference || "").trim();
    return raw.replace(/_(?:credit|debit|fund|payout|delivery)$/i, "") || null;
  },

  async sellUsdc(
    token: string,
    body: {
      amountUsdc: string;
      network: Network;
      pin: string;
      quotedRateNgn: number;
      payoutAccountId?: number;
    },
    idempotencyKey: string,
  ): Promise<SellResult> {
    const raw = await apiFetch<unknown>("/ramp-portal/sells", {
      method: "POST",
      token,
      body,
      headers: { "Idempotency-Key": idempotencyKey },
    });
    return normalizeSellResult(raw);
  },

  async buyAirtime(
    token: string,
    body: {
      mobileNetwork: MobileNetworkId;
      phone: string;
      amountNgn: string;
      network: Network;
      pin: string;
    },
    idempotencyKey: string,
  ): Promise<BillResult> {
    return apiFetch("/ramp-portal/airtime", {
      method: "POST",
      token,
      body,
      headers: { "Idempotency-Key": idempotencyKey },
    });
  },

  async buyData(
    token: string,
    body: {
      mobileNetwork: MobileNetworkId;
      phone: string;
      planCode: string;
      network: Network;
      pin: string;
    },
    idempotencyKey: string,
  ): Promise<BillResult & { planName: string }> {
    return apiFetch("/ramp-portal/data", {
      method: "POST",
      token,
      body,
      headers: { "Idempotency-Key": idempotencyKey },
    });
  },

  // ── Utility bills ──────────────────────────────────────────────────────────

  async getDiscos(token: string): Promise<Disco[]> {
    return apiFetch("/ramp-portal/bills/electricity/discos", { token });
  },

  async verifyMeter(
    token: string,
    q: { discoCode: string; meterType: MeterType; meterNumber: string },
  ): Promise<{ name: string }> {
    return apiFetch(
      `/ramp-portal/bills/electricity/verify?${new URLSearchParams(q)}`,
      { token },
    );
  },

  async payElectricity(
    token: string,
    body: {
      discoCode: string;
      meterType: MeterType;
      meterNumber: string;
      amountNgn: string;
      network: Network;
      pin: string;
    },
    idempotencyKey: string,
  ): Promise<UtilityResult> {
    return apiFetch("/ramp-portal/bills/electricity", {
      method: "POST",
      token,
      body,
      headers: { "Idempotency-Key": idempotencyKey },
    });
  },

  async getCablePackages(
    token: string,
    provider: CableProviderId,
  ): Promise<CablePackage[]> {
    return apiFetch(`/ramp-portal/bills/cable/packages?provider=${provider}`, {
      token,
    });
  },

  async verifySmartCard(
    token: string,
    q: { provider: CableProviderId; smartCardNumber: string },
  ): Promise<{ name: string }> {
    return apiFetch(
      `/ramp-portal/bills/cable/verify?${new URLSearchParams(q)}`,
      { token },
    );
  },

  async payCable(
    token: string,
    body: {
      provider: CableProviderId;
      packageCode: string;
      smartCardNumber: string;
      network: Network;
      pin: string;
    },
    idempotencyKey: string,
  ): Promise<UtilityResult> {
    return apiFetch("/ramp-portal/bills/cable", {
      method: "POST",
      token,
      body,
      headers: { "Idempotency-Key": idempotencyKey },
    });
  },

  async getBettingCompanies(token: string): Promise<BettingCompany[]> {
    return apiFetch("/ramp-portal/bills/betting/companies", { token });
  },

  async verifyBettingCustomer(
    token: string,
    q: { companyCode: string; customerId: string },
  ): Promise<{ name: string }> {
    return apiFetch(
      `/ramp-portal/bills/betting/verify?${new URLSearchParams(q)}`,
      { token },
    );
  },

  async fundBetting(
    token: string,
    body: {
      companyCode: string;
      customerId: string;
      amountNgn: string;
      network: Network;
      pin: string;
    },
    idempotencyKey: string,
  ): Promise<UtilityResult> {
    return apiFetch("/ramp-portal/bills/betting", {
      method: "POST",
      token,
      body,
      headers: { "Idempotency-Key": idempotencyKey },
    });
  },

  /** Bank transfer paid from the Naira balance. */
  async bankSend(
    token: string,
    body: {
      bankCode: string;
      accountNumber: string;
      amountNgn: string;
      narration?: string;
      pin: string;
    },
    idempotencyKey: string,
  ): Promise<PayoutRecord> {
    return apiFetch<PayoutRecord>("/payouts", {
      method: "POST",
      token,
      body: {
        amount: body.amountNgn,
        bankCode: body.bankCode,
        accountNumber: body.accountNumber,
        narration: body.narration || undefined,
        pin: body.pin,
      },
      headers: { "Idempotency-Key": idempotencyKey },
    });
  },

  async getPayout(
    token: string,
    reference: string,
  ): Promise<PayoutRecord | null> {
    return apiFetch<PayoutRecord | null>(
      `/payouts/${encodeURIComponent(reference)}`,
      {
        token,
      },
    );
  },

  async getFundingAccount(token: string): Promise<FundingAccount | null> {
    try {
      return await apiFetch<FundingAccount | null>("/wallet/funding-account", {
        token,
      });
    } catch (err) {
      // 404 until the payment provider has issued the account.
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  },

  async changePin(
    token: string,
    currentPin: string,
    newPin: string,
  ): Promise<void> {
    await apiFetch<null>("/auth/customer/pin", {
      method: "POST",
      token,
      body: { currentPin, newPin },
    });
  },

  async logoutAll(token: string): Promise<{ revokedSessions: number }> {
    return apiFetch("/auth/logout-all", { method: "POST", token });
  },

  // ── Profile ────────────────────────────────────────────────────────────────

  async getProfile(token: string): Promise<Profile> {
    return apiFetch("/profile", { token });
  },

  async updateProfile(
    token: string,
    body: { fullName?: string; username?: string; email?: string },
  ): Promise<Profile> {
    return apiFetch("/profile", { method: "PATCH", token, body });
  },

  /** `image` is a `data:image/...;base64,` URL, already downsized in the browser. */
  async setAvatar(token: string, image: string): Promise<Profile> {
    return apiFetch("/profile/avatar", {
      method: "PUT",
      token,
      body: { image },
    });
  },

  async removeAvatar(token: string): Promise<Profile> {
    return apiFetch("/profile/avatar", { method: "DELETE", token });
  },

  // ── KYC ────────────────────────────────────────────────────────────────────

  async getKyc(token: string): Promise<KycSnapshot> {
    return apiFetch("/kyc", { token });
  },

  async verifyBvn(
    token: string,
    body: { bvn: string; phoneNumber: string; dateOfBirth: string },
  ): Promise<KycSnapshot> {
    return apiFetch("/kyc/bvn", { method: "POST", token, body });
  },

  async verifyNin(token: string, nin: string): Promise<KycSnapshot> {
    return apiFetch("/kyc/nin", { method: "POST", token, body: { nin } });
  },

  // ── BANJEE Points ──────────────────────────────────────────────────────────

  async getRewards(token: string): Promise<RewardsSummary> {
    return apiFetch("/rewards", { token });
  },

  async getRewardHistory(
    token: string,
    limit = 50,
  ): Promise<RewardHistoryItem[]> {
    return apiFetch(`/rewards/history?limit=${limit}`, { token });
  },

  async getReferrals(token: string): Promise<ReferralItem[]> {
    return apiFetch("/rewards/referrals", { token });
  },

  async applyReferralCode(
    token: string,
    code: string,
  ): Promise<RewardsSummary> {
    return apiFetch("/rewards/referral-code", {
      method: "POST",
      token,
      body: { code },
    });
  },
};

function mapPortalType(type: string): Transaction["type"] {
  const t = type.toLowerCase();
  if (t === "buy") return "buy";
  if (t === "sell") return "sell";
  if (t === "send") return "send";
  if (t === "bank_send") return "bank_send";
  if (t === "airtime") return "airtime";
  if (t === "data") return "data";
  if (t === "electricity") return "electricity";
  if (t === "cable" || t === "cable_tv" || t === "tv") return "cable";
  if (t === "betting") return "betting";
  if (t === "deposit") return "deposit";
  if (t === "refund") return "refund";
  return mapLedgerType(t, "");
}

function mapLedgerType(type: string, direction: string): Transaction["type"] {
  const t = type.toLowerCase();
  if (t.includes("payout") || t.includes("withdraw")) return "bank_send";
  if (t.includes("fund") || t.includes("deposit") || direction === "CREDIT")
    return "deposit";
  if (t.includes("refund")) return "refund";
  if (t.includes("send")) return "send";
  return "bank_send";
}

function mapActivityStatus(status: string): Transaction["status"] {
  const s = status.toLowerCase();
  if (s.includes("fail") || s.includes("cancel")) return "failed";
  if (
    s.includes("success") ||
    s.includes("complete") ||
    s.includes("posted") ||
    s === "settled"
  )
    return "success";
  if (s.includes("process") || s.includes("await") || s.includes("hold"))
    return "processing";
  if (s.includes("revers")) return "reversed";
  return "pending";
}

export type { AuthUser };
