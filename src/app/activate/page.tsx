import type { Metadata } from 'next';
import { ResumeEntry } from '@/views/activate/StepRoute';

export const metadata: Metadata = { title: 'Activate', robots: { index: false } };

/** Picks up where the visitor left off. */
export default function ActivatePage() {
  return <ResumeEntry />;
}
