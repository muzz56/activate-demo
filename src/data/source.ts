import type { CardFormValues } from '../components/CardFields';
import type { Condition, SimOption } from '../data/catalog';
import type { Account, Address, DevicePurchase, Flow, ImeiResult, PaymentMethod, PhoneOrder, Quote, UpgradeDraft } from '../store/types';

/**
 * The one seam between screens and data. Screens call a NimbusSource and never know
 * whether it is the live Nimbus API or the offline mock layer. The source is picked
 * once per page load (see ./index.ts) and never flips mid-journey.
 */
export type SourceKind = 'api' | 'mock';

export type Result<T> = { ok: true; value: T } | { ok: false; error: string; code?: string };

export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const fail = (error: string, code?: string): Result<never> => ({ ok: false, error, code });

/** Order status as both sources report it (the API's OrderStatus enum). */
export type OrderStatus = 'PLACED' | 'PROCESSING' | 'SHIPPED' | 'READY_FOR_PICKUP' | 'DELIVERED' | 'COMPLETED' | 'CANCELLED' | 'FAILED';

export interface LiveEsim {
  id: string;
  status: 'REQUESTED' | 'DOWNLOADING' | 'INSTALLED' | 'FAILED';
  progress: number;
  activationCode: string;
  failureReason: string | null;
}

export interface LiveOrder {
  id: string;
  number: string;
  status: OrderStatus;
  isTerminal: boolean;
  esim: LiveEsim | null;
  /** How updates are arriving, for the status line. */
  transport?: 'stream' | 'poll' | 'local';
}

export interface DemoShortcuts {
  newCustomer: { name: string; email: string };
  noLine: string;
  withLine: string;
}

export interface SignedIn {
  user: { email: string; name: string };
  hasLine: boolean;
}

export interface ActivationResult {
  account: Account;
  order: LiveOrder;
}

export interface UpgradeTotals {
  price: number;
  credit: number;
  down: number;
  monthlyDevice: number;
  dueToday: number;
  tax: number;
}

export interface NimbusSource {
  kind: SourceKind;
  shortcuts(): DemoShortcuts;
  /** A SIM card number this source will accept, for the sample button. */
  sampleIccid(): string;

  /* Sign-in with an emailed one-time code. */
  requestSignInCode(email: string, mode: 'create' | 'signin'): Promise<Result<{ demoCode: string | null }>>;
  verifySignInCode(email: string, code: string, name?: string): Promise<Result<SignedIn>>;

  /* Accounts. */
  explore(): Promise<Result<Account>>;
  loadAccount(user: { email: string; name: string }): Promise<Result<Account>>;
  refreshAccount(current: Account): Promise<Result<Account>>;

  /* Activation. */
  /** Prices the SIM choice; a phone already picked and a chosen number carry over to the quote. */
  createQuote(args: { planId: string; simOption: SimOption; iccid: string; previous: Quote | null; purchase: DevicePurchase | null; phoneNumber: string | null }): Promise<Result<Quote>>;
  /** Adds, changes or removes the phone on the activation order. */
  setDevice(quote: Quote, purchase: DevicePurchase | null): Promise<Result<Quote>>;
  /** Four free numbers to choose from for the new line. */
  availableNumbers(areaCode: string): Promise<Result<string[]>>;
  /** Live only: an account promo or voucher, credited to the balance. */
  applyAccountPromo?(code: string): Promise<Result<{ balance: number; promos: { code: string; label: string; credit: number }[] }>>;
  checkSim(iccid: string): Promise<Result<true>>;
  checkDevice(imei: string): Promise<Result<ImeiResult>>;
  setShipping(quote: Quote, address: Address): Promise<Result<Quote>>;
  applyPromo(flow: Flow, code: string): Promise<Result<{ code: string; quote: Quote | null }>>;
  removePromo(flow: Flow): Promise<Result<Quote | null>>;
  submitActivation(args: { flow: Flow; card: CardFormValues; autopay: boolean; idempotencyKey: string }): Promise<Result<ActivationResult>>;
  retryEsim(orderId: string): Promise<Result<LiveEsim>>;

  /** Live order status. Returns a function that stops watching. */
  watchOrder(order: { id: string; status: OrderStatus; delivery?: 'ship' | 'pickup' | 'none' }, onUpdate: (o: LiveOrder) => void, onError: (message: string) => void): () => void;

  /* Phone upgrade. */
  tradeInQuote(modelId: string, condition: Condition): Promise<Result<{ credit: number; quoteId: string | null }>>;
  upgradeTotals(draft: UpgradeDraft, local: UpgradeTotals): Promise<Result<UpgradeTotals>>;
  placeUpgrade(args: {
    account: Account;
    draft: UpgradeDraft;
    totals: UpgradeTotals;
    delivery: PhoneOrder['delivery'];
    newCard: CardFormValues | null;
    idempotencyKey: string;
  }): Promise<Result<{ order: PhoneOrder; card: PaymentMethod; account?: Account }>>;

  signOut(): Promise<void>;
}
