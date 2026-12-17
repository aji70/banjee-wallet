export type UserType = "CUSTOMER" | "ADMIN";

export type UserStatus =
  | "PENDING_VERIFICATION"
  | "ACTIVE"
  | "SUSPENDED"
  | "DEACTIVATED";

export type Network = "stellar" | "celo";

export type TxType =
  | "buy"
  | "sell"
  | "send"
  | "bank_send"
  | "airtime"
  | "data"
  | "electricity"
  | "cable"
  | "betting"
  | "deposit"
  | "refund";

export type TxStatus =
  | "pending"
  | "processing"
  | "success"
  | "failed"
  | "reversed";

export interface AuthUser {
  id: string;
  tenantId: string;
  type: UserType;
  fullName: string | null;
  username: string | null;
  phone: string | null;
  email: string | null;
  status: UserStatus;
  avatarUrl?: string | null;
  kycTier?: number;
  needsPinSetup?: boolean;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: "Bearer";
}

export interface AuthResponse {
  tokens: TokenPair;
  user: AuthUser;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta?: Record<string, unknown>;
  requestId?: string;
  timestamp?: string;
  message?: string;
}

export interface WalletBalance {
  balance: string;
  available: string;
  locked: string;
  currency: string;
}

export interface CryptoWallet {
  id: string;
  type: Network;
  address: string;
  nickname?: string;
  /** Stellar USDC, or Celo USDC leg only (not the full Celo spendable total). */
  balanceUsdc: number;
  balanceUsdt?: number;
  balanceCusd?: number;
  /** Celo digital dollars (USDC+USDT+cUSD) when provided by the API. */
  balanceTotal?: number;
  balanceXlm?: number;
  status: "active" | "pending";
}

export interface Transaction {
  id: string;
  type: TxType;
  amountUsdc?: number;
  amountNgn?: number;
  status: TxStatus;
  network?: Network;
  counterparty?: string;
  narration?: string | null;
  reference?: string | null;
  direction?: "CREDIT" | "DEBIT" | "in" | "out" | string;
  source?: "ledger" | "onchain";
  groupKey?: string | null;
  feeUsdc?: number;
  feeNgn?: number;
  txHash?: string;
  txUrl?: string;
  provider?: string;
  createdAt: string;
  updatedAt?: string;
  metadata?: Record<string, unknown>;
}

export interface Rates {
  sellRateNgn: number;
  buyRateNgn: number;
  maxOrderUsdc?: number;
  minBankSendNgn?: number;
  maxBankSendNgn?: number;
  sellFeeNgn?: number;
  timestamp: string;
  source?: string;
}

export interface Contact {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  username?: string;
  savedAt: string;
}

export interface Bank {
  code: string;
  name: string;
}

export interface DataPlan {
  code: string;
  name: string;
  amountNgn: number;
}

export interface AdminMetrics {
  totalUsers: number;
  activeUsers: number;
  kycVerified: number;
  suspendedUsers?: number;
  /** NGN wallet float (balances held), not turnover. */
  walletFloatNgn: number;
  /** NGN face value moved in the last 24h (bank sends + bills). */
  volumeNgn24h: number;
  /** USDC moved in the last 24h (bank sends + bills). */
  volumeUsdc24h: number;
  /** Lifetime NGN moved (bank sends + bills). */
  volumeNgnAllTime: number;
  volumeUsdcAllTime: number;
  billsNgn24h: number;
  airtimeNgn24h: number;
  bankSendNgn24h: number;
  billsCount24h: number;
  bankSendCount24h: number;
  /** @deprecated use walletFloatNgn — kept for older float page. */
  volumeNgn: number;
  avgTxSize: number;
  successRate: number;
  failedTransactions: number;
  stellarVaultBalance: number;
  celoVaultBalance: number;
  inboundLast24h?: number;
  outboundLast24h?: number;
  conversationsOpen?: number;
  membersTotal?: number;
  generatedAt: string;
}

export interface ProviderStatus {
  name: string;
  status: "up" | "degraded" | "down";
  lastCheck: string;
  balance?: number;
  errors: { message: string; at: string }[];
  successRate?: number;
}

export interface KycQueueItem {
  userId: string;
  name: string;
  email?: string;
  phone?: string;
  submittedAt: string;
  tier: number;
  status: string;
}

export interface DisputeTicket {
  id: string;
  userId: string;
  userName: string;
  category: string;
  subject: string;
  status: "open" | "in_progress" | "closed";
  priority: "low" | "medium" | "high";
  createdAt: string;
  updatedAt: string;
}

export type PayoutStatus =
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED"
  | "REQUIRES_REVIEW";

export interface PayoutRecord {
  reference: string;
  status: PayoutStatus;
  amount: { amount: string; currency: string; formatted: string };
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  narration: string | null;
  providerReference: string | null;
  failureReason: string | null;
  requestedAt: string;
  completedAt: string | null;
}

/** Dedicated bank account that funds the customer's Naira wallet. */
export interface FundingAccount {
  bankName: string;
  bankCode: string;
  accountName: string;
  accountNumber: string;
  currency: string;
  isActive: boolean;
}

