'use client';

import { useState } from 'react';
import { Icon } from './ui';

/** Generic app download buttons; the demo has no real app store listing. */
export function AppBadges() {
  const [msg, setMsg] = useState('');
  const badge = (platform: string, sub: string) => (
    <button
      type="button"
      onClick={() => setMsg(`Demo only: there is no ${platform} app to download.`)}
      className="flex min-h-[48px] items-center gap-2.5 rounded-sm bg-inverse px-3.5 py-1.5 text-left text-on-inverse transition-opacity duration-fast hover:opacity-90"
    >
      <Icon name="phone" className="h-5 w-5" />
      <span>
        <span className="block text-[11px] leading-tight opacity-70">{sub}</span>
        <span className="block text-[15px] font-semibold leading-tight">Nimbus for {platform}</span>
      </span>
    </button>
  );
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {badge('iPhone', 'Download the app')}
        {badge('Android', 'Get the app')}
      </div>
      <p role="status" className="mt-2 min-h-[1.25rem] text-sm text-muted">
        {msg}
      </p>
    </div>
  );
}
