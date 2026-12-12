import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import type { paths } from '../api/schema';
import { Badge, btn, btn2, card, cap, Err, errText, inp, type Ok } from '../lib/ui';

type Rule = Ok<paths['/api/admin/reminder-rules']['get']>['items'][number];

const JOURNEYS = ['lead', 'rental', 'sale', 'sleep_study'];
const ANCHORS: Record<string, string> = {
  nextFollowUpOn: 'the next follow-up date', startDate: 'the start date', endDate: 'the end date', soldOn: 'the sale date', doneOn: 'the study date',
};
const anchorText = (a: string) => ANCHORS[a] ?? cap(a);

const unit = (n: number[], u: string) => `${n.join(', ')} ${u}${n.length === 1 && n[0] === 1 ? '' : 's'}`;

function describe(r: Rule) {
  const { days = [], months = [], every, from, until } = r.schedule;
  const a = anchorText(r.anchor);
  const parts: string[] = [];
  if (days.includes(0)) parts.push(`On ${a}`);
  const before = days.filter((d) => d < 0).map((d) => -d);
  const after = days.filter((d) => d > 0);
  if (before.length) parts.push(`${unit(before, 'day')} before ${a}`);
  if (after.length) parts.push(`${unit(after, 'day')} after ${a}`);
  if (months.length) parts.push(`${unit(months, 'month')} after ${a}`);
  if (every) parts.push(`then every ${every} days${from ? ` from day ${from}` : ''}${until ? ` until ${anchorText(until)}` : ''}`);
  return parts.join(', ') || 'No schedule';
}

const parseNums = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean).map(Number);

function RuleCard({ r, onChanged }: { r: Rule; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState((r.schedule.days ?? []).join(','));
  const [months, setMonths] = useState((r.schedule.months ?? []).join(','));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { every, from, until } = r.schedule;

  async function patch(body: { active?: boolean; schedule?: Rule['schedule'] }) {
    setBusy(true);
    setError('');
    const { error } = await api.PATCH('/api/admin/reminder-rules/{id}', { params: { path: { id: r.id } }, body });
    setBusy(false);
    if (error) return setError(errText(error));
    setOpen(false);
    onChanged();
  }

  function saveSchedule() {
    const schedule = { ...r.schedule };
    if (r.schedule.days) schedule.days = parseNums(days);
    if (r.schedule.months) schedule.months = parseNums(months);
    if ([...(schedule.days ?? []), ...(schedule.months ?? [])].some((n) => !Number.isInteger(n))) {
      return setError('Use whole numbers separated by commas, for example -6,-5,-4.');
    }
    patch({ schedule });
  }

  return (
    <div className={`${card} space-y-2`}>
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <p className="font-medium">{r.title}</p>
          <p className="text-sm text-slate-600">For a {cap(r.subjectType).toLowerCase()}, counted from {anchorText(r.anchor)}</p>
          <p className="text-sm">{describe(r)}</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-6" checked={r.active} disabled={busy} onChange={(e) => patch({ active: e.target.checked })} />
          {r.active ? 'On' : 'Off'}
        </label>
      </div>
      {open ? (
        <div className="space-y-2 border-t pt-2">
          {r.schedule.days && (
            <label className="block text-sm">Days (positive = after, negative = before; 0 = on the day)
              <input value={days} onChange={(e) => setDays(e.target.value)} placeholder="-6,-5,-4" className={inp} />
            </label>
          )}
          {r.schedule.months && (
            <label className="block text-sm">Months after
              <input value={months} onChange={(e) => setMonths(e.target.value)} placeholder="6,12,18" className={inp} />
            </label>
          )}
          {(every || from || until) && (
            <p className="text-sm text-slate-500">Fixed (not editable here): every {every ?? '-'} days · from day {from ?? '-'} · until {until ? anchorText(until) : '-'}</p>
          )}
          <Err>{error}</Err>
          <div className="flex gap-2">
            <button disabled={busy} onClick={saveSchedule} className={btn}>Save</button>
            <button onClick={() => setOpen(false)} className={btn2}>Cancel</button>
          </div>
        </div>
      ) : (
        <>
          <Err>{error}</Err>
          <button onClick={() => setOpen(true)} className="text-sm text-blue-700 underline">Change schedule</button>
        </>
      )}
    </div>
  );
}

export function ReminderRules() {
  const [rules, setRules] = useState<Rule[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const { data, error } = await api.GET('/api/admin/reminder-rules');
    setError(error ? errText(error) : '');
    setRules(data?.items ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const journeys = [...JOURNEYS, ...new Set(rules.map((r) => r.journey).filter((j) => !JOURNEYS.includes(j)))];
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Reminder rules</h1>
      <Err>{error}</Err>
      {journeys.map((j) => {
        const rs = rules.filter((r) => r.journey === j);
        return rs.length > 0 && (
          <section key={j} className="space-y-2">
            <h2 className="font-medium">{cap(j)} <Badge cls="bg-slate-200 text-slate-700">{rs.length}</Badge></h2>
            {rs.map((r) => <RuleCard key={r.id + JSON.stringify(r.schedule) + r.active} r={r} onChanged={load} />)}
          </section>
        );
      })}
    </div>
  );
}