export interface PayoutAccount {
  id: number;
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  isDefault: boolean;
  createdAt: string;
}

/* ─── Portal actions (fulfilled by the backend, same as WhatsApp) ─────────── */

export type PortalTxStatus = "completed" | "processing" | "failed";

export interface PortalRecipient {
  address: string;
  label: string;
  displayName: string | null;
  kind: "contact" | "username" | "address";
  knownUser: boolean;
}

export interface UsdcTransferResult {
  status: PortalTxStatus;
  amountUsdc: number;
  network: Network;
  recipient: { label: string; address: string };
  txHash: string;
  txUrl: string;
}

export interface BankSendQuote {
  amountNgn: number;
  amountUsdc: number;
  rateNgn: number;
  minNgn: number;
  maxNgn: number;
}

export interface RampBankSendResult {
  ref: string;
  status: PortalTxStatus;
  amountNgn: number;
  amountUsdc: number;
  network: Network;
  accountName: string;
  bankName: string;
  accountNumber: string;
}

export interface RampBankSendStatus {
  ref: string;
  status: PortalTxStatus;
  amountNgn: number;
  amountUsdc: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
}

export interface SellResult {
  ref: string;
  status: PortalTxStatus;
  amountUsdc: number;
  rateNgn: number;
  feeNgn: number;
  payoutNgn: number;
  network: Network;
  accountName: string;
  bankName: string;
  accountNumber: string;
}

export interface BillResult {
  ref: string;
  status: PortalTxStatus;
  amountNgn: number;
  amountUsdc: number;
  network: Network;
  phone: string;
  mobileNetwork: string;
}

// ── Profile ─────────────────────────────────────────────────────────────────

export type KycTierNumber = 0 | 1 | 2 | 3;
export type KycStatusValue = "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";

export interface Profile {
  id: string;
  fullName: string | null;
  username: string | null;
  phone: string | null;
  email: string | null;
  avatarUrl: string | null;
  kycTier: KycTierNumber;
  kycStatus: KycStatusValue;
  /** The name comes from a verified BVN once tier 1 is reached. */
  nameLocked: boolean;
  usernameChangeAvailableAt: string | null;
  createdAt: string;
}

// ── KYC ─────────────────────────────────────────────────────────────────────

export type KycLevel = "TIER_0" | "TIER_1" | "TIER_2" | "TIER_3";

export interface KycSnapshot {
  level: KycLevel;
  status: KycStatusValue;
  bvnVerified: boolean;
  ninVerified: boolean;
  bvnLast4: string | null;
  ninLast4: string | null;
  verifiedName: string | null;
  limits: {
    singleFundingNaira: number | null;
    dailyFundingNaira: number | null;
    permanentAccount: boolean;
  };
  canHoldPermanentAccount: boolean;
  rejectionReason: string | null;
  verifiedAt: string | null;
  nextStep: string | null;
}

// ── BANJEE Points ───────────────────────────────────────────────────────────

export type RewardReason =
  | "SIGNUP"
  | "DAILY_CHECK_IN"
  | "STREAK_BONUS"
  | "TRANSACTION_MILESTONE"
  | "REFERRAL_REFERRER"
  | "REFERRAL_REFEREE"
  | "ADJUSTMENT";

export interface RewardsSummary {
  balance: number;
  lifetimePoints: number;
  streak: {
    current: number;
    longest: number;
    checkedInToday: boolean;
    dailyPoints: number;
    nextBonus: { days: number; points: number } | null;
    bonuses: { days: number; points: number }[];
  };
  transactions: {
    completed: number;
    qualifyingAmountNgn: number;
    nextMilestone: { count: number; points: number } | null;
    milestones: { count: number; points: number; achieved: boolean }[];
  };
  referral: {
    code: string;
    referrerPoints: number;
    refereePoints: number;
    pending: number;
    rewarded: number;
    pointsEarned: number;
    canApplyCode: boolean;
    referredBy: string | null;
  };
  signupPoints: number;
}

export interface RewardHistoryItem {
  id: string;
  reason: RewardReason;
  points: number;
  label: string;
  createdAt: string;
}

export interface ReferralItem {
  id: string;
  name: string;
  status: "PENDING" | "REWARDED" | "REJECTED";
  rejectionReason: string | null;
  createdAt: string;
  rewardedAt: string | null;
}

// ── Utility bills ───────────────────────────────────────────────────────────

export type MeterType = "prepaid" | "postpaid";
export type CableProviderId = "dstv" | "gotv" | "startimes" | "showmax";

export interface Disco {
  code: string;
  name: string;
  minNgn: number;
  maxNgn: number;
  meterTypes: MeterType[];
}

export interface CablePackage {
  code: string;
  name: string;
  amountNgn: number;
}

export interface BettingCompany {
  code: string;
  name: string;
  minNgn: number;
  maxNgn: number;
}

export interface UtilityResult {
  ref: string;
  status: PortalTxStatus;
  vertical: "electricity" | "cable" | "betting";
  amountNgn: number;
  amountUsdc: number;
  network: Network;
  productLabel: string;
  customerId: string;
  customerName: string;
  meterToken: string | null;
}
