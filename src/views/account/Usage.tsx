'use client';

import { useAccount } from './AccountContext';
import { Icon, Spinner } from '../../components/ui';
import { shortDate } from '../../lib/format';
import { Pagination, SectionHeader, useFlash, usePaged } from './shared';
import { AddOnBars, UsageRadials, useRefreshUsage } from './UsageWidgets';

export function UsagePage() {
  const account = useAccount();
  const { flash, node } = useFlash();
  const { refresh, busy } = useRefreshUsage();
  const history = [...account.usageHistory].reverse();
  const paged = usePaged(history, 7);
  const peak = Math.max(0.1, ...history.map((d) => d.dataGb));

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Usage"
        intro="This cycle at a glance, plus a day-by-day history."
        action={
          <button type="button" className="btn-secondary btn-sm self-start" onClick={() => refresh(flash)} disabled={busy}>
            {busy ? <Spinner /> : <Icon name="refresh" className="h-4 w-4" />}
            Refresh usage
          </button>
        }
      />
      {node}
      <section aria-labelledby="u-plan" className="panel p-5 sm:p-6">
        <h2 id="u-plan" className="mb-5 text-h3">
          Plan usage
        </h2>
        <UsageRadials account={account} loading={busy} />
      </section>
      <section aria-labelledby="u-addons" className="panel p-5 sm:p-6">
        <h2 id="u-addons" className="mb-5 text-h3">
          Add-on usage
        </h2>
        <AddOnBars account={account} />
      </section>
      <section aria-labelledby="u-hist" className="panel p-5 sm:p-6">
        <h2 id="u-hist" className="text-h3">
          Usage history
        </h2>
        <div className="mt-3 overflow-x-auto rounded-xs focus-visible:shadow-focus focus-visible:outline-none" tabIndex={0} role="region" aria-labelledby="u-hist">
          <table className="w-full min-w-[360px] text-left text-sm">
            <caption className="sr-only">Daily usage, newest first</caption>
            <thead className="text-caption text-muted">
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-3 font-semibold">Date</th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">Data</th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">Talk</th>
                <th scope="col" className="py-2 text-right font-semibold">Texts</th>
              </tr>
            </thead>
            <tbody>
              {paged.rows.map((d, i) => (
                <tr key={d.date + i} className="border-b border-line last:border-0">
                  <td className="whitespace-nowrap py-3 pr-3 text-muted">{shortDate(d.date)}</td>
                  <td className="py-3 pr-3">
                    <span className="flex items-center justify-end gap-3">
                      <span className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-raised sm:block" aria-hidden="true">
                        <span className="block h-full rounded-full bg-brand" style={{ width: `${(d.dataGb / peak) * 100}%` }} />
                      </span>
                      <span className="num w-16 text-right font-medium">{d.dataGb} GB</span>
                    </span>
                  </td>
                  <td className="num py-3 pr-3 text-right">{d.minutes} min</td>
                  <td className="num py-3 text-right">{d.texts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination label="Usage history pages" page={paged.page} pages={paged.pages} total={paged.total} perPage={paged.perPage} onPage={paged.setPage} />
      </section>
    </div>
  );
}
