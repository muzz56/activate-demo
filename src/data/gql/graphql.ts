/* eslint-disable */
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /** ISO-8601 timestamp, e.g. 2026-12-15T18:30:00.000Z */
  DateTime: { input: string; output: string; }
  /** Arbitrary JSON value */
  JSON: { input: Record<string, unknown>; output: Record<string, unknown>; }
};

export type Account = {
  __typename: 'Account';
  accountNumber: Scalars['String']['output'];
  /** Promo codes applied to this account with applyAccountPromo, newest first. */
  appliedPromos: Array<AppliedPromo>;
  autopay: Scalars['Boolean']['output'];
  /** Positive means money owed; negative means credit on the account. */
  balance: Money;
  id: Scalars['ID']['output'];
  status: AccountStatus;
  subscriptions: Array<Subscription>;
  transactions: TransactionConnection;
};


export type AccountTransactionsArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
};

export type AccountPromoResult = Account | InvalidCodeError | ValidationError;

export type AccountStatus =
  | 'ACTIVE'
  | 'PAYMENT_DUE'
  | 'SUSPENDED';

export type AddFundsInput = {
  amountCents: Scalars['Int']['input'];
  idempotencyKey: Scalars['String']['input'];
  paymentMethodId: Scalars['ID']['input'];
};

export type AddOn = {
  __typename: 'AddOn';
  amount: Scalars['Int']['output'];
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  kind: AddOnKind;
  name: Scalars['String']['output'];
  price: Money;
  unit: Scalars['String']['output'];
};

export type AddOnKind =
  | 'DATA'
  | 'HOTSPOT'
  | 'INTL'
  | 'ROAM';

export type AddPaymentMethodInput = {
  /** Or a test card for the gateway to tokenize on your behalf. */
  card?: InputMaybe<TestCardInput>;
  makeDefault?: InputMaybe<Scalars['Boolean']['input']>;
  /** A token from POST /api/mock/payments/v1/tokens (preferred: the card never touches the gateway). */
  token?: InputMaybe<Scalars['String']['input']>;
};

export type Address = {
  __typename: 'Address';
  city: Scalars['String']['output'];
  line1: Scalars['String']['output'];
  line2?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  state: Scalars['String']['output'];
  zip: Scalars['String']['output'];
};

export type AddressInput = {
  city: Scalars['String']['input'];
  line1: Scalars['String']['input'];
  line2?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  /** Two-letter US state code */
  state: Scalars['String']['input'];
  /** 5-digit ZIP */
  zip: Scalars['String']['input'];
};

export type AppliedPromo = {
  __typename: 'AppliedPromo';
  appliedAt: Scalars['DateTime']['output'];
  code: Scalars['String']['output'];
  /** Credit added to the balance. */
  credit: Money;
  label: Scalars['String']['output'];
};

export type AuthPayload = {
  __typename: 'AuthPayload';
  accessToken: Scalars['String']['output'];
  /** When the access token expires. Refresh before this. */
  accessTokenExpiresAt: Scalars['DateTime']['output'];
  customer: Customer;
  isNewCustomer: Scalars['Boolean']['output'];
  refreshToken: Scalars['String']['output'];
};

export type BreakerState =
  | 'CLOSED'
  | 'HALF_OPEN'
  | 'OPEN';

export type CardBrand =
  | 'AMEX'
  | 'DISCOVER'
  | 'MASTERCARD'
  | 'VISA';

export type CardOption = {
  __typename: 'CardOption';
  label: Scalars['String']['output'];
  number: Scalars['String']['output'];
};

export type ChangePlanInput = {
  planId: Scalars['ID']['input'];
  subscriptionId: Scalars['ID']['input'];
  timing?: InputMaybe<PlanChangeTiming>;
};

export type CheckoutStep =
  | 'PAYMENT'
  | 'REVIEW'
  | 'SHIPPING'
  | 'SIGN_IN'
  | 'SIM'
  | 'SUBMITTED';

export type Customer = {
  __typename: 'Customer';
  account?: Maybe<Account>;
  createdAt: Scalars['DateTime']['output'];
  demoFaults: Array<ServiceFault>;
  email: Scalars['String']['output'];
  esimProfiles: Array<EsimProfile>;
  id: Scalars['ID']['output'];
  isDemo: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  notifications: Array<Notification>;
  /** The newest open activation quote, for resuming a checkout. */
  openQuote?: Maybe<Quote>;
  orders: OrderConnection;
  paymentMethods: Array<PaymentMethod>;
  phone?: Maybe<Scalars['String']['output']>;
  portRequests: Array<PortRequest>;
  referral: ReferralSummary;
  /** Demo data only: when this account and everything in it is deleted. Each sign-in or refresh pushes it back. Null for real accounts. */
  sandboxExpiresAt?: Maybe<Scalars['DateTime']['output']>;
  unreadNotificationCount: Scalars['Int']['output'];
};


export type CustomerNotificationsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
  unreadOnly?: InputMaybe<Scalars['Boolean']['input']>;
};


export type CustomerOrdersArgs = {
  after?: InputMaybe<Scalars['String']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  type?: InputMaybe<OrderType>;
};

export type DailyUsage = {
  __typename: 'DailyUsage';
  dataGb: Scalars['Float']['output'];
  date: Scalars['String']['output'];
  minutes: Scalars['Int']['output'];
  texts: Scalars['Int']['output'];
};

export type Delivery = {
  __typename: 'Delivery';
  address?: Maybe<Address>;
  method: DeliveryMethod;
  store?: Maybe<Store>;
};

export type DeliveryMethod =
  | 'NONE'
  | 'PICKUP'
  | 'SHIP';

