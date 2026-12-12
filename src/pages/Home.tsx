import { Link } from 'react-router';
import { useAuth } from '../auth';
import { NAV } from '../config';
import { card } from '../lib/ui';

export function Home() {
  const { user } = useAuth();
  const items = NAV.filter((n) => n.perm && user?.permissions.includes(n.perm));
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Hello, {user?.name}</h1>
      {items.length === 0 && <p>There is nothing here for your account yet. Ask an admin.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((n) => (
          <Link key={n.to} to={n.to} className={`${card} block hover:border-blue-600`}>
            <h2 className="font-medium text-blue-700">{n.label}</h2>
            <p className="text-sm text-slate-600">{n.blurb}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
