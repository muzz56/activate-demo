import type { Metadata } from 'next';
import { StepRoute } from '@/views/activate/StepRoute';
import { FLOW_STEPS } from '@/store/steps';

/**
 * The steps after plan choice. Each is a static shell; the step itself needs the visitor's
 * saved progress, so it renders in the browser.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return FLOW_STEPS.filter((s) => s.id !== 'plan').map((s) => ({ step: s.id }));
}

type Props = { params: Promise<{ step: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { step } = await params;
  return { title: FLOW_STEPS.find((s) => s.id === step)?.title ?? 'Activate', robots: { index: false } };
}

export default async function StepPage({ params }: Props) {
  const { step } = await params;
  return <StepRoute step={step} />;
}