export type DemoUser = {
  __typename: 'DemoUser';
  description: Scalars['String']['output'];
  email: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type Device = {
  __typename: 'Device';
  blurb: Scalars['String']['output'];
  colors: Array<DeviceColor>;
  foldable: Scalars['Boolean']['output'];
  /** Lowest variant price */
  fromPrice?: Maybe<Money>;
  id: Scalars['ID']['output'];
  maker: Scalars['String']['output'];
  name: Scalars['String']['output'];
  specs: Array<Scalars['String']['output']>;
  variants: Array<DeviceVariant>;
};

export type DeviceColor = {
  __typename: 'DeviceColor';
  hex: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  /** Ids this finish had before the brand-safe rename (e.g. dusk for midnight). SKUs built from them still work. */
  legacyIds: Array<Scalars['ID']['output']>;
  name: Scalars['String']['output'];
};

export type DeviceCompatibility = {
  __typename: 'DeviceCompatibility';
  compatible: Scalars['Boolean']['output'];
  esimCapable: Scalars['Boolean']['output'];
  imei: Scalars['String']['output'];
  model: Scalars['String']['output'];
  reason?: Maybe<Scalars['String']['output']>;
};

export type DeviceCondition =
  | 'CRACKED'
  | 'DEAD'
  | 'GOOD';

export type DeviceFinancing = {
  __typename: 'DeviceFinancing';
  monthlyPayment: Money;
  monthsLeft: Scalars['Int']['output'];
  /** Still to pay: monthlyPayment x monthsLeft. */
  remaining: Money;
};

/** A purchasable variant. Price and stock come from the inventory service. */
export type DeviceVariant = {
  __typename: 'DeviceVariant';
  colorId: Scalars['ID']['output'];
  inStock: Scalars['Boolean']['output'];
  price: Money;
  sku: Scalars['ID']['output'];
  stock: Scalars['Int']['output'];
  storageGb: Scalars['Int']['output'];
  storageLabel: Scalars['String']['output'];
};

export type EsimProfile = {
  __typename: 'EsimProfile';
  /** LPA string to encode as a QR code, or paste into the phone's eSIM settings. */
  activationCode: Scalars['String']['output'];
  failureReason?: Maybe<Scalars['String']['output']>;
  iccid: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  /** True once status is INSTALLED or FAILED: stop polling. */
  isTerminal: Scalars['Boolean']['output'];
  orderId?: Maybe<Scalars['ID']['output']>;
  progress: Scalars['Int']['output'];
  status: EsimStatus;
  updatedAt: Scalars['DateTime']['output'];
};

export type EsimResult = EsimProfile | NotEligibleError | ServiceUnavailableError;

export type EsimStatus =
  | 'DOWNLOADING'
  | 'FAILED'
  | 'INSTALLED'
  | 'REQUESTED';

export type FaultMode =
  /** Every call fails; the circuit breaker opens */
  | 'DOWN'
  /** The first attempt fails; the retry succeeds */
  | 'FLAKY'
  | 'NONE'
  /** Business rejection: decline, failed eSIM, rejected port, out of stock */
  | 'REJECT'
  /** Responses take longer than the adapter timeout */
  | 'SLOW';

export type FieldIssue = {
  __typename: 'FieldIssue';
  field: Scalars['String']['output'];
  message: Scalars['String']['output'];
};

export type FinancingInput = {
  downPaymentCents?: InputMaybe<Scalars['Int']['input']>;
  sku: Scalars['ID']['input'];
  tradeInQuoteId?: InputMaybe<Scalars['ID']['input']>;
};

export type FinancingQuote = {
  __typename: 'FinancingQuote';
  aprPercent: Scalars['Float']['output'];
  devicePrice: Money;
  downPayment: Money;
  dueToday: Money;
  financedAmount: Money;
  monthlyPayment: Money;
  months: Scalars['Int']['output'];
  sku: Scalars['ID']['output'];
  tradeInCredit: Money;
};

export type Health = {
  __typename: 'Health';
  database: Scalars['Boolean']['output'];
  demoMode: Scalars['Boolean']['output'];
  ok: Scalars['Boolean']['output'];
  services: Array<ServiceHealth>;
  time: Scalars['DateTime']['output'];
  version: Scalars['String']['output'];
};

export type InvalidCodeError = UserError & {
  __typename: 'InvalidCodeError';
  code: Scalars['String']['output'];
  codeEntered: Scalars['String']['output'];
  message: Scalars['String']['output'];
};

export type InvalidSignInCodeError = UserError & {
  __typename: 'InvalidSignInCodeError';
  attemptsLeft: Scalars['Int']['output'];
  code: Scalars['String']['output'];
  message: Scalars['String']['output'];
};

/** The phone on a line. */
export type LineDevice = {
  __typename: 'LineDevice';
  color?: Maybe<DeviceColor>;
  device: Device;
  /** Null when the phone is paid off or was bought outright. */
  financing?: Maybe<DeviceFinancing>;
  /** When it arrived. Null if unknown. */
  since?: Maybe<Scalars['DateTime']['output']>;
  sku: Scalars['ID']['output'];
  storageGb: Scalars['Int']['output'];
  storageLabel: Scalars['String']['output'];
};

export type LineItem = {
  __typename: 'LineItem';
  amount: Money;
  detail?: Maybe<Scalars['String']['output']>;
  label: Scalars['String']['output'];
  monthly: Scalars['Boolean']['output'];
};

/** An amount of money in US dollars. */
export type Money = {
  __typename: 'Money';
  /** Dollars as a decimal, e.g. 35.0 */
  amount: Scalars['Float']['output'];
  cents: Scalars['Int']['output'];
  currency: Scalars['String']['output'];
  /** Display string, e.g. $35.00 */
  formatted: Scalars['String']['output'];
};

export type Mutation = {
  __typename: 'Mutation';
  /** Charges a card and credits the balance. Clears a payment-due status once the balance is paid. */
  addFunds: PaymentResult;
  /** Saves a card from a token, or tokenizes a test card through the payments service. */
  addPaymentMethod: PaymentMethodResult;
  /** Applies a promo code to the account as balance credit, once per code: CLOUD9 ($9), SKYHIGH (20% of the plan), or a checkout code like WELCOME10. */
  applyAccountPromo: AccountPromoResult;
  /** Applies a checkout promo; returns InvalidCodeError with the reason if it does not apply. */
  applyPromoCode: QuoteResult;
  /** Cancels an order that has not shipped and refunds its payment. */
  cancelOrder: Order;
  /** Cancels a plan change scheduled for the next cycle. */
  cancelPendingPlanChange: Subscription;
  /** Switches plan now (difference charged to the balance) or at the next cycle. */
  changePlan: Subscription;
  /** Invites a friend. You earn $25 credit when they sign up. */
  inviteFriend: Referral;
  /** Marks notifications read (all of them when ids is omitted). Returns how many changed. */
  markNotificationsRead: Scalars['Int']['output'];
  /** Reserves stock, charges what is due today and places a phone order for shipping or pickup. */
  placeUpgradeOrder: OrderResult;
  /** Buys an add-on for this cycle with the account balance or the default card. */
  purchaseAddOn: OrderResult;
  /** Redeems a voucher onto the balance. Demo codes (GIFT10, GIFT25, ...) work once per customer. */
  redeemVoucher: VoucherResult;
  /** Rotates the refresh token. Reusing an old refresh token revokes the whole session. */
  refreshSession: AuthPayload;
  /** Deletes a saved card. */
  removePaymentMethod: Scalars['Boolean']['output'];
  /** Removes the promo from a quote. */
  removePromoCode: QuoteResult;
  /** Extends an expired or expiring quote and re-prices it. */
  renewQuote: QuoteResult;
  /** Starts email sign-in. In demo mode the response includes the code. */
  requestSignInCode: SignInCodeSent;
  /** Restores the signed-in customer's data to its seeded state (a demo sandbox gets its fixture back). */
  resetDemoData: Customer;
  /** Requests a fresh eSIM profile for an activation order whose download failed. */
  retryEsimInstall: EsimResult;
  /** Chooses a number from availableNumbers for the new line, or clears the choice. */
  selectPhoneNumber: QuoteResult;
  /** Chooses eSIM, a shipped SIM card, or a SIM the customer already has. */
  selectSim: QuoteResult;
  /** Turns auto-pay on (requires a card) or off. */
  setAutopay: Account;
  /** Makes a saved card the default. */
  setDefaultPaymentMethod: PaymentMethod;
  /** Adds a phone to the activation (paid today or financed), or removes it. */
  setQuoteDevice: QuoteResult;
  /** Chooses which saved card pays for the activation and future renewals. */
  setQuotePaymentMethod: QuoteResult;
  /** Demo: make a mock downstream service misbehave for your requests only. */
  setServiceFault: Array<ServiceFault>;
  /** Sets the delivery address for a shipped SIM. */
  setShippingAddress: QuoteResult;
  /** Revokes the session the refresh token belongs to. */
  signOut: Scalars['Boolean']['output'];
  /** Starts an activation checkout for a plan. Works before sign-in; the quote is claimed on first signed-in use. */
  startActivation: QuoteResult;
  /** Charges the card and places the activation order. Safe to retry with the same idempotency key. */
  submitActivation: OrderResult;
  /** Starts transferring a number in from another provider. */
  submitPortRequest: PortRequestResult;
  /** Updates your name or contact phone. */
  updateProfile: Customer;
  /** Verifies the code. Creates the customer on first sign-in. */
  verifySignInCode: VerifySignInResult;
};


export type MutationAddFundsArgs = {
  input: AddFundsInput;
};


export type MutationAddPaymentMethodArgs = {
  input: AddPaymentMethodInput;
};


export type MutationApplyAccountPromoArgs = {
  code: Scalars['String']['input'];
};


export type MutationApplyPromoCodeArgs = {
  input: QuotePromoInput;
};


export type MutationCancelOrderArgs = {
  orderId: Scalars['ID']['input'];
};


export type MutationCancelPendingPlanChangeArgs = {
  subscriptionId: Scalars['ID']['input'];
};


export type MutationChangePlanArgs = {
  input: ChangePlanInput;
};


export type MutationInviteFriendArgs = {
  email: Scalars['String']['input'];
};


export type MutationMarkNotificationsReadArgs = {
  ids?: InputMaybe<Array<Scalars['ID']['input']>>;
};


export type MutationPlaceUpgradeOrderArgs = {
  input: PlaceUpgradeOrderInput;
};


export type MutationPurchaseAddOnArgs = {
  input: PurchaseAddOnInput;
};


export type MutationRedeemVoucherArgs = {
  code: Scalars['String']['input'];
};


export type MutationRefreshSessionArgs = {
  refreshToken: Scalars['String']['input'];
};


export type MutationRemovePaymentMethodArgs = {
  id: Scalars['ID']['input'];
};


export type MutationRemovePromoCodeArgs = {
  quoteId: Scalars['ID']['input'];
};


export type MutationRenewQuoteArgs = {
  quoteId: Scalars['ID']['input'];
};


export type MutationRequestSignInCodeArgs = {
  email: Scalars['String']['input'];
};


export type MutationRetryEsimInstallArgs = {
  orderId: Scalars['ID']['input'];
};


export type MutationSelectPhoneNumberArgs = {
  input: SelectPhoneNumberInput;
};


export type MutationSelectSimArgs = {
  input: SelectSimInput;
};


export type MutationSetAutopayArgs = {
  enabled: Scalars['Boolean']['input'];
  paymentMethodId?: InputMaybe<Scalars['ID']['input']>;
};


export type MutationSetDefaultPaymentMethodArgs = {
  id: Scalars['ID']['input'];
};


export type MutationSetQuoteDeviceArgs = {
  input: QuoteDeviceInput;
};


export type MutationSetQuotePaymentMethodArgs = {
  input: QuotePaymentInput;
};


export type MutationSetServiceFaultArgs = {
  mode: FaultMode;
  service: ServiceName;
};


export type MutationSetShippingAddressArgs = {
  input: ShippingInput;
};


export type MutationSignOutArgs = {
  refreshToken: Scalars['String']['input'];
};


export type MutationStartActivationArgs = {
  input: StartActivationInput;
};


export type MutationSubmitActivationArgs = {
  input: SubmitActivationInput;
};


export type MutationSubmitPortRequestArgs = {
  input: SubmitPortRequestInput;
};


export type MutationUpdateProfileArgs = {
  input: UpdateProfileInput;
};


export type MutationVerifySignInCodeArgs = {
  code: Scalars['String']['input'];
  email: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
};

export type NotEligibleError = UserError & {
  __typename: 'NotEligibleError';
  code: Scalars['String']['output'];
  message: Scalars['String']['output'];
  reason: Scalars['String']['output'];
};

export type Notification = {
  __typename: 'Notification';
  body: Scalars['String']['output'];
  channel: NotificationChannel;
  createdAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  read: Scalars['Boolean']['output'];
  title: Scalars['String']['output'];
};

export type NotificationChannel =
  | 'EMAIL'
  | 'IN_APP'
  | 'PUSH'
  | 'SMS';

export type Order = {
  __typename: 'Order';
  canCancel: Scalars['Boolean']['output'];
  delivery?: Maybe<Delivery>;
  /** Free-form details per type, e.g. sku, trade-in, financing for upgrades. */
  details: Scalars['JSON']['output'];
  discount: Money;
  dueToday: Money;
  esimProfile?: Maybe<EsimProfile>;
  events: Array<OrderEvent>;
  id: Scalars['ID']['output'];
  /** True once the order can no longer change: stop polling. */
  isTerminal: Scalars['Boolean']['output'];
  lines: Array<LineItem>;
  monthly: Money;
  number: Scalars['String']['output'];
  payment?: Maybe<Payment>;
  placedAt: Scalars['DateTime']['output'];
  status: OrderStatus;
  tax: Money;
  tracking?: Maybe<Tracking>;
  type: OrderType;
  updatedAt: Scalars['DateTime']['output'];
};

export type OrderConnection = {
  __typename: 'OrderConnection';
  edges: Array<OrderEdge>;
  pageInfo: PageInfo;
};

export type OrderEdge = {
  __typename: 'OrderEdge';
  cursor: Scalars['String']['output'];
  node: Order;
};

export type OrderEvent = {
  __typename: 'OrderEvent';
  at: Scalars['DateTime']['output'];
  note: Scalars['String']['output'];
  status: OrderStatus;
};

export type OrderResult = NotEligibleError | Order | OutOfStockError | PaymentDeclinedError | QuoteExpiredError | ServiceUnavailableError | ValidationError;

export type OrderStatus =
  | 'CANCELLED'
  | 'COMPLETED'
  | 'DELIVERED'
  | 'FAILED'
  | 'PLACED'
  | 'PROCESSING'
  | 'READY_FOR_PICKUP'
  | 'SHIPPED';

export type OrderType =
  | 'ACTIVATION'
  | 'ADD_ON'
  | 'UPGRADE';

export type OutOfStockError = UserError & {
  __typename: 'OutOfStockError';
  code: Scalars['String']['output'];
  message: Scalars['String']['output'];
  sku: Scalars['String']['output'];
};

export type OwnedAddOn = {
  __typename: 'OwnedAddOn';
  addOn: AddOn;
  expiresAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  purchasedAt: Scalars['DateTime']['output'];
  used: Scalars['Int']['output'];
};

export type PageInfo = {
  __typename: 'PageInfo';
  endCursor?: Maybe<Scalars['String']['output']>;
  hasNextPage: Scalars['Boolean']['output'];
};

export type PayWith =
  | 'BALANCE'
  | 'CARD';

export type Payment = {
  __typename: 'Payment';
  amount: Money;
  createdAt: Scalars['DateTime']['output'];
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  paymentMethod?: Maybe<PaymentMethod>;
  refunded: Money;
  status: PaymentStatus;
};

export type PaymentDeclinedError = UserError & {
  __typename: 'PaymentDeclinedError';
  code: Scalars['String']['output'];
  declineCode?: Maybe<Scalars['String']['output']>;
  message: Scalars['String']['output'];
};

export type PaymentMethod = {
  __typename: 'PaymentMethod';
  brand: CardBrand;
  createdAt: Scalars['DateTime']['output'];
  expMonth: Scalars['Int']['output'];
  expYear: Scalars['Int']['output'];
  holderName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  isDefault: Scalars['Boolean']['output'];
  last4: Scalars['String']['output'];
};

export type PaymentMethodResult = PaymentMethod | ServiceUnavailableError | ValidationError;

export type PaymentResult = Payment | PaymentDeclinedError | ServiceUnavailableError | ValidationError;

export type PaymentStatus =
  | 'PARTIALLY_REFUNDED'
  | 'REFUNDED'
  | 'SUCCEEDED';

export type PlaceUpgradeOrderInput = {
  delivery: UpgradeDeliveryInput;
  downPaymentCents?: InputMaybe<Scalars['Int']['input']>;
  financing: Scalars['Boolean']['input'];
  idempotencyKey: Scalars['String']['input'];
  paymentMethodId: Scalars['ID']['input'];
  /** Optionally switch plans with the new phone. */
  planId?: InputMaybe<Scalars['ID']['input']>;
  protection?: InputMaybe<Scalars['Boolean']['input']>;
  sku: Scalars['ID']['input'];
  tradeInQuoteId?: InputMaybe<Scalars['ID']['input']>;
};

export type Plan = {
  __typename: 'Plan';
  /** null means unlimited */
  dataGb?: Maybe<Scalars['Int']['output']>;
  hotspotGb: Scalars['Int']['output'];
  id: Scalars['ID']['output'];
  isTrial: Scalars['Boolean']['output'];
  minutes?: Maybe<Scalars['Int']['output']>;
  name: Scalars['String']['output'];
  network: Scalars['String']['output'];
  perks: Array<Scalars['String']['output']>;
  popular: Scalars['Boolean']['output'];
  price: Money;
  speed: Scalars['String']['output'];
  tagline: Scalars['String']['output'];
  texts?: Maybe<Scalars['Int']['output']>;
  trialDays?: Maybe<Scalars['Int']['output']>;
};

export type PlanChangeTiming =
  | 'NEXT_CYCLE'
  | 'NOW';

export type PortEligibility = {
  __typename: 'PortEligibility';
  eligible: Scalars['Boolean']['output'];
  phoneNumber: Scalars['String']['output'];
  reason?: Maybe<Scalars['String']['output']>;
};

export type PortKind =
  | 'LANDLINE'
  | 'MOBILE';

export type PortRequest = {
  __typename: 'PortRequest';
  createdAt: Scalars['DateTime']['output'];
  holderName: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  isTerminal: Scalars['Boolean']['output'];
  kind: PortKind;
  phoneNumber: Scalars['String']['output'];
  provider: Scalars['String']['output'];
  rejectionReason?: Maybe<Scalars['String']['output']>;
  status: PortStatus;
  updatedAt: Scalars['DateTime']['output'];
};

export type PortRequestResult = NotEligibleError | PortRequest | ServiceUnavailableError | ValidationError;

export type PortStatus =
  | 'APPROVED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'SCHEDULED'
  | 'SUBMITTED'
  | 'VALIDATING';

export type PriceBreakdown = {
  __typename: 'PriceBreakdown';
  /** Voucher value credited to the balance after the order. */
  balanceCredit: Money;
  discount: Money;
  dueToday: Money;
  lines: Array<LineItem>;
  monthly: Money;
  subtotal: Money;
  tax: Money;
};

export type PromoCheck = {
  __typename: 'PromoCheck';
  code: Scalars['String']['output'];
  label?: Maybe<Scalars['String']['output']>;
  reason?: Maybe<Scalars['String']['output']>;
  valid: Scalars['Boolean']['output'];
};

export type PurchaseAddOnInput = {
  addOnId: Scalars['ID']['input'];
  idempotencyKey: Scalars['String']['input'];
  payWith?: InputMaybe<PayWith>;
  subscriptionId: Scalars['ID']['input'];
};

export type Query = {
  __typename: 'Query';
  /** Add-ons a line can buy for the current cycle. */
  addOns: Array<AddOn>;
  /** Up to four free numbers in an area code (from other area codes if it is full). Pass one to startActivation or selectPhoneNumber. */
  availableNumbers: Array<Scalars['String']['output']>;
  /** Bring-your-own-phone check by IMEI (15 digits). */
  checkDevice: DeviceCompatibility;
  /** Checks a promo code, optionally against a quote's plan and SIM choice. */
  checkPromo: PromoCheck;
  /** Validates a SIM number (ICCID) and whether it is free to use. */
  checkSim: SimCheck;
  /** Demo: SIM card numbers (ICCIDs) from the warehouse pool that are free to use with HAVE_SIM right now. */
  demoSims: Array<Scalars['String']['output']>;
  /** Demo mode only: seeded accounts you can sign in as. */
  demoUsers: Array<DemoUser>;
  /** One phone by id. */
  device?: Maybe<Device>;
  /** Phone catalogue. Variant price and stock come from the inventory service in one batched call. */
  devices: Array<Device>;
  /** One of your eSIM profiles, with the latest download status. */
  esimProfile?: Maybe<EsimProfile>;
  /** 24-month 0% APR financing for a variant, after down payment and trade-in. */
  financingQuote: FinancingQuote;
  /** Gateway, database and circuit-breaker status. */
  health: Health;
  /** Fictional landline providers a number can be transferred from. */
  landlineProviders: Array<Scalars['String']['output']>;
  /** The signed-in customer, or null. */
  me?: Maybe<Customer>;
  /** Fictional mobile carriers a number can be transferred from. */
  mobileProviders: Array<Scalars['String']['output']>;
  /** One of your orders. Syncs status from the downstream services. Null for anyone else's order. */
  order?: Maybe<Order>;
  /** One plan by id, e.g. breeze. */
  plan?: Maybe<Plan>;
  /** Monthly plans and the free trial, in display order. */
  plans: Array<Plan>;
  /** Whether a number can be transferred to Nimbus. */
  portEligibility: PortEligibility;
  /** One of your number transfers, with the latest status. */
  portRequest?: Maybe<PortRequest>;
  /** A quote by id. Anonymous quotes can be read by anyone with the id until a customer claims them. */
  quote?: Maybe<Quote>;
  /** Circuit-breaker state per downstream service, as seen by your requests. */
  serviceHealth: Array<ServiceHealth>;
  /** Stores for in-store pickup. */
  stores: Array<Store>;
  /** Test card numbers accepted by the mock payments service. */
  testCards: Array<CardOption>;
  /** Phones accepted for trade-in. */
  tradeInModels: Array<TradeInModel>;
  /** A signed trade-in quote, valid for 30 minutes. */
  tradeInQuote: TradeInQuoteResult;
  /** Whether you can upgrade your phone now, and why not. */
  upgradeEligibility: UpgradeEligibility;
};


export type QueryAvailableNumbersArgs = {
  areaCode: Scalars['String']['input'];
};


export type QueryCheckDeviceArgs = {
  imei: Scalars['String']['input'];
};


export type QueryCheckPromoArgs = {
  code: Scalars['String']['input'];
  quoteId?: InputMaybe<Scalars['ID']['input']>;
};


export type QueryCheckSimArgs = {
  iccid: Scalars['String']['input'];
};


export type QueryDemoSimsArgs = {
  first?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryDeviceArgs = {
  id: Scalars['ID']['input'];
};


export type QueryDevicesArgs = {
  maker?: InputMaybe<Scalars['String']['input']>;
};


export type QueryEsimProfileArgs = {
  id: Scalars['ID']['input'];
};


export type QueryFinancingQuoteArgs = {
  input: FinancingInput;
};


export type QueryOrderArgs = {
  id: Scalars['ID']['input'];
};


export type QueryPlanArgs = {
  id: Scalars['ID']['input'];
};


export type QueryPortEligibilityArgs = {
  kind?: InputMaybe<PortKind>;
  phoneNumber: Scalars['String']['input'];
};


export type QueryPortRequestArgs = {
  id: Scalars['ID']['input'];
};


export type QueryQuoteArgs = {
  id: Scalars['ID']['input'];
};


export type QueryTradeInQuoteArgs = {
  input: TradeInInput;
};

/** A resumable activation checkout. It expires after a period of inactivity. */
export type Quote = {
  __typename: 'Quote';
  createdAt: Scalars['DateTime']['output'];
  /** A phone bought with the activation. It ships, so the quote needs a shipping address. */
  device?: Maybe<QuoteDevice>;
  expiresAt: Scalars['DateTime']['output'];
  iccid?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  /** The next step the customer has to complete. */
  nextStep: CheckoutStep;
  order?: Maybe<Order>;
  paymentMethod?: Maybe<PaymentMethod>;
  /** The number chosen from availableNumbers. Null means one is assigned at activation. */
  phoneNumber?: Maybe<Scalars['String']['output']>;
  plan: Plan;
  pricing: PriceBreakdown;
  promoCode?: Maybe<Scalars['String']['output']>;
  promoLabel?: Maybe<Scalars['String']['output']>;
  secondsUntilExpiry: Scalars['Int']['output'];
  shippingAddress?: Maybe<Address>;
  simOption?: Maybe<SimOption>;
  status: QuoteStatus;
  updatedAt: Scalars['DateTime']['output'];
};

/** A phone bought with an activation. */
export type QuoteDevice = {
  __typename: 'QuoteDevice';
  color?: Maybe<DeviceColor>;
  device: Device;
  /** True: 0% APR monthly payments. False: paid in full today. */
  financing: Scalars['Boolean']['output'];
  monthlyPayment?: Maybe<Money>;
  months?: Maybe<Scalars['Int']['output']>;
  price: Money;
  sku: Scalars['ID']['output'];
  storageGb: Scalars['Int']['output'];
  storageLabel: Scalars['String']['output'];
};

export type QuoteDeviceInput = {
  financing?: InputMaybe<Scalars['Boolean']['input']>;
  quoteId: Scalars['ID']['input'];
  /** A DeviceVariant sku, or null to remove the phone. */
  sku?: InputMaybe<Scalars['ID']['input']>;
};

export type QuoteExpiredError = UserError & {
  __typename: 'QuoteExpiredError';
  code: Scalars['String']['output'];
  expiredAt: Scalars['DateTime']['output'];
  message: Scalars['String']['output'];
  quoteId: Scalars['ID']['output'];
};

export type QuotePaymentInput = {
  paymentMethodId: Scalars['ID']['input'];
  quoteId: Scalars['ID']['input'];
};

export type QuotePromoInput = {
  code: Scalars['String']['input'];
  quoteId: Scalars['ID']['input'];
};

export type QuoteResult = InvalidCodeError | NotEligibleError | Quote | QuoteExpiredError | ValidationError;

export type QuoteStatus =
  | 'EXPIRED'
  | 'OPEN'
  | 'SUBMITTED';

/**
 * Live status over Server-Sent Events (GraphQL over SSE). Each stream emits the current
 * state first, then every change, and completes at a terminal state or after about 110 s
 * (long enough for a shipped or picked-up order in the demo). If a stream completes and the
 * last value has isTerminal false, subscribe again. Clients that cannot hold a connection
 * should poll the matching query instead.
 * (Named Realtime because Subscription is the mobile line type.)
 */
export type Realtime = {
  __typename: 'Realtime';
  /** Download status of one of your eSIM profiles. */
  esimProfileUpdated: EsimProfile;
  /** Status of one of your orders. */
  orderUpdated: Order;
  /** Status of one of your number transfers. */
  portRequestUpdated: PortRequest;
};


/**
 * Live status over Server-Sent Events (GraphQL over SSE). Each stream emits the current
 * state first, then every change, and completes at a terminal state or after about 110 s
 * (long enough for a shipped or picked-up order in the demo). If a stream completes and the
 * last value has isTerminal false, subscribe again. Clients that cannot hold a connection
 * should poll the matching query instead.
 * (Named Realtime because Subscription is the mobile line type.)
 */
export type RealtimeEsimProfileUpdatedArgs = {
  profileId: Scalars['ID']['input'];
};


/**
 * Live status over Server-Sent Events (GraphQL over SSE). Each stream emits the current
 * state first, then every change, and completes at a terminal state or after about 110 s
 * (long enough for a shipped or picked-up order in the demo). If a stream completes and the
 * last value has isTerminal false, subscribe again. Clients that cannot hold a connection
 * should poll the matching query instead.
 * (Named Realtime because Subscription is the mobile line type.)
 */
export type RealtimeOrderUpdatedArgs = {
  orderId: Scalars['ID']['input'];
};


/**
 * Live status over Server-Sent Events (GraphQL over SSE). Each stream emits the current
 * state first, then every change, and completes at a terminal state or after about 110 s
 * (long enough for a shipped or picked-up order in the demo). If a stream completes and the
 * last value has isTerminal false, subscribe again. Clients that cannot hold a connection
 * should poll the matching query instead.
 * (Named Realtime because Subscription is the mobile line type.)
 */
export type RealtimePortRequestUpdatedArgs = {
  portRequestId: Scalars['ID']['input'];
};

export type Referral = {
  __typename: 'Referral';
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  status: ReferralStatus;
};

export type ReferralStatus =
  | 'INVITED'
  | 'JOINED'
  | 'REWARDED';

export type ReferralSummary = {
  __typename: 'ReferralSummary';
  code: Scalars['String']['output'];
  creditEarned: Money;
  invited: Scalars['Int']['output'];
  joined: Scalars['Int']['output'];
  referrals: Array<Referral>;
  shareUrl: Scalars['String']['output'];
};

export type SelectPhoneNumberInput = {
  /** A number from availableNumbers, or null to have one assigned. */
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  quoteId: Scalars['ID']['input'];
};

export type SelectSimInput = {
  /** Required when option is HAVE_SIM: the 19 or 20 digits printed on the SIM card. */
  iccid?: InputMaybe<Scalars['String']['input']>;
  option: SimOption;
  quoteId: Scalars['ID']['input'];
};

export type ServiceFault = {
  __typename: 'ServiceFault';
  mode: FaultMode;
  service: ServiceName;
};

export type ServiceHealth = {
  __typename: 'ServiceHealth';
  breaker: BreakerState;
  consecutiveFailures: Scalars['Int']['output'];
  retries: Scalars['Int']['output'];
  retryAfterSeconds: Scalars['Int']['output'];
  service: ServiceName;
  timeoutMs: Scalars['Int']['output'];
};

export type ServiceName =
  | 'ESIM'
  | 'INVENTORY'
  | 'NOTIFICATIONS'
  | 'PAYMENTS'
  | 'PORTING';

export type ServiceUnavailableError = UserError & {
  __typename: 'ServiceUnavailableError';
  code: Scalars['String']['output'];
  message: Scalars['String']['output'];
  retryAfterSeconds: Scalars['Int']['output'];
  service: Scalars['String']['output'];
};

export type ShippingInput = {
  address: AddressInput;
  quoteId: Scalars['ID']['input'];
};

export type SignInCodeSent = {
  __typename: 'SignInCodeSent';
  /** Only present in demo mode: the code that would have been emailed. */
  demoCode?: Maybe<Scalars['String']['output']>;
  email: Scalars['String']['output'];
  expiresAt: Scalars['DateTime']['output'];
};

export type SimCheck = {
  __typename: 'SimCheck';
  available: Scalars['Boolean']['output'];
  iccid: Scalars['String']['output'];
  message?: Maybe<Scalars['String']['output']>;
  valid: Scalars['Boolean']['output'];
};

export type SimOption =
  | 'ESIM'
  | 'HAVE_SIM'
  | 'SHIP';

export type StartActivationInput = {
  /** With deviceSku: pay over 24 months at 0% APR instead of in full today. */
  deviceFinancing?: InputMaybe<Scalars['Boolean']['input']>;
  /** Optional: a phone to buy with the line (a DeviceVariant sku). */
  deviceSku?: InputMaybe<Scalars['ID']['input']>;
  /** Optional: a number from availableNumbers. */
  phoneNumber?: InputMaybe<Scalars['String']['input']>;
  planId: Scalars['ID']['input'];
  promoCode?: InputMaybe<Scalars['String']['input']>;
};

export type Store = {
  __typename: 'Store';
  address: Scalars['String']['output'];
  hours: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
};

export type SubmitActivationInput = {
  /** Client-generated UUID. Retrying with the same key never places or charges twice. */
  idempotencyKey: Scalars['String']['input'];
  quoteId: Scalars['ID']['input'];
};

export type SubmitPortRequestInput = {
  accountNumber: Scalars['String']['input'];
  holderName: Scalars['String']['input'];
  idempotencyKey: Scalars['String']['input'];
  kind: PortKind;
  phoneNumber: Scalars['String']['input'];
  /** Transfer PIN from the current provider. Sent to the porting service and never stored. */
  pin: Scalars['String']['input'];
  provider: Scalars['String']['input'];
  /** Optional: the line that should take this number once the transfer completes. */
  subscriptionId?: InputMaybe<Scalars['ID']['input']>;
};

export type Subscription = {
  __typename: 'Subscription';
  activatedAt?: Maybe<Scalars['DateTime']['output']>;
  addOns: Array<OwnedAddOn>;
  cycleEnd: Scalars['DateTime']['output'];
  cycleStart: Scalars['DateTime']['output'];
  daysLeftInCycle: Scalars['Int']['output'];
  /** The phone on this line, if Nimbus knows it (bought with an activation or an upgrade, or seeded). */
  device?: Maybe<LineDevice>;
  id: Scalars['ID']['output'];
  pendingPlan?: Maybe<Plan>;
  phoneNumber?: Maybe<Scalars['String']['output']>;
  plan: Plan;
  simType?: Maybe<SimOption>;
  status: SubscriptionStatus;
  usage: UsageSummary;
  usageHistory: Array<DailyUsage>;
};


export type SubscriptionUsageHistoryArgs = {
  days?: InputMaybe<Scalars['Int']['input']>;
};

export type SubscriptionStatus =
  | 'ACTIVE'
  | 'CANCELLED'
  | 'PENDING_ACTIVATION'
  | 'SUSPENDED';

/** Publicly documented processor test card numbers only, e.g. 4242 4242 4242 4242. */
export type TestCardInput = {
  cvc: Scalars['String']['input'];
  expMonth: Scalars['Int']['input'];
  expYear: Scalars['Int']['input'];
  holderName: Scalars['String']['input'];
  number: Scalars['String']['input'];
};

export type Tracking = {
  __typename: 'Tracking';
  carrier?: Maybe<Scalars['String']['output']>;
  status: Scalars['String']['output'];
  trackingNumber?: Maybe<Scalars['String']['output']>;
};

export type TradeInInput = {
  condition: DeviceCondition;
  modelId: Scalars['ID']['input'];
};

export type TradeInModel = {
  __typename: 'TradeInModel';
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
};

export type TradeInQuote = {
  __typename: 'TradeInQuote';
  condition: DeviceCondition;
  credit: Money;
  expiresAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  model: TradeInModel;
};

export type TradeInQuoteResult = NotEligibleError | ServiceUnavailableError | TradeInQuote;

export type Transaction = {
  __typename: 'Transaction';
  /** Positive is a charge, negative is a credit. */
  amount: Money;
  createdAt: Scalars['DateTime']['output'];
  description: Scalars['String']['output'];
  id: Scalars['ID']['output'];
  kind: TransactionKind;
  method: Scalars['String']['output'];
};

export type TransactionConnection = {
  __typename: 'TransactionConnection';
  edges: Array<TransactionEdge>;
  pageInfo: PageInfo;
};

export type TransactionEdge = {
  __typename: 'TransactionEdge';
  cursor: Scalars['String']['output'];
  node: Transaction;
};

export type TransactionKind =
  | 'ADD_ON'
  | 'ADJUSTMENT'
  | 'DEVICE'
  | 'PLAN_CHARGE'
  | 'PROMO_CREDIT'
  | 'REFERRAL_CREDIT'
  | 'REFUND'
  | 'TOP_UP'
  | 'VOUCHER';

export type UpdateProfileInput = {
  name?: InputMaybe<Scalars['String']['input']>;
  phone?: InputMaybe<Scalars['String']['input']>;
};

export type UpgradeDeliveryInput = {
  address?: InputMaybe<AddressInput>;
  method: DeliveryMethod;
  storeId?: InputMaybe<Scalars['ID']['input']>;
};

export type UpgradeEligibility = {
  __typename: 'UpgradeEligibility';
  currentPlan?: Maybe<Plan>;
  devicePaymentsLeft: Money;
  eligible: Scalars['Boolean']['output'];
  reason?: Maybe<Scalars['String']['output']>;
  subscriptionId?: Maybe<Scalars['ID']['output']>;
};

export type UsageMeter = {
  __typename: 'UsageMeter';
  /** null means unlimited */
  allowance?: Maybe<Scalars['Float']['output']>;
  percentUsed?: Maybe<Scalars['Float']['output']>;
  unit: Scalars['String']['output'];
  used: Scalars['Float']['output'];
};

export type UsageSummary = {
  __typename: 'UsageSummary';
  data: UsageMeter;
  hotspot: UsageMeter;
  minutes: UsageMeter;
  texts: UsageMeter;
};

export type UserError = {
  code: Scalars['String']['output'];
  message: Scalars['String']['output'];
};

export type ValidationError = UserError & {
  __typename: 'ValidationError';
  code: Scalars['String']['output'];
  issues: Array<FieldIssue>;
  message: Scalars['String']['output'];
};

export type VerifySignInResult = AuthPayload | InvalidSignInCodeError | ValidationError;

export type VoucherResult = Account | InvalidCodeError | ValidationError;

export type MeQueryVariables = Exact<{ [key: string]: never; }>;


export type MeQuery = { __typename: 'Query', me?: { __typename: 'Customer', id: string, email: string, name: string, phone?: string | null, isDemo: boolean, sandboxExpiresAt?: string | null, unreadNotificationCount: number, paymentMethods: Array<{ __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean }>, account?: { __typename: 'Account', id: string, accountNumber: string, status: AccountStatus, autopay: boolean, balance: { __typename: 'Money', cents: number, formatted: string }, subscriptions: Array<{ __typename: 'Subscription', id: string, phoneNumber?: string | null, status: SubscriptionStatus, simType?: SimOption | null, cycleStart: string, cycleEnd: string, daysLeftInCycle: number, activatedAt?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, pendingPlan?: { __typename: 'Plan', id: string, name: string, price: { __typename: 'Money', cents: number, formatted: string } } | null, device?: { __typename: 'LineDevice', sku: string, storageLabel: string, since?: string | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, financing?: { __typename: 'DeviceFinancing', monthsLeft: number, monthlyPayment: { __typename: 'Money', cents: number, formatted: string }, remaining: { __typename: 'Money', cents: number, formatted: string } } | null } | null, usage: { __typename: 'UsageSummary', data: { __typename: 'UsageMeter', used: number, allowance?: number | null, unit: string, percentUsed?: number | null }, minutes: { __typename: 'UsageMeter', used: number, allowance?: number | null, unit: string, percentUsed?: number | null }, texts: { __typename: 'UsageMeter', used: number, allowance?: number | null, unit: string, percentUsed?: number | null }, hotspot: { __typename: 'UsageMeter', used: number, allowance?: number | null, unit: string, percentUsed?: number | null } }, addOns: Array<{ __typename: 'OwnedAddOn', id: string, purchasedAt: string, expiresAt: string, used: number, addOn: { __typename: 'AddOn', id: string, name: string, kind: AddOnKind, amount: number, unit: string } }> }> } | null, demoFaults: Array<{ __typename: 'ServiceFault', service: ServiceName, mode: FaultMode }> } | null };

export type UsageHistoryQueryVariables = Exact<{
  days?: InputMaybe<Scalars['Int']['input']>;
}>;


export type UsageHistoryQuery = { __typename: 'Query', me?: { __typename: 'Customer', id: string, account?: { __typename: 'Account', id: string, subscriptions: Array<{ __typename: 'Subscription', id: string, usageHistory: Array<{ __typename: 'DailyUsage', date: string, dataGb: number, minutes: number, texts: number }> }> } | null } | null };

export type TransactionsQueryVariables = Exact<{
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
}>;


export type TransactionsQuery = { __typename: 'Query', me?: { __typename: 'Customer', id: string, account?: { __typename: 'Account', id: string, transactions: { __typename: 'TransactionConnection', edges: Array<{ __typename: 'TransactionEdge', cursor: string, node: { __typename: 'Transaction', id: string, kind: TransactionKind, description: string, method: string, createdAt: string, amount: { __typename: 'Money', cents: number, formatted: string } } }>, pageInfo: { __typename: 'PageInfo', hasNextPage: boolean, endCursor?: string | null } } } | null } | null };

export type NotificationsQueryVariables = Exact<{
  unreadOnly?: InputMaybe<Scalars['Boolean']['input']>;
}>;


export type NotificationsQuery = { __typename: 'Query', me?: { __typename: 'Customer', id: string, unreadNotificationCount: number, notifications: Array<{ __typename: 'Notification', id: string, channel: NotificationChannel, title: string, body: string, read: boolean, createdAt: string }> } | null };

export type ReferralQueryVariables = Exact<{ [key: string]: never; }>;


export type ReferralQuery = { __typename: 'Query', me?: { __typename: 'Customer', id: string, referral: { __typename: 'ReferralSummary', code: string, shareUrl: string, invited: number, joined: number, creditEarned: { __typename: 'Money', cents: number, formatted: string }, referrals: Array<{ __typename: 'Referral', id: string, email: string, status: ReferralStatus, createdAt: string }> } } | null };

export type PurchaseAddOnMutationVariables = Exact<{
  input: PurchaseAddOnInput;
}>;


export type PurchaseAddOnMutation = { __typename: 'Mutation', purchaseAddOn: { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Order', id: string, number: string, type: OrderType, status: OrderStatus, isTerminal: boolean, canCancel: boolean, placedAt: string, updatedAt: string, details: Record<string, unknown>, lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, delivery?: { __typename: 'Delivery', method: DeliveryMethod, address?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, store?: { __typename: 'Store', id: string, name: string, address: string, hours: string } | null } | null, tracking?: { __typename: 'Tracking', carrier?: string | null, trackingNumber?: string | null, status: string } | null, events: Array<{ __typename: 'OrderEvent', status: OrderStatus, note: string, at: string }>, esimProfile?: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } | null } | { __typename: 'OutOfStockError', sku: string, code: string, message: string } | { __typename: 'PaymentDeclinedError', declineCode?: string | null, code: string, message: string } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ServiceUnavailableError', service: string, retryAfterSeconds: number, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type SetAutopayMutationVariables = Exact<{
  enabled: Scalars['Boolean']['input'];
  paymentMethodId?: InputMaybe<Scalars['ID']['input']>;
}>;


export type SetAutopayMutation = { __typename: 'Mutation', setAutopay: { __typename: 'Account', id: string, autopay: boolean } };

export type AddFundsMutationVariables = Exact<{
  input: AddFundsInput;
}>;


export type AddFundsMutation = { __typename: 'Mutation', addFunds: { __typename: 'Payment', id: string, status: PaymentStatus, createdAt: string, amount: { __typename: 'Money', cents: number, formatted: string } } | { __typename: 'PaymentDeclinedError', declineCode?: string | null, code: string, message: string } | { __typename: 'ServiceUnavailableError', service: string, retryAfterSeconds: number, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type RedeemVoucherMutationVariables = Exact<{
  code: Scalars['String']['input'];
}>;


export type RedeemVoucherMutation = { __typename: 'Mutation', redeemVoucher: { __typename: 'Account', id: string, status: AccountStatus, balance: { __typename: 'Money', cents: number, formatted: string } } | { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type ApplyAccountPromoMutationVariables = Exact<{
  code: Scalars['String']['input'];
}>;


export type ApplyAccountPromoMutation = { __typename: 'Mutation', applyAccountPromo: { __typename: 'Account', id: string, balance: { __typename: 'Money', cents: number, formatted: string }, appliedPromos: Array<{ __typename: 'AppliedPromo', code: string, label: string, appliedAt: string, credit: { __typename: 'Money', cents: number, formatted: string } }> } | { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type ChangePlanMutationVariables = Exact<{
  input: ChangePlanInput;
}>;


export type ChangePlanMutation = { __typename: 'Mutation', changePlan: { __typename: 'Subscription', id: string, plan: { __typename: 'Plan', id: string, name: string }, pendingPlan?: { __typename: 'Plan', id: string, name: string } | null } };

export type CancelPendingPlanChangeMutationVariables = Exact<{
  subscriptionId: Scalars['ID']['input'];
}>;


export type CancelPendingPlanChangeMutation = { __typename: 'Mutation', cancelPendingPlanChange: { __typename: 'Subscription', id: string, pendingPlan?: { __typename: 'Plan', id: string } | null } };

export type SetDefaultPaymentMethodMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type SetDefaultPaymentMethodMutation = { __typename: 'Mutation', setDefaultPaymentMethod: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } };

export type RemovePaymentMethodMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type RemovePaymentMethodMutation = { __typename: 'Mutation', removePaymentMethod: boolean };

export type InviteFriendMutationVariables = Exact<{
  email: Scalars['String']['input'];
}>;


export type InviteFriendMutation = { __typename: 'Mutation', inviteFriend: { __typename: 'Referral', id: string, email: string, status: ReferralStatus, createdAt: string } };

export type MarkNotificationsReadMutationVariables = Exact<{
  ids?: InputMaybe<Array<Scalars['ID']['input']> | Scalars['ID']['input']>;
}>;


export type MarkNotificationsReadMutation = { __typename: 'Mutation', markNotificationsRead: number };

export type UpdateProfileMutationVariables = Exact<{
  input: UpdateProfileInput;
}>;


export type UpdateProfileMutation = { __typename: 'Mutation', updateProfile: { __typename: 'Customer', id: string, name: string, phone?: string | null } };

export type ResetDemoDataMutationVariables = Exact<{ [key: string]: never; }>;


export type ResetDemoDataMutation = { __typename: 'Mutation', resetDemoData: { __typename: 'Customer', id: string } };

export type SetServiceFaultMutationVariables = Exact<{
  service: ServiceName;
  mode: FaultMode;
}>;


export type SetServiceFaultMutation = { __typename: 'Mutation', setServiceFault: Array<{ __typename: 'ServiceFault', service: ServiceName, mode: FaultMode }> };

export type ServiceHealthQueryVariables = Exact<{ [key: string]: never; }>;


export type ServiceHealthQuery = { __typename: 'Query', serviceHealth: Array<{ __typename: 'ServiceHealth', service: ServiceName, breaker: BreakerState, consecutiveFailures: number, retryAfterSeconds: number }> };

export type StartActivationMutationVariables = Exact<{
  input: StartActivationInput;
}>;


export type StartActivationMutation = { __typename: 'Mutation', startActivation: { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string } | { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type QuoteQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type QuoteQuery = { __typename: 'Query', quote?: { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, order?: { __typename: 'Order', id: string, number: string, type: OrderType, status: OrderStatus, isTerminal: boolean, canCancel: boolean, placedAt: string, updatedAt: string, details: Record<string, unknown>, lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, delivery?: { __typename: 'Delivery', method: DeliveryMethod, address?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, store?: { __typename: 'Store', id: string, name: string, address: string, hours: string } | null } | null, tracking?: { __typename: 'Tracking', carrier?: string | null, trackingNumber?: string | null, status: string } | null, events: Array<{ __typename: 'OrderEvent', status: OrderStatus, note: string, at: string }>, esimProfile?: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } | null } | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } } | null };

export type OpenQuoteQueryVariables = Exact<{ [key: string]: never; }>;


export type OpenQuoteQuery = { __typename: 'Query', me?: { __typename: 'Customer', id: string, openQuote?: { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } } | null } | null };

export type SelectSimMutationVariables = Exact<{
  input: SelectSimInput;
}>;


export type SelectSimMutation = { __typename: 'Mutation', selectSim: { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string } | { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type SetShippingAddressMutationVariables = Exact<{
  input: ShippingInput;
}>;


export type SetShippingAddressMutation = { __typename: 'Mutation', setShippingAddress: { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string } | { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type ApplyPromoCodeMutationVariables = Exact<{
  input: QuotePromoInput;
}>;


export type ApplyPromoCodeMutation = { __typename: 'Mutation', applyPromoCode: { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string } | { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type SelectPhoneNumberMutationVariables = Exact<{
  input: SelectPhoneNumberInput;
}>;


export type SelectPhoneNumberMutation = { __typename: 'Mutation', selectPhoneNumber: { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string } | { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type SetQuoteDeviceMutationVariables = Exact<{
  input: QuoteDeviceInput;
}>;


export type SetQuoteDeviceMutation = { __typename: 'Mutation', setQuoteDevice: { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string } | { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type RemovePromoCodeMutationVariables = Exact<{
  quoteId: Scalars['ID']['input'];
}>;


export type RemovePromoCodeMutation = { __typename: 'Mutation', removePromoCode: { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string } | { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type AddPaymentMethodMutationVariables = Exact<{
  input: AddPaymentMethodInput;
}>;


export type AddPaymentMethodMutation = { __typename: 'Mutation', addPaymentMethod: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | { __typename: 'ServiceUnavailableError', service: string, retryAfterSeconds: number, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type SetQuotePaymentMethodMutationVariables = Exact<{
  input: QuotePaymentInput;
}>;


export type SetQuotePaymentMethodMutation = { __typename: 'Mutation', setQuotePaymentMethod: { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string } | { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type RenewQuoteMutationVariables = Exact<{
  quoteId: Scalars['ID']['input'];
}>;


export type RenewQuoteMutation = { __typename: 'Mutation', renewQuote: { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string } | { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type SubmitActivationMutationVariables = Exact<{
  input: SubmitActivationInput;
}>;


export type SubmitActivationMutation = { __typename: 'Mutation', submitActivation: { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Order', id: string, number: string, type: OrderType, status: OrderStatus, isTerminal: boolean, canCancel: boolean, placedAt: string, updatedAt: string, details: Record<string, unknown>, lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, delivery?: { __typename: 'Delivery', method: DeliveryMethod, address?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, store?: { __typename: 'Store', id: string, name: string, address: string, hours: string } | null } | null, tracking?: { __typename: 'Tracking', carrier?: string | null, trackingNumber?: string | null, status: string } | null, events: Array<{ __typename: 'OrderEvent', status: OrderStatus, note: string, at: string }>, esimProfile?: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } | null } | { __typename: 'OutOfStockError', sku: string, code: string, message: string } | { __typename: 'PaymentDeclinedError', declineCode?: string | null, code: string, message: string } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ServiceUnavailableError', service: string, retryAfterSeconds: number, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type RetryEsimInstallMutationVariables = Exact<{
  orderId: Scalars['ID']['input'];
}>;


export type RetryEsimInstallMutation = { __typename: 'Mutation', retryEsimInstall: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } | { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'ServiceUnavailableError', service: string, retryAfterSeconds: number, code: string, message: string } };

export type DemoUsersQueryVariables = Exact<{ [key: string]: never; }>;


export type DemoUsersQuery = { __typename: 'Query', demoUsers: Array<{ __typename: 'DemoUser', email: string, name: string, description: string }> };

export type RequestSignInCodeMutationVariables = Exact<{
  email: Scalars['String']['input'];
}>;


export type RequestSignInCodeMutation = { __typename: 'Mutation', requestSignInCode: { __typename: 'SignInCodeSent', email: string, expiresAt: string, demoCode?: string | null } };

export type VerifySignInCodeMutationVariables = Exact<{
  email: Scalars['String']['input'];
  code: Scalars['String']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
}>;


export type VerifySignInCodeMutation = { __typename: 'Mutation', verifySignInCode: { __typename: 'AuthPayload', accessToken: string, refreshToken: string, accessTokenExpiresAt: string, isNewCustomer: boolean, customer: { __typename: 'Customer', id: string, email: string, name: string } } | { __typename: 'InvalidSignInCodeError', code: string, message: string, attemptsLeft: number } | { __typename: 'ValidationError', message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export type RefreshSessionMutationVariables = Exact<{
  refreshToken: Scalars['String']['input'];
}>;


export type RefreshSessionMutation = { __typename: 'Mutation', refreshSession: { __typename: 'AuthPayload', accessToken: string, refreshToken: string, accessTokenExpiresAt: string } };

export type SignOutMutationVariables = Exact<{
  refreshToken: Scalars['String']['input'];
}>;


export type SignOutMutation = { __typename: 'Mutation', signOut: boolean };

export type PlansQueryVariables = Exact<{ [key: string]: never; }>;


export type PlansQuery = { __typename: 'Query', plans: Array<{ __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }> };

export type AddOnsQueryVariables = Exact<{ [key: string]: never; }>;


export type AddOnsQuery = { __typename: 'Query', addOns: Array<{ __typename: 'AddOn', id: string, name: string, description: string, kind: AddOnKind, amount: number, unit: string, price: { __typename: 'Money', cents: number, formatted: string } }> };

export type DevicesQueryVariables = Exact<{
  maker?: InputMaybe<Scalars['String']['input']>;
}>;


export type DevicesQuery = { __typename: 'Query', devices: Array<{ __typename: 'Device', id: string, name: string, maker: string, blurb: string, specs: Array<string>, foldable: boolean, colors: Array<{ __typename: 'DeviceColor', id: string, name: string, hex: string, legacyIds: Array<string> }>, fromPrice?: { __typename: 'Money', cents: number, formatted: string } | null, variants: Array<{ __typename: 'DeviceVariant', sku: string, colorId: string, storageGb: number, storageLabel: string, inStock: boolean, price: { __typename: 'Money', cents: number, formatted: string } }> }> };

export type UpgradeOptionsQueryVariables = Exact<{ [key: string]: never; }>;


export type UpgradeOptionsQuery = { __typename: 'Query', tradeInModels: Array<{ __typename: 'TradeInModel', id: string, name: string }>, stores: Array<{ __typename: 'Store', id: string, name: string, address: string, hours: string }> };

export type CheckDeviceQueryVariables = Exact<{
  imei: Scalars['String']['input'];
}>;


export type CheckDeviceQuery = { __typename: 'Query', checkDevice: { __typename: 'DeviceCompatibility', imei: string, model: string, compatible: boolean, esimCapable: boolean, reason?: string | null } };

export type CheckSimQueryVariables = Exact<{
  iccid: Scalars['String']['input'];
}>;


export type CheckSimQuery = { __typename: 'Query', checkSim: { __typename: 'SimCheck', iccid: string, valid: boolean, available: boolean, message?: string | null } };

export type CheckPromoQueryVariables = Exact<{
  code: Scalars['String']['input'];
  quoteId?: InputMaybe<Scalars['ID']['input']>;
}>;


export type CheckPromoQuery = { __typename: 'Query', checkPromo: { __typename: 'PromoCheck', code: string, valid: boolean, label?: string | null, reason?: string | null } };

export type AvailableNumbersQueryVariables = Exact<{
  areaCode: Scalars['String']['input'];
}>;


export type AvailableNumbersQuery = { __typename: 'Query', availableNumbers: Array<string> };

export type DemoSimsQueryVariables = Exact<{
  first?: InputMaybe<Scalars['Int']['input']>;
}>;


export type DemoSimsQuery = { __typename: 'Query', demoSims: Array<string> };

export type TestCardsQueryVariables = Exact<{ [key: string]: never; }>;


export type TestCardsQuery = { __typename: 'Query', testCards: Array<{ __typename: 'CardOption', number: string, label: string }> };

export type MoneyFieldsFragment = { __typename: 'Money', cents: number, formatted: string };

export type PlanFieldsFragment = { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } };

export type PaymentMethodFieldsFragment = { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean };

export type QuoteFieldsFragment = { __typename: 'Quote', id: string, status: QuoteStatus, nextStep: CheckoutStep, expiresAt: string, secondsUntilExpiry: number, simOption?: SimOption | null, iccid?: string | null, phoneNumber?: string | null, promoCode?: string | null, promoLabel?: string | null, plan: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } }, device?: { __typename: 'QuoteDevice', sku: string, storageGb: number, storageLabel: string, financing: boolean, months?: number | null, device: { __typename: 'Device', id: string, name: string }, color?: { __typename: 'DeviceColor', id: string, name: string, hex: string } | null, price: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment?: { __typename: 'Money', cents: number, formatted: string } | null } | null, shippingAddress?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, paymentMethod?: { __typename: 'PaymentMethod', id: string, brand: CardBrand, last4: string, expMonth: number, expYear: number, holderName: string, isDefault: boolean } | null, pricing: { __typename: 'PriceBreakdown', lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, subtotal: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, balanceCredit: { __typename: 'Money', cents: number, formatted: string } } };

export type EsimFieldsFragment = { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string };

export type OrderFieldsFragment = { __typename: 'Order', id: string, number: string, type: OrderType, status: OrderStatus, isTerminal: boolean, canCancel: boolean, placedAt: string, updatedAt: string, details: Record<string, unknown>, lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, delivery?: { __typename: 'Delivery', method: DeliveryMethod, address?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, store?: { __typename: 'Store', id: string, name: string, address: string, hours: string } | null } | null, tracking?: { __typename: 'Tracking', carrier?: string | null, trackingNumber?: string | null, status: string } | null, events: Array<{ __typename: 'OrderEvent', status: OrderStatus, note: string, at: string }>, esimProfile?: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } | null };

export type PortRequestFieldsFragment = { __typename: 'PortRequest', id: string, kind: PortKind, phoneNumber: string, provider: string, holderName: string, status: PortStatus, rejectionReason?: string | null, isTerminal: boolean, createdAt: string, updatedAt: string };

type UserErrorFields_InvalidCodeError_Fragment = { __typename: 'InvalidCodeError', codeEntered: string, code: string, message: string };

type UserErrorFields_InvalidSignInCodeError_Fragment = { __typename: 'InvalidSignInCodeError', code: string, message: string };

type UserErrorFields_NotEligibleError_Fragment = { __typename: 'NotEligibleError', reason: string, code: string, message: string };

type UserErrorFields_OutOfStockError_Fragment = { __typename: 'OutOfStockError', sku: string, code: string, message: string };

type UserErrorFields_PaymentDeclinedError_Fragment = { __typename: 'PaymentDeclinedError', declineCode?: string | null, code: string, message: string };

type UserErrorFields_QuoteExpiredError_Fragment = { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string };

type UserErrorFields_ServiceUnavailableError_Fragment = { __typename: 'ServiceUnavailableError', service: string, retryAfterSeconds: number, code: string, message: string };

type UserErrorFields_ValidationError_Fragment = { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> };

export type UserErrorFieldsFragment = UserErrorFields_InvalidCodeError_Fragment | UserErrorFields_InvalidSignInCodeError_Fragment | UserErrorFields_NotEligibleError_Fragment | UserErrorFields_OutOfStockError_Fragment | UserErrorFields_PaymentDeclinedError_Fragment | UserErrorFields_QuoteExpiredError_Fragment | UserErrorFields_ServiceUnavailableError_Fragment | UserErrorFields_ValidationError_Fragment;

export type OrderQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type OrderQuery = { __typename: 'Query', order?: { __typename: 'Order', id: string, number: string, type: OrderType, status: OrderStatus, isTerminal: boolean, canCancel: boolean, placedAt: string, updatedAt: string, details: Record<string, unknown>, lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, delivery?: { __typename: 'Delivery', method: DeliveryMethod, address?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, store?: { __typename: 'Store', id: string, name: string, address: string, hours: string } | null } | null, tracking?: { __typename: 'Tracking', carrier?: string | null, trackingNumber?: string | null, status: string } | null, events: Array<{ __typename: 'OrderEvent', status: OrderStatus, note: string, at: string }>, esimProfile?: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } | null } | null };

export type EsimProfileQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type EsimProfileQuery = { __typename: 'Query', esimProfile?: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } | null };

export type OrdersQueryVariables = Exact<{
  first?: InputMaybe<Scalars['Int']['input']>;
  after?: InputMaybe<Scalars['String']['input']>;
  type?: InputMaybe<OrderType>;
}>;


export type OrdersQuery = { __typename: 'Query', me?: { __typename: 'Customer', id: string, orders: { __typename: 'OrderConnection', edges: Array<{ __typename: 'OrderEdge', cursor: string, node: { __typename: 'Order', id: string, number: string, type: OrderType, status: OrderStatus, isTerminal: boolean, canCancel: boolean, placedAt: string, updatedAt: string, details: Record<string, unknown>, lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, delivery?: { __typename: 'Delivery', method: DeliveryMethod, address?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, store?: { __typename: 'Store', id: string, name: string, address: string, hours: string } | null } | null, tracking?: { __typename: 'Tracking', carrier?: string | null, trackingNumber?: string | null, status: string } | null, events: Array<{ __typename: 'OrderEvent', status: OrderStatus, note: string, at: string }>, esimProfile?: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } | null } }>, pageInfo: { __typename: 'PageInfo', hasNextPage: boolean, endCursor?: string | null } } } | null };

export type CancelOrderMutationVariables = Exact<{
  orderId: Scalars['ID']['input'];
}>;


export type CancelOrderMutation = { __typename: 'Mutation', cancelOrder: { __typename: 'Order', id: string, number: string, type: OrderType, status: OrderStatus, isTerminal: boolean, canCancel: boolean, placedAt: string, updatedAt: string, details: Record<string, unknown>, lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, delivery?: { __typename: 'Delivery', method: DeliveryMethod, address?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, store?: { __typename: 'Store', id: string, name: string, address: string, hours: string } | null } | null, tracking?: { __typename: 'Tracking', carrier?: string | null, trackingNumber?: string | null, status: string } | null, events: Array<{ __typename: 'OrderEvent', status: OrderStatus, note: string, at: string }>, esimProfile?: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } | null } };

export type OrderUpdatedSubscriptionVariables = Exact<{
  orderId: Scalars['ID']['input'];
}>;


export type OrderUpdatedSubscription = { __typename: 'Realtime', orderUpdated: { __typename: 'Order', id: string, number: string, type: OrderType, status: OrderStatus, isTerminal: boolean, canCancel: boolean, placedAt: string, updatedAt: string, details: Record<string, unknown>, lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, delivery?: { __typename: 'Delivery', method: DeliveryMethod, address?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, store?: { __typename: 'Store', id: string, name: string, address: string, hours: string } | null } | null, tracking?: { __typename: 'Tracking', carrier?: string | null, trackingNumber?: string | null, status: string } | null, events: Array<{ __typename: 'OrderEvent', status: OrderStatus, note: string, at: string }>, esimProfile?: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } | null } };

export type EsimProfileUpdatedSubscriptionVariables = Exact<{
  profileId: Scalars['ID']['input'];
}>;


export type EsimProfileUpdatedSubscription = { __typename: 'Realtime', esimProfileUpdated: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } };

export type UpgradeEligibilityQueryVariables = Exact<{ [key: string]: never; }>;


export type UpgradeEligibilityQuery = { __typename: 'Query', upgradeEligibility: { __typename: 'UpgradeEligibility', eligible: boolean, reason?: string | null, subscriptionId?: string | null, currentPlan?: { __typename: 'Plan', id: string, name: string, dataGb?: number | null, minutes?: number | null, texts?: number | null, hotspotGb: number, network: string, speed: string, tagline: string, perks: Array<string>, trialDays?: number | null, isTrial: boolean, popular: boolean, price: { __typename: 'Money', cents: number, formatted: string } } | null, devicePaymentsLeft: { __typename: 'Money', cents: number, formatted: string } } };

export type TradeInQuoteQueryVariables = Exact<{
  input: TradeInInput;
}>;


export type TradeInQuoteQuery = { __typename: 'Query', tradeInQuote: { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'ServiceUnavailableError', service: string, retryAfterSeconds: number, code: string, message: string } | { __typename: 'TradeInQuote', id: string, condition: DeviceCondition, expiresAt: string, credit: { __typename: 'Money', cents: number, formatted: string }, model: { __typename: 'TradeInModel', id: string, name: string } } };

export type FinancingQuoteQueryVariables = Exact<{
  input: FinancingInput;
}>;


export type FinancingQuoteQuery = { __typename: 'Query', financingQuote: { __typename: 'FinancingQuote', sku: string, months: number, aprPercent: number, devicePrice: { __typename: 'Money', cents: number, formatted: string }, downPayment: { __typename: 'Money', cents: number, formatted: string }, tradeInCredit: { __typename: 'Money', cents: number, formatted: string }, financedAmount: { __typename: 'Money', cents: number, formatted: string }, monthlyPayment: { __typename: 'Money', cents: number, formatted: string }, dueToday: { __typename: 'Money', cents: number, formatted: string } } };

export type PlaceUpgradeOrderMutationVariables = Exact<{
  input: PlaceUpgradeOrderInput;
}>;


export type PlaceUpgradeOrderMutation = { __typename: 'Mutation', placeUpgradeOrder: { __typename: 'NotEligibleError', reason: string, code: string, message: string } | { __typename: 'Order', id: string, number: string, type: OrderType, status: OrderStatus, isTerminal: boolean, canCancel: boolean, placedAt: string, updatedAt: string, details: Record<string, unknown>, lines: Array<{ __typename: 'LineItem', label: string, detail?: string | null, monthly: boolean, amount: { __typename: 'Money', cents: number, formatted: string } }>, dueToday: { __typename: 'Money', cents: number, formatted: string }, monthly: { __typename: 'Money', cents: number, formatted: string }, tax: { __typename: 'Money', cents: number, formatted: string }, discount: { __typename: 'Money', cents: number, formatted: string }, delivery?: { __typename: 'Delivery', method: DeliveryMethod, address?: { __typename: 'Address', name: string, line1: string, line2?: string | null, city: string, state: string, zip: string } | null, store?: { __typename: 'Store', id: string, name: string, address: string, hours: string } | null } | null, tracking?: { __typename: 'Tracking', carrier?: string | null, trackingNumber?: string | null, status: string } | null, events: Array<{ __typename: 'OrderEvent', status: OrderStatus, note: string, at: string }>, esimProfile?: { __typename: 'EsimProfile', id: string, iccid: string, activationCode: string, status: EsimStatus, progress: number, failureReason?: string | null, isTerminal: boolean, orderId?: string | null, updatedAt: string } | null } | { __typename: 'OutOfStockError', sku: string, code: string, message: string } | { __typename: 'PaymentDeclinedError', declineCode?: string | null, code: string, message: string } | { __typename: 'QuoteExpiredError', quoteId: string, expiredAt: string, code: string, message: string } | { __typename: 'ServiceUnavailableError', service: string, retryAfterSeconds: number, code: string, message: string } | { __typename: 'ValidationError', code: string, message: string, issues: Array<{ __typename: 'FieldIssue', field: string, message: string }> } };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const MoneyFieldsFragmentDoc = /*#__PURE__*/ new TypedDocumentString(`fragment MoneyFields on Money { __typename cents formatted }`, {"fragmentName":"MoneyFields"}) as unknown as TypedDocumentString<MoneyFieldsFragment, unknown>;
export const PlanFieldsFragmentDoc = /*#__PURE__*/ new TypedDocumentString(`fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment MoneyFields on Money { __typename cents formatted }`, {"fragmentName":"PlanFields"}) as unknown as TypedDocumentString<PlanFieldsFragment, unknown>;
export const PaymentMethodFieldsFragmentDoc = /*#__PURE__*/ new TypedDocumentString(`fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault }`, {"fragmentName":"PaymentMethodFields"}) as unknown as TypedDocumentString<PaymentMethodFieldsFragment, unknown>;
export const QuoteFieldsFragmentDoc = /*#__PURE__*/ new TypedDocumentString(`fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault }`, {"fragmentName":"QuoteFields"}) as unknown as TypedDocumentString<QuoteFieldsFragment, unknown>;
export const EsimFieldsFragmentDoc = /*#__PURE__*/ new TypedDocumentString(`fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt }`, {"fragmentName":"EsimFields"}) as unknown as TypedDocumentString<EsimFieldsFragment, unknown>;
export const OrderFieldsFragmentDoc = /*#__PURE__*/ new TypedDocumentString(`fragment OrderFields on Order { __typename id number type status isTerminal canCancel placedAt updatedAt lines { __typename label detail amount { __typename ...MoneyFields } monthly } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } tax { __typename ...MoneyFields } discount { __typename ...MoneyFields } delivery { __typename method address { __typename name line1 line2 city state zip } store { __typename id name address hours } } tracking { __typename carrier trackingNumber status } events { __typename status note at } esimProfile { __typename ...EsimFields } details } fragment MoneyFields on Money { __typename cents formatted } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt }`, {"fragmentName":"OrderFields"}) as unknown as TypedDocumentString<OrderFieldsFragment, unknown>;
export const PortRequestFieldsFragmentDoc = /*#__PURE__*/ new TypedDocumentString(`fragment PortRequestFields on PortRequest { __typename id kind phoneNumber provider holderName status rejectionReason isTerminal createdAt updatedAt }`, {"fragmentName":"PortRequestFields"}) as unknown as TypedDocumentString<PortRequestFieldsFragment, unknown>;
export const UserErrorFieldsFragmentDoc = /*#__PURE__*/ new TypedDocumentString(`fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`, {"fragmentName":"UserErrorFields"}) as unknown as TypedDocumentString<UserErrorFieldsFragment, unknown>;
export const MeDocument = /*#__PURE__*/ new TypedDocumentString(`query Me { __typename me { __typename id email name phone isDemo sandboxExpiresAt unreadNotificationCount paymentMethods { __typename ...PaymentMethodFields } account { __typename id accountNumber status autopay balance { __typename ...MoneyFields } subscriptions { __typename id phoneNumber status simType cycleStart cycleEnd daysLeftInCycle activatedAt plan { __typename ...PlanFields } pendingPlan { __typename id name price { __typename ...MoneyFields } } device { __typename sku device { __typename id name } color { __typename id name hex } storageLabel since financing { __typename monthlyPayment { __typename ...MoneyFields } monthsLeft remaining { __typename ...MoneyFields } } } usage { __typename data { __typename used allowance unit percentUsed } minutes { __typename used allowance unit percentUsed } texts { __typename used allowance unit percentUsed } hotspot { __typename used allowance unit percentUsed } } addOns { __typename id purchasedAt expiresAt used addOn { __typename id name kind amount unit } } } } demoFaults { __typename service mode } } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault }`) as unknown as TypedDocumentString<MeQuery, MeQueryVariables>;
export const UsageHistoryDocument = /*#__PURE__*/ new TypedDocumentString(`query UsageHistory($days: Int) { __typename me { __typename id account { __typename id subscriptions { __typename id usageHistory(days: $days) { __typename date dataGb minutes texts } } } } }`) as unknown as TypedDocumentString<UsageHistoryQuery, UsageHistoryQueryVariables>;
export const TransactionsDocument = /*#__PURE__*/ new TypedDocumentString(`query Transactions($first: Int, $after: String) { __typename me { __typename id account { __typename id transactions(first: $first, after: $after) { __typename edges { __typename cursor node { __typename id kind description method createdAt amount { __typename ...MoneyFields } } } pageInfo { __typename hasNextPage endCursor } } } } } fragment MoneyFields on Money { __typename cents formatted }`) as unknown as TypedDocumentString<TransactionsQuery, TransactionsQueryVariables>;
export const NotificationsDocument = /*#__PURE__*/ new TypedDocumentString(`query Notifications($unreadOnly: Boolean) { __typename me { __typename id unreadNotificationCount notifications(unreadOnly: $unreadOnly) { __typename id channel title body read createdAt } } }`) as unknown as TypedDocumentString<NotificationsQuery, NotificationsQueryVariables>;
export const ReferralDocument = /*#__PURE__*/ new TypedDocumentString(`query Referral { __typename me { __typename id referral { __typename code shareUrl invited joined creditEarned { __typename ...MoneyFields } referrals { __typename id email status createdAt } } } } fragment MoneyFields on Money { __typename cents formatted }`) as unknown as TypedDocumentString<ReferralQuery, ReferralQueryVariables>;
export const PurchaseAddOnDocument = /*#__PURE__*/ new TypedDocumentString(`mutation PurchaseAddOn($input: PurchaseAddOnInput!) { __typename purchaseAddOn(input: $input) { __typename ... on Order { __typename ...OrderFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt } fragment OrderFields on Order { __typename id number type status isTerminal canCancel placedAt updatedAt lines { __typename label detail amount { __typename ...MoneyFields } monthly } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } tax { __typename ...MoneyFields } discount { __typename ...MoneyFields } delivery { __typename method address { __typename name line1 line2 city state zip } store { __typename id name address hours } } tracking { __typename carrier trackingNumber status } events { __typename status note at } esimProfile { __typename ...EsimFields } details } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<PurchaseAddOnMutation, PurchaseAddOnMutationVariables>;
export const SetAutopayDocument = /*#__PURE__*/ new TypedDocumentString(`mutation SetAutopay($enabled: Boolean!, $paymentMethodId: ID) { __typename setAutopay(enabled: $enabled, paymentMethodId: $paymentMethodId) { __typename id autopay } }`) as unknown as TypedDocumentString<SetAutopayMutation, SetAutopayMutationVariables>;
export const AddFundsDocument = /*#__PURE__*/ new TypedDocumentString(`mutation AddFunds($input: AddFundsInput!) { __typename addFunds(input: $input) { __typename ... on Payment { __typename id status amount { __typename ...MoneyFields } createdAt } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<AddFundsMutation, AddFundsMutationVariables>;
export const RedeemVoucherDocument = /*#__PURE__*/ new TypedDocumentString(`mutation RedeemVoucher($code: String!) { __typename redeemVoucher(code: $code) { __typename ... on Account { __typename id status balance { __typename ...MoneyFields } } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<RedeemVoucherMutation, RedeemVoucherMutationVariables>;
export const ApplyAccountPromoDocument = /*#__PURE__*/ new TypedDocumentString(`mutation ApplyAccountPromo($code: String!) { __typename applyAccountPromo(code: $code) { __typename ... on Account { __typename id balance { __typename ...MoneyFields } appliedPromos { __typename code label credit { __typename ...MoneyFields } appliedAt } } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<ApplyAccountPromoMutation, ApplyAccountPromoMutationVariables>;
export const ChangePlanDocument = /*#__PURE__*/ new TypedDocumentString(`mutation ChangePlan($input: ChangePlanInput!) { __typename changePlan(input: $input) { __typename id plan { __typename id name } pendingPlan { __typename id name } } }`) as unknown as TypedDocumentString<ChangePlanMutation, ChangePlanMutationVariables>;
export const CancelPendingPlanChangeDocument = /*#__PURE__*/ new TypedDocumentString(`mutation CancelPendingPlanChange($subscriptionId: ID!) { __typename cancelPendingPlanChange(subscriptionId: $subscriptionId) { __typename id pendingPlan { __typename id } } }`) as unknown as TypedDocumentString<CancelPendingPlanChangeMutation, CancelPendingPlanChangeMutationVariables>;
export const SetDefaultPaymentMethodDocument = /*#__PURE__*/ new TypedDocumentString(`mutation SetDefaultPaymentMethod($id: ID!) { __typename setDefaultPaymentMethod(id: $id) { __typename ...PaymentMethodFields } } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault }`) as unknown as TypedDocumentString<SetDefaultPaymentMethodMutation, SetDefaultPaymentMethodMutationVariables>;
export const RemovePaymentMethodDocument = /*#__PURE__*/ new TypedDocumentString(`mutation RemovePaymentMethod($id: ID!) { __typename removePaymentMethod(id: $id) }`) as unknown as TypedDocumentString<RemovePaymentMethodMutation, RemovePaymentMethodMutationVariables>;
export const InviteFriendDocument = /*#__PURE__*/ new TypedDocumentString(`mutation InviteFriend($email: String!) { __typename inviteFriend(email: $email) { __typename id email status createdAt } }`) as unknown as TypedDocumentString<InviteFriendMutation, InviteFriendMutationVariables>;
export const MarkNotificationsReadDocument = /*#__PURE__*/ new TypedDocumentString(`mutation MarkNotificationsRead($ids: [ID!]) { __typename markNotificationsRead(ids: $ids) }`) as unknown as TypedDocumentString<MarkNotificationsReadMutation, MarkNotificationsReadMutationVariables>;
export const UpdateProfileDocument = /*#__PURE__*/ new TypedDocumentString(`mutation UpdateProfile($input: UpdateProfileInput!) { __typename updateProfile(input: $input) { __typename id name phone } }`) as unknown as TypedDocumentString<UpdateProfileMutation, UpdateProfileMutationVariables>;
export const ResetDemoDataDocument = /*#__PURE__*/ new TypedDocumentString(`mutation ResetDemoData { __typename resetDemoData { __typename id } }`) as unknown as TypedDocumentString<ResetDemoDataMutation, ResetDemoDataMutationVariables>;
export const SetServiceFaultDocument = /*#__PURE__*/ new TypedDocumentString(`mutation SetServiceFault($service: ServiceName!, $mode: FaultMode!) { __typename setServiceFault(service: $service, mode: $mode) { __typename service mode } }`) as unknown as TypedDocumentString<SetServiceFaultMutation, SetServiceFaultMutationVariables>;
export const ServiceHealthDocument = /*#__PURE__*/ new TypedDocumentString(`query ServiceHealth { __typename serviceHealth { __typename service breaker consecutiveFailures retryAfterSeconds } }`) as unknown as TypedDocumentString<ServiceHealthQuery, ServiceHealthQueryVariables>;
export const StartActivationDocument = /*#__PURE__*/ new TypedDocumentString(`mutation StartActivation($input: StartActivationInput!) { __typename startActivation(input: $input) { __typename ... on Quote { __typename ...QuoteFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<StartActivationMutation, StartActivationMutationVariables>;
export const QuoteDocument = /*#__PURE__*/ new TypedDocumentString(`query Quote($id: ID!) { __typename quote(id: $id) { __typename ...QuoteFields order { __typename ...OrderFields } } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt } fragment OrderFields on Order { __typename id number type status isTerminal canCancel placedAt updatedAt lines { __typename label detail amount { __typename ...MoneyFields } monthly } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } tax { __typename ...MoneyFields } discount { __typename ...MoneyFields } delivery { __typename method address { __typename name line1 line2 city state zip } store { __typename id name address hours } } tracking { __typename carrier trackingNumber status } events { __typename status note at } esimProfile { __typename ...EsimFields } details }`) as unknown as TypedDocumentString<QuoteQuery, QuoteQueryVariables>;
export const OpenQuoteDocument = /*#__PURE__*/ new TypedDocumentString(`query OpenQuote { __typename me { __typename id openQuote { __typename ...QuoteFields } } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } }`) as unknown as TypedDocumentString<OpenQuoteQuery, OpenQuoteQueryVariables>;
export const SelectSimDocument = /*#__PURE__*/ new TypedDocumentString(`mutation SelectSim($input: SelectSimInput!) { __typename selectSim(input: $input) { __typename ... on Quote { __typename ...QuoteFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<SelectSimMutation, SelectSimMutationVariables>;
export const SetShippingAddressDocument = /*#__PURE__*/ new TypedDocumentString(`mutation SetShippingAddress($input: ShippingInput!) { __typename setShippingAddress(input: $input) { __typename ... on Quote { __typename ...QuoteFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<SetShippingAddressMutation, SetShippingAddressMutationVariables>;
export const ApplyPromoCodeDocument = /*#__PURE__*/ new TypedDocumentString(`mutation ApplyPromoCode($input: QuotePromoInput!) { __typename applyPromoCode(input: $input) { __typename ... on Quote { __typename ...QuoteFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<ApplyPromoCodeMutation, ApplyPromoCodeMutationVariables>;
export const SelectPhoneNumberDocument = /*#__PURE__*/ new TypedDocumentString(`mutation SelectPhoneNumber($input: SelectPhoneNumberInput!) { __typename selectPhoneNumber(input: $input) { __typename ... on Quote { __typename ...QuoteFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<SelectPhoneNumberMutation, SelectPhoneNumberMutationVariables>;
export const SetQuoteDeviceDocument = /*#__PURE__*/ new TypedDocumentString(`mutation SetQuoteDevice($input: QuoteDeviceInput!) { __typename setQuoteDevice(input: $input) { __typename ... on Quote { __typename ...QuoteFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<SetQuoteDeviceMutation, SetQuoteDeviceMutationVariables>;
export const RemovePromoCodeDocument = /*#__PURE__*/ new TypedDocumentString(`mutation RemovePromoCode($quoteId: ID!) { __typename removePromoCode(quoteId: $quoteId) { __typename ... on Quote { __typename ...QuoteFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<RemovePromoCodeMutation, RemovePromoCodeMutationVariables>;
export const AddPaymentMethodDocument = /*#__PURE__*/ new TypedDocumentString(`mutation AddPaymentMethod($input: AddPaymentMethodInput!) { __typename addPaymentMethod(input: $input) { __typename ... on PaymentMethod { __typename ...PaymentMethodFields } ...UserErrorFields } } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<AddPaymentMethodMutation, AddPaymentMethodMutationVariables>;
export const SetQuotePaymentMethodDocument = /*#__PURE__*/ new TypedDocumentString(`mutation SetQuotePaymentMethod($input: QuotePaymentInput!) { __typename setQuotePaymentMethod(input: $input) { __typename ... on Quote { __typename ...QuoteFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<SetQuotePaymentMethodMutation, SetQuotePaymentMethodMutationVariables>;
export const RenewQuoteDocument = /*#__PURE__*/ new TypedDocumentString(`mutation RenewQuote($quoteId: ID!) { __typename renewQuote(quoteId: $quoteId) { __typename ... on Quote { __typename ...QuoteFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular } fragment PaymentMethodFields on PaymentMethod { __typename id brand last4 expMonth expYear holderName isDefault } fragment QuoteFields on Quote { __typename id status nextStep expiresAt secondsUntilExpiry plan { __typename ...PlanFields } simOption iccid phoneNumber device { __typename sku device { __typename id name } color { __typename id name hex } storageGb storageLabel price { __typename ...MoneyFields } financing monthlyPayment { __typename ...MoneyFields } months } shippingAddress { __typename name line1 line2 city state zip } paymentMethod { __typename ...PaymentMethodFields } promoCode promoLabel pricing { __typename lines { __typename label detail amount { __typename ...MoneyFields } monthly } subtotal { __typename ...MoneyFields } discount { __typename ...MoneyFields } tax { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } balanceCredit { __typename ...MoneyFields } } } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<RenewQuoteMutation, RenewQuoteMutationVariables>;
export const SubmitActivationDocument = /*#__PURE__*/ new TypedDocumentString(`mutation SubmitActivation($input: SubmitActivationInput!) { __typename submitActivation(input: $input) { __typename ... on Order { __typename ...OrderFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt } fragment OrderFields on Order { __typename id number type status isTerminal canCancel placedAt updatedAt lines { __typename label detail amount { __typename ...MoneyFields } monthly } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } tax { __typename ...MoneyFields } discount { __typename ...MoneyFields } delivery { __typename method address { __typename name line1 line2 city state zip } store { __typename id name address hours } } tracking { __typename carrier trackingNumber status } events { __typename status note at } esimProfile { __typename ...EsimFields } details } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<SubmitActivationMutation, SubmitActivationMutationVariables>;
export const RetryEsimInstallDocument = /*#__PURE__*/ new TypedDocumentString(`mutation RetryEsimInstall($orderId: ID!) { __typename retryEsimInstall(orderId: $orderId) { __typename ... on EsimProfile { __typename ...EsimFields } ...UserErrorFields } } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<RetryEsimInstallMutation, RetryEsimInstallMutationVariables>;
export const DemoUsersDocument = /*#__PURE__*/ new TypedDocumentString(`query DemoUsers { __typename demoUsers { __typename email name description } }`) as unknown as TypedDocumentString<DemoUsersQuery, DemoUsersQueryVariables>;
export const RequestSignInCodeDocument = /*#__PURE__*/ new TypedDocumentString(`mutation RequestSignInCode($email: String!) { __typename requestSignInCode(email: $email) { __typename email expiresAt demoCode } }`) as unknown as TypedDocumentString<RequestSignInCodeMutation, RequestSignInCodeMutationVariables>;
export const VerifySignInCodeDocument = /*#__PURE__*/ new TypedDocumentString(`mutation VerifySignInCode($email: String!, $code: String!, $name: String) { __typename verifySignInCode(email: $email, code: $code, name: $name) { __typename ... on AuthPayload { __typename accessToken refreshToken accessTokenExpiresAt isNewCustomer customer { __typename id email name } } ... on InvalidSignInCodeError { __typename code message attemptsLeft } ... on ValidationError { __typename message issues { __typename field message } } } }`) as unknown as TypedDocumentString<VerifySignInCodeMutation, VerifySignInCodeMutationVariables>;
export const RefreshSessionDocument = /*#__PURE__*/ new TypedDocumentString(`mutation RefreshSession($refreshToken: String!) { __typename refreshSession(refreshToken: $refreshToken) { __typename accessToken refreshToken accessTokenExpiresAt } }`) as unknown as TypedDocumentString<RefreshSessionMutation, RefreshSessionMutationVariables>;
export const SignOutDocument = /*#__PURE__*/ new TypedDocumentString(`mutation SignOut($refreshToken: String!) { __typename signOut(refreshToken: $refreshToken) }`) as unknown as TypedDocumentString<SignOutMutation, SignOutMutationVariables>;
export const PlansDocument = /*#__PURE__*/ new TypedDocumentString(`query Plans { __typename plans { __typename ...PlanFields } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular }`) as unknown as TypedDocumentString<PlansQuery, PlansQueryVariables>;
export const AddOnsDocument = /*#__PURE__*/ new TypedDocumentString(`query AddOns { __typename addOns { __typename id name description kind amount unit price { __typename ...MoneyFields } } } fragment MoneyFields on Money { __typename cents formatted }`) as unknown as TypedDocumentString<AddOnsQuery, AddOnsQueryVariables>;
export const DevicesDocument = /*#__PURE__*/ new TypedDocumentString(`query Devices($maker: String) { __typename devices(maker: $maker) { __typename id name maker blurb specs foldable colors { __typename id name hex legacyIds } fromPrice { __typename ...MoneyFields } variants { __typename sku colorId storageGb storageLabel price { __typename ...MoneyFields } inStock } } } fragment MoneyFields on Money { __typename cents formatted }`) as unknown as TypedDocumentString<DevicesQuery, DevicesQueryVariables>;
export const UpgradeOptionsDocument = /*#__PURE__*/ new TypedDocumentString(`query UpgradeOptions { __typename tradeInModels { __typename id name } stores { __typename id name address hours } }`) as unknown as TypedDocumentString<UpgradeOptionsQuery, UpgradeOptionsQueryVariables>;
export const CheckDeviceDocument = /*#__PURE__*/ new TypedDocumentString(`query CheckDevice($imei: String!) { __typename checkDevice(imei: $imei) { __typename imei model compatible esimCapable reason } }`) as unknown as TypedDocumentString<CheckDeviceQuery, CheckDeviceQueryVariables>;
export const CheckSimDocument = /*#__PURE__*/ new TypedDocumentString(`query CheckSim($iccid: String!) { __typename checkSim(iccid: $iccid) { __typename iccid valid available message } }`) as unknown as TypedDocumentString<CheckSimQuery, CheckSimQueryVariables>;
export const CheckPromoDocument = /*#__PURE__*/ new TypedDocumentString(`query CheckPromo($code: String!, $quoteId: ID) { __typename checkPromo(code: $code, quoteId: $quoteId) { __typename code valid label reason } }`) as unknown as TypedDocumentString<CheckPromoQuery, CheckPromoQueryVariables>;
export const AvailableNumbersDocument = /*#__PURE__*/ new TypedDocumentString(`query AvailableNumbers($areaCode: String!) { __typename availableNumbers(areaCode: $areaCode) }`) as unknown as TypedDocumentString<AvailableNumbersQuery, AvailableNumbersQueryVariables>;
export const DemoSimsDocument = /*#__PURE__*/ new TypedDocumentString(`query DemoSims($first: Int) { __typename demoSims(first: $first) }`) as unknown as TypedDocumentString<DemoSimsQuery, DemoSimsQueryVariables>;
export const TestCardsDocument = /*#__PURE__*/ new TypedDocumentString(`query TestCards { __typename testCards { __typename number label } }`) as unknown as TypedDocumentString<TestCardsQuery, TestCardsQueryVariables>;
export const OrderDocument = /*#__PURE__*/ new TypedDocumentString(`query Order($id: ID!) { __typename order(id: $id) { __typename ...OrderFields } } fragment MoneyFields on Money { __typename cents formatted } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt } fragment OrderFields on Order { __typename id number type status isTerminal canCancel placedAt updatedAt lines { __typename label detail amount { __typename ...MoneyFields } monthly } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } tax { __typename ...MoneyFields } discount { __typename ...MoneyFields } delivery { __typename method address { __typename name line1 line2 city state zip } store { __typename id name address hours } } tracking { __typename carrier trackingNumber status } events { __typename status note at } esimProfile { __typename ...EsimFields } details }`) as unknown as TypedDocumentString<OrderQuery, OrderQueryVariables>;
export const EsimProfileDocument = /*#__PURE__*/ new TypedDocumentString(`query EsimProfile($id: ID!) { __typename esimProfile(id: $id) { __typename ...EsimFields } } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt }`) as unknown as TypedDocumentString<EsimProfileQuery, EsimProfileQueryVariables>;
export const OrdersDocument = /*#__PURE__*/ new TypedDocumentString(`query Orders($first: Int, $after: String, $type: OrderType) { __typename me { __typename id orders(first: $first, after: $after, type: $type) { __typename edges { __typename cursor node { __typename ...OrderFields } } pageInfo { __typename hasNextPage endCursor } } } } fragment MoneyFields on Money { __typename cents formatted } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt } fragment OrderFields on Order { __typename id number type status isTerminal canCancel placedAt updatedAt lines { __typename label detail amount { __typename ...MoneyFields } monthly } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } tax { __typename ...MoneyFields } discount { __typename ...MoneyFields } delivery { __typename method address { __typename name line1 line2 city state zip } store { __typename id name address hours } } tracking { __typename carrier trackingNumber status } events { __typename status note at } esimProfile { __typename ...EsimFields } details }`) as unknown as TypedDocumentString<OrdersQuery, OrdersQueryVariables>;
export const CancelOrderDocument = /*#__PURE__*/ new TypedDocumentString(`mutation CancelOrder($orderId: ID!) { __typename cancelOrder(orderId: $orderId) { __typename ...OrderFields } } fragment MoneyFields on Money { __typename cents formatted } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt } fragment OrderFields on Order { __typename id number type status isTerminal canCancel placedAt updatedAt lines { __typename label detail amount { __typename ...MoneyFields } monthly } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } tax { __typename ...MoneyFields } discount { __typename ...MoneyFields } delivery { __typename method address { __typename name line1 line2 city state zip } store { __typename id name address hours } } tracking { __typename carrier trackingNumber status } events { __typename status note at } esimProfile { __typename ...EsimFields } details }`) as unknown as TypedDocumentString<CancelOrderMutation, CancelOrderMutationVariables>;
export const OrderUpdatedDocument = /*#__PURE__*/ new TypedDocumentString(`subscription OrderUpdated($orderId: ID!) { orderUpdated(orderId: $orderId) { __typename ...OrderFields } } fragment MoneyFields on Money { __typename cents formatted } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt } fragment OrderFields on Order { __typename id number type status isTerminal canCancel placedAt updatedAt lines { __typename label detail amount { __typename ...MoneyFields } monthly } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } tax { __typename ...MoneyFields } discount { __typename ...MoneyFields } delivery { __typename method address { __typename name line1 line2 city state zip } store { __typename id name address hours } } tracking { __typename carrier trackingNumber status } events { __typename status note at } esimProfile { __typename ...EsimFields } details }`) as unknown as TypedDocumentString<OrderUpdatedSubscription, OrderUpdatedSubscriptionVariables>;
export const EsimProfileUpdatedDocument = /*#__PURE__*/ new TypedDocumentString(`subscription EsimProfileUpdated($profileId: ID!) { esimProfileUpdated(profileId: $profileId) { __typename ...EsimFields } } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt }`) as unknown as TypedDocumentString<EsimProfileUpdatedSubscription, EsimProfileUpdatedSubscriptionVariables>;
export const UpgradeEligibilityDocument = /*#__PURE__*/ new TypedDocumentString(`query UpgradeEligibility { __typename upgradeEligibility { __typename eligible reason subscriptionId currentPlan { __typename ...PlanFields } devicePaymentsLeft { __typename ...MoneyFields } } } fragment MoneyFields on Money { __typename cents formatted } fragment PlanFields on Plan { __typename id name price { __typename ...MoneyFields } dataGb minutes texts hotspotGb network speed tagline perks trialDays isTrial popular }`) as unknown as TypedDocumentString<UpgradeEligibilityQuery, UpgradeEligibilityQueryVariables>;
export const TradeInQuoteDocument = /*#__PURE__*/ new TypedDocumentString(`query TradeInQuote($input: TradeInInput!) { __typename tradeInQuote(input: $input) { __typename ... on TradeInQuote { __typename id condition expiresAt credit { __typename ...MoneyFields } model { __typename id name } } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<TradeInQuoteQuery, TradeInQuoteQueryVariables>;
export const FinancingQuoteDocument = /*#__PURE__*/ new TypedDocumentString(`query FinancingQuote($input: FinancingInput!) { __typename financingQuote(input: $input) { __typename sku months aprPercent devicePrice { __typename ...MoneyFields } downPayment { __typename ...MoneyFields } tradeInCredit { __typename ...MoneyFields } financedAmount { __typename ...MoneyFields } monthlyPayment { __typename ...MoneyFields } dueToday { __typename ...MoneyFields } } } fragment MoneyFields on Money { __typename cents formatted }`) as unknown as TypedDocumentString<FinancingQuoteQuery, FinancingQuoteQueryVariables>;
export const PlaceUpgradeOrderDocument = /*#__PURE__*/ new TypedDocumentString(`mutation PlaceUpgradeOrder($input: PlaceUpgradeOrderInput!) { __typename placeUpgradeOrder(input: $input) { __typename ... on Order { __typename ...OrderFields } ...UserErrorFields } } fragment MoneyFields on Money { __typename cents formatted } fragment EsimFields on EsimProfile { __typename id iccid activationCode status progress failureReason isTerminal orderId updatedAt } fragment OrderFields on Order { __typename id number type status isTerminal canCancel placedAt updatedAt lines { __typename label detail amount { __typename ...MoneyFields } monthly } dueToday { __typename ...MoneyFields } monthly { __typename ...MoneyFields } tax { __typename ...MoneyFields } discount { __typename ...MoneyFields } delivery { __typename method address { __typename name line1 line2 city state zip } store { __typename id name address hours } } tracking { __typename carrier trackingNumber status } events { __typename status note at } esimProfile { __typename ...EsimFields } details } fragment UserErrorFields on UserError { __typename code message ... on ValidationError { __typename issues { __typename field message } } ... on PaymentDeclinedError { __typename declineCode } ... on QuoteExpiredError { __typename quoteId expiredAt } ... on NotEligibleError { __typename reason } ... on InvalidCodeError { __typename codeEntered } ... on OutOfStockError { __typename sku } ... on ServiceUnavailableError { __typename service retryAfterSeconds } }`) as unknown as TypedDocumentString<PlaceUpgradeOrderMutation, PlaceUpgradeOrderMutationVariables>;