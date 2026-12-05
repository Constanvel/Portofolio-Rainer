/** Ikon monokrom 16 px untuk kolom label pada tabel kontak. */
export default function ContactIcon({ label }: { label: string }) {
  const key = label.trim().toLowerCase();

  if (key === 'email') {
    return (
      <svg className="contact__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="4" width="20" height="16" rx="2.5" />
        <path d="m2.5 6.5 9.5 6.5 9.5-6.5" />
      </svg>
    );
  }

  if (key === 'github') {
    return (
      <svg className="contact__icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 1.5a10.5 10.5 0 0 0-3.32 20.46c.53.1.72-.23.72-.5v-1.93c-2.92.63-3.53-1.24-3.53-1.24-.48-1.21-1.17-1.53-1.17-1.53-.95-.65.07-.64.07-.64 1.06.07 1.61 1.08 1.61 1.08.94 1.61 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.26-4.78-1.17-4.78-5.18 0-1.14.41-2.08 1.08-2.81-.11-.26-.47-1.33.1-2.77 0 0 .88-.28 2.89 1.07a10.05 10.05 0 0 1 5.26 0c2.01-1.35 2.89-1.07 2.89-1.07.57 1.44.21 2.51.1 2.77.67.73 1.08 1.67 1.08 2.81 0 4.02-2.45 4.92-4.79 5.17.38.33.72.97.72 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 12 1.5Z" />
      </svg>
    );
  }

  if (key === 'instagram') {
    return (
      <svg className="contact__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return null;
}
