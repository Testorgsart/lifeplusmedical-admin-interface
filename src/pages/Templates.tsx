import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../api/client';
import type { paths } from '../api/schema';
import { Badge, btn, btn2, card, Err, errText, inp, type Ok } from '../lib/ui';

type Template = Ok<paths['/api/admin/message-templates']['get']>['items'][number];

const VARIABLES = ['name', 'patient_name', 'area', 'start_date', 'end_date', 'monthly_rent', 'deposit', 'sold_on', 'machine_price', 'done_on'];

function TemplateForm({ t, onDone }: { t: Template; onDone: (changed: boolean) => void }) {
  const [title, setTitle] = useState(t.title);
  const [body, setBody] = useState(t.body);
  const [active, setActive] = useState(t.active);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error } = await api.PATCH('/api/admin/message-templates/{id}', { params: { path: { id: t.id } }, body: { title, body, active } });
    setBusy(false);
    if (error) setError(errText(error));
    else onDone(true);
  }

  return (
    <form onSubmit={save} className={`${card} space-y-3`}>
      <h2 className="font-semibold">Edit template</h2>
      <label className="block text-sm">Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} required className={inp} />
      </label>
      <label className="block text-sm">Message
        <textarea value={body} onChange={(e) => setBody(e.target.value)} required rows={6} className={inp} />
      </label>
      <p className="text-sm text-slate-600">
        You can use these in the message (they are filled in when it is sent):{' '}
        {VARIABLES.map((v) => <code key={v} className="mr-1 rounded bg-slate-100 px-1">{`{${v}}`}</code>)}
      </p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="size-5" checked={active} onChange={(e) => setActive(e.target.checked)} /> Active
      </label>
      <Err>{error}</Err>
      <div className="flex gap-2">
        <button disabled={busy} className={btn}>Save</button>
        <button type="button" onClick={() => onDone(false)} className={btn2}>Cancel</button>
      </div>
    </form>
  );
}

export function Templates() {
  const [items, setItems] = useState<Template[]>([]);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Template | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await api.GET('/api/admin/message-templates');
    setError(error ? errText(error) : '');
    setItems(data?.items ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);

  if (editing) return <TemplateForm key={editing.id} t={editing} onDone={(changed) => { setEditing(null); if (changed) load(); }} />;
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">WhatsApp templates</h1>
      <Err>{error}</Err>
      {items.map((t) => (
        <div key={t.id} className={`${card} space-y-2`}>
          <div className="flex items-center gap-2">
            <p className="flex-1 font-medium">{t.title}</p>
            {!t.active && <Badge cls="bg-slate-200 text-slate-700">Off</Badge>}
            <button onClick={() => setEditing(t)} className={btn2}>Edit</button>
          </div>
          <p className="whitespace-pre-wrap text-sm text-slate-600">{t.body}</p>
        </div>
      ))}
    </div>
  );
}
