'use server';

import { cookies } from 'next/headers';
import { DEMO, loadMe, toLiveOrder, toPaymentMethod } from '@/data/mappers';
import { fail, ok, type LiveOrder, type Result } from '@/data/source';
import type { Account, PaymentMethod } from '@/store/types';
import {
  AddPaymentMethodDocument,
  MeDocument,
  RequestSignInCodeDocument,
  SetAutopayDocument,
  SetQuotePaymentMethodDocument,
  SubmitActivationDocument,
  VerifySignInCodeDocument,
  type VerifySignInCodeMutation,
} from '@/data/gql/graphql';
import { SESSION, SessionEnded, clearSession, clientIp, rawGql, serverRequester, sessionGql, setSession } from '@/server/nimbus';

/**
 * Server actions: the steps that create or use a session. Tokens are set here as httpOnly
 * cookies and never returned to the browser.
 */

const messageOf = (e: unknown) => {
  const code = (e as { code?: string })?.code;
  if (e instanceof SessionEnded) return { message: 'Your session ended. Sign in again to carry on.', code: e.reason === 'DEMO_SESSION_EXPIRED' ? 'DEMO_SESSION_EXPIRED' : 'UNAUTHENTICATED' };
  if (code === 'RATE_LIMITED') return { message: "That's a lot of requests in a short time. Try again in a minute.", code };
  if (code === 'NETWORK') return { message: "We couldn't reach Nimbus. Check your connection and try again.", code };
  return { message: 'Something went wrong on our side. Try again in a moment.', code };
};

async function verify(email: string, code: string, name?: string): Promise<Result<{ name: string; isNew: boolean }>> {
  const r = await rawGql<VerifySignInCodeMutation>(VerifySignInCodeDocument.toString(), { email, code, name: name || null }, null, await clientIp());
  if (r.errors?.length || !r.data) {
    const m = messageOf({ code: r.errors?.[0]?.extensions?.code });
    return fail(m.message, m.code);
  }
  const v = r.data.verifySignInCode;
  if (v.__typename !== 'AuthPayload') {
    const attempts = v.__typename === 'InvalidSignInCodeError' ? v.attemptsLeft : null;
    return fail(attempts != null ? `That code doesn't match. ${attempts} ${attempts === 1 ? 'try' : 'tries'} left.` : v.message, v.__typename);
  }
  await setSession({ accessToken: v.accessToken, refreshToken: v.refreshToken });
  // A live session replaces the offline demo.
  (await cookies()).delete(SESSION.mock);
  return ok({ name: v.customer.name, isNew: v.isNewCustomer });
}

/** Checks the emailed code and starts a session. */
export async function signInAction(email: string, code: string, name?: string): Promise<Result<{ user: { email: string; name: string }; hasLine: boolean }>> {
  const v = await verify(email, code, name);
  if (!v.ok) return v;
  try {
    const me = await serverRequester({ canWrite: true })(MeDocument);
    const hasLine = !!me.me?.account?.subscriptions.some((s) => s.status !== 'CANCELLED');
    return ok({ user: { email, name: v.value.name }, hasLine });
  } catch (e) {
    const m = messageOf(e);
    return fail(m.message, m.code);
  }
}

/** "Explore an existing account": signs in as the seeded demo customer, in its own sandbox. */
export async function exploreAction(): Promise<Result<Account>> {
  const req = await rawGql<{ requestSignInCode: { demoCode: string | null } }>(RequestSignInCodeDocument.toString(), { email: DEMO.withLine }, null, await clientIp());
  const code = req.data?.requestSignInCode.demoCode;
  if (!code) {
    const m = messageOf({ code: req.errors?.[0]?.extensions?.code });
    return fail(req.errors ? m.message : 'The live service didn’t return a demo code. Try the offline demo instead.', m.code);
  }
  const v = await verify(DEMO.withLine, code);
  if (!v.ok) return v;
  return loadAccountAction();
}

export async function loadAccountAction(): Promise<Result<Account>> {
  try {
    const account = await loadMe(serverRequester({ canWrite: true }));
    return account ? ok(account) : fail('Sign in again to see your account.', 'UNAUTHENTICATED');
  } catch (e) {
    const m = messageOf(e);
    return fail(m.message, m.code);
  }
}

export async function signOutAction() {
  const jar = await cookies();
  const refresh = jar.get(SESSION.refresh)?.value;
  await clearSession();
  if (refresh) await rawGql('mutation SignOut($refreshToken: String!) { signOut(refreshToken: $refreshToken) }', { refreshToken: refresh }).catch(() => null);
}

/**
 * Checkout. The browser already swapped the card for a token at the payment processor, so
 * only the token arrives here; the server saves it, attaches it, submits and sets auto-pay.
 */
export async function checkoutAction(input: { quoteId: string; cardToken: string; autopay: boolean; idempotencyKey: string; address: Account['address'] }): Promise<
  Result<{ account: Account; order: LiveOrder; card: PaymentMethod }>
> {
  const request = serverRequester({ canWrite: true });
  try {
    const added = (await request(AddPaymentMethodDocument, { input: { token: input.cardToken, makeDefault: true } })).addPaymentMethod;
    if (added.__typename !== 'PaymentMethod') return fail((added as { message?: string }).message ?? 'We couldn’t save that card.', added.__typename);
    const card = toPaymentMethod(added);
    const set = (await request(SetQuotePaymentMethodDocument, { input: { quoteId: input.quoteId, paymentMethodId: card.token } })).setQuotePaymentMethod;
    if (set.__typename !== 'Quote') return fail((set as { message?: string }).message ?? 'We couldn’t use that card.', set.__typename);
    const sub = (await request(SubmitActivationDocument, { input: { quoteId: input.quoteId, idempotencyKey: input.idempotencyKey } })).submitActivation;
    if (sub.__typename !== 'Order') return fail((sub as { message?: string }).message ?? 'We couldn’t place your order.', sub.__typename);
    await sessionGql(SetAutopayDocument.toString(), { enabled: input.autopay, paymentMethodId: card.token }, { canWrite: true }).catch(() => null);
    const account = await loadMe(request);
    if (!account) return fail('Your order went through. Sign in again to see it.', 'UNAUTHENTICATED');
    return ok({ account: { ...account, card, autopay: input.autopay, address: input.address ?? account.address }, order: toLiveOrder(sub, 'stream'), card });
  } catch (e) {
    const m = messageOf(e);
    return fail(m.message, m.code);
  }
}
