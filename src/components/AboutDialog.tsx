'use client';

import { useState } from 'react';
import { Dialog } from './Dialog';

export const ABOUT_TEXT =
  "This demo follows the customer journeys I've built at TELUS over the years for Public Mobile and Koodo, across web, the mobile app, account management portals and postpaid applications. The brand, data and code here are fictional and original.";

export function AboutButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="inline-flex min-h-[44px] items-center underline-offset-4 hover:text-ink hover:underline" onClick={() => setOpen(true)}>
        About this demo
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="About this demo">
        <div className="space-y-3 text-muted">
          <p className="text-ink">{ABOUT_TEXT}</p>
          <p>
            Nimbus Mobile is made up. Plans, phones, stores, numbers and payments are all fake. Data comes from a demo Nimbus API through this app&apos;s own server,
            with a built-in offline copy if the API is away. Only published test card numbers are accepted.
          </p>
          <p>Built with Next.js (App Router), React, TypeScript, Tailwind and Zustand, hosted on Vercel, with AI-assisted engineering (Claude Code).</p>
        </div>
      </Dialog>
    </>
  );
}
