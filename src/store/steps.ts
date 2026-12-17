/** The activation steps, in order. Shared by server routes and the client store. */
export const FLOW_STEPS = [
  { id: 'plan', label: 'Plan', title: 'Choose a plan', back: 'plans' },
  { id: 'signin', label: 'Account', title: 'Sign in', back: 'sign in' },
  { id: 'sim', label: 'SIM', title: 'SIM choice', back: 'SIM choice' },
  { id: 'device', label: 'Phone', title: 'Your phone', back: 'your phone' },
  { id: 'address', label: 'Shipping', title: 'Shipping address', back: 'shipping' },
  { id: 'payment', label: 'Payment', title: 'Payment', back: 'payment' },
  { id: 'done', label: 'Done', title: 'Finish in the app', back: 'confirmation' },
] as const;

export type StepId = (typeof FLOW_STEPS)[number]['id'];
