import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { paths } from '../api/schema';
import { Badge, btn2, card, cap, Err, errText, inp, type Ok } from '../lib/ui';

type Row = Ok<paths['/api/admin/audit-log']['get']>['items'][number];

const ACTIONS: Record<string, string> = {
  create: 'bg-green-100 text-green-800',
  update: 'bg-blue-100 text-blue-800',
  delete: 'bg-red-100 text-red-800',
  approve: 'bg-purple-100 text-purple-800',
  view_sensitive: 'bg-amber-100 text-amber-800',
  login: 'bg-slate-200 text-slate-700',
};
const PAGE_SIZE = 50;

const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

export function AuditLog() {
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [entity, setEntity] = useState('');
  const [entityInput, setEntityInput] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.GET('/api/admin/audit-log', { params: { query: { page, pageSize: PAGE_SIZE, action: action || undefined, entity: entity || undefined } } })
      .then(({ data, error }) => {
        setError(error ? errText(error) : '');
        setRows(data?.items ?? []);
        setTotal(data?.total ?? 0);
      });
  }, [page, action, entity]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">Audit log</h1>
      <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); setPage(1); setEntity(entityInput.trim()); }}>
        <label className="text-sm">Action
          <select value={action} onChange={(e) => { setPage(1); setAction(e.target.value); }} className={inp}>
            <option value="">All actions</option>
            {Object.keys(ACTIONS).map((a) => <option key={a} value={a}>{cap(a)}</option>)}
          </select>
        </label>
        <label className="text-sm">Record type (e.g. lead, refund)
          <input value={entityInput} onChange={(e) => setEntityInput(e.target.value)} className={inp} />
        </label>
        <button className={btn2}>Filter</button>
      </form>
      <Err>{error}</Err>
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.id} className={card}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Badge cls={ACTIONS[r.action] ?? 'bg-slate-200 text-slate-700'}>{cap(r.action)}</Badge>
              <span className="font-medium">{cap(r.entity)}</span>
              <span className="text-sm text-slate-600">by {r.userName ?? 'unknown'}</span>
              <span className="text-sm text-slate-500 sm:ml-auto">{when(r.at)}</span>
              {r.diff != null && (
                <button onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id} className="text-sm text-blue-700 underline">
                  {open === r.id ? 'Hide details' : 'Details'}
                </button>
              )}
            </div>
            {open === r.id && <pre className="mt-2 overflow-x-auto rounded bg-slate-100 p-2 text-xs">{JSON.stringify(r.diff, null, 2)}</pre>}
          </div>
        ))}
        {rows.length === 0 && !error && <p className="text-slate-600">Nothing matches.</p>}
      </div>
      <div className="flex items-center gap-3 text-sm">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className={btn2}>Previous</button>
        <span>Page {page} of {pages} ({total} entries)</span>
        <button disabled={page >= pages} onClick={() => setPage(page + 1)} className={btn2}>Next</button>
      </div>
    </div>
  );
}
