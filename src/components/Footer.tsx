import { AboutButton } from './AboutDialog';

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Fictional brand and data. Built with AI-assisted engineering (Claude Code).</p>
        <nav aria-label="Footer" className="-my-2.5 flex flex-wrap gap-x-5">
          <a className="inline-flex min-h-[44px] items-center underline-offset-4 hover:text-ink hover:underline" href="/phones">
            Phones
          </a>
          <AboutButton />
          <a className="inline-flex min-h-[44px] items-center underline-offset-4 hover:text-ink hover:underline" href="https://github.com/muzz56/activate-demo">
            Source
          </a>
          <a className="inline-flex min-h-[44px] items-center underline-offset-4 hover:text-ink hover:underline" href="https://muzz56.github.io/portfolio/">
            Portfolio
          </a>
        </nav>
      </div>
    </footer>
  );
}
