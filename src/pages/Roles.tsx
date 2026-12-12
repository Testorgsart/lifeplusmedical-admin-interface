import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../api/client';
import type { paths } from '../api/schema';
import { btn, btn2, card, cap, Err, errText, inp, type Ok } from '../lib/ui';

type Role = Ok<paths['/api/admin/roles']['get']>['items'][number];
type Group = Ok<paths['/api/admin/permissions']['get']>['groups'][number];
type Perm = NonNullable<NonNullable<paths['/api/admin/roles']['post']['requestBody']>['content']['application/json']['permissions']>[number];

// Plain-English reading of a permission such as "leads:read"
const words = (p: string) => cap(p.replace(':', ' - '));

function RoleForm({ role, groups, onDone }: { role?: Role; groups: Group[]; onDone: (changed: boolean) => void }) {
  const [name, setName] = useState(role?.name ?? '');
  const [perms, setPerms] = useState<string[]>(role?.permissions ?? []);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const opens = groups.filter((g) => g.permissions.some((p) => perms.includes(p))).map((g) => cap(g.interface));

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body = { name, permissions: perms as Perm[] };
    const { error } = role
      ? await api.PATCH('/api/admin/roles/{id}', { params: { path: { id: role.id } }, body })
      : await api.POST('/api/admin/roles', { body });
    setBusy(false);
    if (error) setError(errText(error));
    else onDone(true);
  }

  return (
    <form onSubmit={save} className={`${card} space-y-3`}>
      <h2 className="font-semibold">{role ? `Edit role: ${role.name}` : 'New role'}</h2>
      {role && <p className="text-sm text-slate-600">{role.userCount} user(s) have this role. Changes apply to them at once.</p>}
      <label className="block text-sm">Role name
        <input value={name} onChange={(e) => setName(e.target.value)} required className={inp} />
      </label>
      {groups.map((g) => (
        <fieldset key={g.interface} className="text-sm">
          <legend className="font-medium">{cap(g.interface)}</legend>
          {g.permissions.map((p) => (
            <label key={p} className="flex items-center gap-2 py-1.5">
              <input type="checkbox" className="size-5" checked={perms.includes(p)}
                onChange={(e) => setPerms(e.target.checked ? [...perms, p] : perms.filter((x) => x !== p))} />
              {words(p)} <span className="text-slate-400">({p})</span>
            </label>
          ))}
        </fieldset>
      ))}
      <p className="text-sm text-slate-600">This role can open: {opens.join(', ') || 'nothing yet'}</p>
      <Err>{error}</Err>
      <div className="flex gap-2">
        <button disabled={busy} className={btn}>Save</button>
        <button type="button" onClick={() => onDone(false)} className={btn2}>Cancel</button>
      </div>
    </form>
  );
}

export function Roles() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<Role | 'new' | null>(null);

  const load = useCallback(async () => {
    const [{ data: r, error: re }, { data: p, error: pe }] = await Promise.all([api.GET('/api/admin/roles'), api.GET('/api/admin/permissions')]);
    setError(re ? errText(re) : pe ? errText(pe) : '');
    setRoles(r?.items ?? []);
    setGroups(p?.groups ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);

  if (editing) {
    return <RoleForm key={editing === 'new' ? 'new' : editing.id} role={editing === 'new' ? undefined : editing} groups={groups}
      onDone={(changed) => { setEditing(null); if (changed) load(); }} />;
  }
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Roles</h1>
        <button onClick={() => setEditing('new')} className={btn}>Add role</button>
      </div>
      <Err>{error}</Err>
      {roles.map((r) => (
        <div key={r.id} className={`${card} flex items-center gap-3`}>
          <div className="flex-1">
            <p className="font-medium">{r.name}</p>
            <p className="text-sm text-slate-600">{r.userCount} user(s) · {r.permissions.length} permissions</p>
          </div>
          <button onClick={() => setEditing(r)} className={btn2}>Edit</button>
        </div>
      ))}
    </div>
  );
}
