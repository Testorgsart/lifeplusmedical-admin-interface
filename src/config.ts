// Per-interface settings. INTERFACE must match a key the API returns in /api/auth/me `interfaces`.
export const APP_TITLE = 'Admin';
export const INTERFACE = 'admin';
export const BRANCHES = ['udupi', 'mangalore', 'shimoga'] as const;

// One entry per screen. `perm`: shown only to users holding it. `blurb` is the Home card text.
export const NAV: { to: string; label: string; perm?: string; blurb?: string }[] = [
  { to: '/', label: 'Home' },
  { to: '/users', label: 'Users', perm: 'admin:users', blurb: 'Add staff, set their branch and roles, reset passwords.' },
  { to: '/roles', label: 'Roles', perm: 'admin:roles', blurb: 'Choose what each role is allowed to do.' },
  { to: '/templates', label: 'Templates', perm: 'admin:templates', blurb: 'Edit the WhatsApp message texts.' },
  { to: '/reminders', label: 'Reminders', perm: 'admin:reminder_rules', blurb: 'Switch reminders on or off and change when they fire.' },
  { to: '/audit', label: 'Audit log', perm: 'admin:audit', blurb: 'See who did what, and when.' },
];
