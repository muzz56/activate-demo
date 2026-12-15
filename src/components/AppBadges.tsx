import { useState } from 'react';
import { Icon } from './ui';

/** Generic app download buttons; the demo has no real app store listing. */
export function AppBadges() {
  const [msg, setMsg] = useState('');
  const badge = (platform: string, sub: string) => (
    <button
      type="button"
      onClick={() => setMsg(`Demo only: there is no ${platform} app to download.`)}
      className="flex min-h-[52px] items-center gap-3 rounded-xl border border-ink/30 bg-black px-4 py-2 text-left text-white hover:border-ink"
    >
      <Icon name="phone" className="h-6 w-6" />
      <span>
        <span className="block text-[11px] leading-tight text-white/70">{sub}</span>
        <span className="block text-base font-bold leading-tight">Nimbus for {platform}</span>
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
