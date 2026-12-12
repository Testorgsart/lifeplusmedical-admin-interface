import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api } from '../api/client';
import type { paths } from '../api/schema';
import { useAuth } from '../auth';
import { BRANCHES } from '../config';
import { Badge, btn, btn2, card, cap, Err, errText, inp, type Ok } from '../lib/ui';

type User = Ok<paths['/api/admin/users']['get']>['items'][number];
type Role = Ok<paths['/api/admin/roles']['get']>['items'][number];
type Branch = (typeof BRANCHES)[number];

function UserForm({ user, roles, rolesError, onDone }: { user?: User; roles: Role[]; rolesError: string; onDone: (changed: boolean) => void }) {
  const { user: me } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [branch, setBranch] = useState<Branch | ''>(user?.branch ?? '');
  const [roleIds, setRoleIds] = useState<string[]>(user?.roles.map((r) => r.id) ?? []);
  const [active, setActive] = useState(user?.active ?? true);
  const [newPw, setNewPw] = useState('');
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const b = branch || null;
    const { error } = user
      ? await api.PATCH('/api/admin/users/{id}', { params: { path: { id: user.id } }, body: { name, branch: b, active, roleIds } })
      : await api.POST('/api/admin/users', { body: { name, username, password, branch: b, roleIds } });
    setBusy(false);
    if (error) setError(errText(error));
    else onDone(true);
  }

  async function reset() {
    if (!user) return;
    setBusy(true);
    setError('');
    setNote('');
    const { error } = await api.POST('/api/admin/users/{id}/reset-password', { params: { path: { id: user.id } }, body: { password: newPw } });
    setBusy(false);
    if (error) return setError(errText(error));
    setNewPw('');
    setNote('Password changed. Tell the user their new password.');
  }

  return (
    <div className={`${card} space-y-4`}>
      <form onSubmit={save} className="space-y-3">
        <h2 className="font-semibold">{user ? `Edit ${user.username}` : 'New user'}</h2>
        <label className="block text-sm">Name
          <input value={name} onChange={(e) => setName(e.target.value)} required className={inp} />
        </label>
        {!user && (
          <>
            <label className="block text-sm">Username (at least 3 letters)
              <input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} autoCapitalize="none" className={inp} />
            </label>
            <label className="block text-sm">Password (at least 8 characters)
              <input value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} type="text" autoComplete="off" className={inp} />
            </label>
          </>
        )}
        <label className="block text-sm">Branch
          <select value={branch} onChange={(e) => setBranch(e.target.value as Branch | '')} className={inp}>
            <option value="">All branches</option>
            {BRANCHES.map((b) => <option key={b} value={b}>{cap(b)}</option>)}
          </select>
        </label>
        <fieldset className="text-sm">
          <legend>Roles</legend>
          {roles.map((r) => (
            <label key={r.id} className="flex items-center gap-2 py-1.5">
              <input type="checkbox" className="size-5" checked={roleIds.includes(r.id)}
                onChange={(e) => setRoleIds(e.target.checked ? [...roleIds, r.id] : roleIds.filter((x) => x !== r.id))} />
              {r.name}
            </label>
          ))}
          {rolesError && <p className="text-red-700">Could not load roles: {rolesError}</p>}
        </fieldset>
        {user && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-5" checked={active} disabled={user.id === me?.id} onChange={(e) => setActive(e.target.checked)} />
            Active (can sign in){user.id === me?.id && ' - you cannot deactivate yourself'}
          </label>
        )}
        <Err>{error}</Err>
        <div className="flex gap-2">
          <button disabled={busy} className={btn}>{user ? 'Save' : 'Create user'}</button>
          <button type="button" onClick={() => onDone(false)} className={btn2}>Cancel</button>
        </div>
      </form>
      {user && (
        <div className="space-y-2 border-t pt-3">
          <label className="block text-sm">Reset password (at least 8 characters)
            <input value={newPw} onChange={(e) => setNewPw(e.target.value)} autoComplete="off" className={inp} />
          </label>
          <button type="button" disabled={busy || newPw.length < 8} onClick={reset} className={btn2}>Reset password</button>
          {note && <p className="text-sm text-green-800">{note}</p>}
        </div>
      )}
    </div>
  );
}

export function Users() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [rolesError, setRolesError] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<User | 'new' | null>(null);

  const load = useCallback(async () => {
    const [{ data: u, error: ue }, { data: r, error: re }] = await Promise.all([api.GET('/api/admin/users'), api.GET('/api/admin/roles')]);
    setError(ue ? errText(ue) : '');
    setRolesError(re ? errText(re) : '');
    setUsers(u?.items ?? []);
    setRoles(r?.items ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function toggle(u: User) {
    const { error } = await api.PATCH('/api/admin/users/{id}', { params: { path: { id: u.id } }, body: { active: !u.active } });
    if (error) setError(errText(error));
    else load();
  }

  if (editing) {
    return <UserForm key={editing === 'new' ? 'new' : editing.id} user={editing === 'new' ? undefined : editing} roles={roles} rolesError={rolesError}
      onDone={(changed) => { setEditing(null); if (changed) load(); }} />;
  }
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Users</h1>
        <button onClick={() => setEditing('new')} className={btn}>Add user</button>
      </div>
      <Err>{error}</Err>
      {users.map((u) => (
        <div key={u.id} className={`${card} flex flex-wrap items-center gap-x-4 gap-y-2`}>
          <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
            <p className="font-medium">{u.name} <span className="font-normal text-slate-500">({u.username})</span></p>
            <p className="text-sm text-slate-600">{u.branch ? cap(u.branch) : 'All branches'} · {u.roles.map((r) => r.name).join(', ') || 'No roles'}</p>
          </div>
          {u.active ? <Badge cls="bg-green-100 text-green-800">Active</Badge> : <Badge cls="bg-slate-200 text-slate-700">Inactive</Badge>}
          <button onClick={() => setEditing(u)} className={btn2}>Edit</button>
          <button onClick={() => toggle(u)} disabled={u.id === me?.id} className={btn2}>{u.active ? 'Deactivate' : 'Reactivate'}</button>
        </div>
      ))}
      {users.length === 0 && !error && <p className="text-slate-600">No users yet.</p>}
    </div>
  );
}
