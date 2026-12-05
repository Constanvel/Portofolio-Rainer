import type { ReactNode } from 'react';

export type ContactIconId = 'gmail' | 'email' | 'github' | 'instagram' | 'whatsapp' | 'tiktok';

const CONTACT_ICONS: Record<ContactIconId, ReactNode> = {
  gmail: (
    <svg className="contact__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
      <path d="M2.5 7 12 13.5 21.5 7" />
      <path d="M7 19.5V10.2M17 19.5V10.2" />
    </svg>
  ),
  email: (
    <svg className="contact__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2.5" />
      <path d="m2.5 6.5 9.5 6.5 9.5-6.5" />
    </svg>
  ),
  github: (
    <svg className="contact__icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 1.5a10.5 10.5 0 0 0-3.32 20.46c.53.1.72-.23.72-.5v-1.93c-2.92.63-3.53-1.24-3.53-1.24-.48-1.21-1.17-1.53-1.17-1.53-.95-.65.07-.64.07-.64 1.06.07 1.61 1.08 1.61 1.08.94 1.61 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.26-4.78-1.17-4.78-5.18 0-1.14.41-2.08 1.08-2.81-.11-.26-.47-1.33.1-2.77 0 0 .88-.28 2.89 1.07a10.05 10.05 0 0 1 5.26 0c2.01-1.35 2.89-1.07 2.89-1.07.57 1.44.21 2.51.1 2.77.67.73 1.08 1.67 1.08 2.81 0 4.02-2.45 4.92-4.79 5.17.38.33.72.97.72 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 12 1.5Z" />
    </svg>
  ),
  instagram: (
    <svg className="contact__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  whatsapp: (
    <svg className="contact__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.5 11.7a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.7Z" />
      <path d="M9.4 8.8c.2-.4.4-.4.6-.4h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.4.5c-.1.1-.2.3-.1.5.3.6.8 1.2 1.4 1.7.6.5 1.2.8 1.8 1 .2.1.4 0 .5-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.2.1.4.3.4.5 0 .6-.4 1.3-1 1.6-.6.3-1.4.4-2.3.1-1.3-.4-2.7-1.2-3.9-2.4-1.2-1.2-2-2.5-2.3-3.8-.2-.8 0-1.6.4-2.1Z" fill="currentColor" stroke="none" />
    </svg>
  ),
  tiktok: (
    <svg className="contact__icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.6 5.8A4.8 4.8 0 0 1 15.2 2.5h-3.1v13a2.6 2.6 0 1 1-2.6-2.6c.3 0 .6 0 .8.1V9.8a5.8 5.8 0 0 0-.8-.1 5.7 5.7 0 1 0 5.7 5.7V8.8a7.9 7.9 0 0 0 4.6 1.5V7.2a4.8 4.8 0 0 1-3.2-1.4Z" />
    </svg>
  ),
};

export function resolveContactIconId(label: string, value = '', href = ''): ContactIconId | null {
  const key = label.trim().toLowerCase();
  if (key === 'email') {
    const addr = `${value} ${href}`.toLowerCase();
    return addr.includes('@gmail.com') ? 'gmail' : 'email';
  }
  if (key === 'gmail' || key === 'github' || key === 'instagram' || key === 'whatsapp' || key === 'tiktok') {
    return key;
  }
  return null;
}

/** Ikon monokrom 16 px untuk kolom label pada tabel kontak. */
export default function ContactIcon({ label, value, href }: { label: string; value?: string; href?: string }) {
  const id = resolveContactIconId(label, value, href);
  return id ? CONTACT_ICONS[id] : null;
}
