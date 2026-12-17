import { Suspense } from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { AccountShell } from '@/views/account/AccountShell';
import { AccountSkeleton } from '@/components/Skeletons';
import { loadMe } from '@/data/mappers';
import { SESSION, serverRequester } from '@/server/nimbus';
import type { Account } from '@/store/types';

export const metadata: Metadata = {
  title: { default: 'Your account', template: '%s · Your account · Nimbus Activate (demo)' },
  robots: { index: false, follow: false },
};

/**
 * The account area streams: the frame's skeleton goes out at once, and the account arrives
 * in the same response once the API answers. The proxy has already checked the session.
 */
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <WithAccount>{children}</WithAccount>
    </Suspense>
  );
}

async function WithAccount({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const live = !jar.get(SESSION.mock) && (jar.has(SESSION.access) || jar.has(SESSION.refresh));
  let account: Account | null = null;
  if (live) {
    try {
      account = await loadMe(serverRequester({ canWrite: false }));
    } catch {
      // The browser tries again through a server action, which can refresh the session.
      account = null;
    }
  }
  return <AccountShell initial={account}>{children}</AccountShell>;
}
