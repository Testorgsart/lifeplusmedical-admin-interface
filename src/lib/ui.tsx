import type { ReactNode } from 'react';

// Response body of a 200 for one operation, e.g. Ok<paths['/api/admin/users']['get']>
export type Ok<T> = T extends { responses: { 200: { content: { 'application/json': infer B } } } } ? B : never;

// Turns any API error body into a sentence for the screen.
export function errText(e: unknown): string {
  const x = e as { error?: string; message?: string; issues?: { message?: string }[] } | undefined;
  if (x?.error === 'forbidden') return 'You do not have permission to do this.';
  if (x?.issues?.length) return x.issues.map((i) => i.message).join('. ');
  return x?.message ?? x?.error ?? 'Something went wrong. Please try again.';
}

export const inp = 'mt-1 w-full rounded border bg-white px-3 py-2';
export const btn = 'rounded bg-blue-700 px-4 py-2 text-white disabled:opacity-50';
export const btn2 = 'rounded border bg-white px-4 py-2 disabled:opacity-50';
export const card = 'rounded-lg border bg-white p-4';

export const Err = ({ children }: { children?: ReactNode }) =>
  children ? <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-800">{children}</p> : null;

export const Badge = ({ children, cls }: { children: ReactNode; cls: string }) => (
  <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${cls}`}>{children}</span>
);

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');
