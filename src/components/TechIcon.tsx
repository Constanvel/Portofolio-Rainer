import type { ReactNode } from 'react';

export type TechIconId =
  | 'react'
  | 'nextjs'
  | 'vite'
  | 'react-router'
  | 'tailwind'
  | 'typescript'
  | 'javascript'
  | 'html'
  | 'css'
  | 'sql'
  | 'supabase'
  | 'postgresql'
  | 'llm-apis'
  | 'figma'
  | 'git'
  | 'eslint'
  | 'nodejs';

const TECH_ICONS: Record<TechIconId, ReactNode> = {
  react: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
    </svg>
  ),
  nextjs: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M9 15.5v-7l6.8 8.5" />
      <path d="M15 8.5v4.2" />
    </svg>
  ),
  vite: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13.5 2.5 5 13h6l-1.5 8.5L19 10.5h-6l.5-8Z" />
    </svg>
  ),
  'react-router': (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6" cy="17" r="2" />
      <circle cx="12" cy="7" r="2" />
      <circle cx="18" cy="17" r="2" />
      <path d="M7.5 15.2 10.7 8.8M13.3 8.8l3.2 6.4" />
    </svg>
  ),
  tailwind: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.39 10.85 14.53 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.47 6 12 6Zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.39 16.85 9.53 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.47 12 7 12Z" />
    </svg>
  ),
  typescript: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M7.5 11.5h4.5M9.75 11.5v6" />
      <path d="M17.2 12.2c-.5-.5-1.2-.7-1.9-.7-1 0-1.7.5-1.7 1.3 0 .8.6 1.1 1.7 1.4 1.1.3 1.9.7 1.9 1.7 0 1-.8 1.6-2 1.6-.9 0-1.7-.3-2.2-.9" />
    </svg>
  ),
  javascript: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M11 11.5v4.3c0 1.1-.6 1.7-1.6 1.7-.6 0-1.1-.2-1.4-.6" />
      <path d="M17.2 12.2c-.5-.5-1.2-.7-1.9-.7-1 0-1.7.5-1.7 1.3 0 .8.6 1.1 1.7 1.4 1.1.3 1.9.7 1.9 1.7 0 1-.8 1.6-2 1.6-.9 0-1.7-.3-2.2-.9" />
    </svg>
  ),
  html: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Z" />
      <path d="M15.5 8H8.8l.3 3.5h6.1l-.5 4.2-2.7.9-2.7-.9-.2-1.7" />
    </svg>
  ),
  css: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Z" />
      <path d="M8.5 8h7l-.4 3.5H9.5m5.4 0-.4 4.2-2.5.9-2.5-.9-.2-1.5" />
    </svg>
  ),
  sql: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="6" rx="7.5" ry="3" />
      <path d="M4.5 6v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6" />
      <path d="M4.5 12v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-6" />
    </svg>
  ),
  supabase: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.3 21.4c-.5.6-1.6.3-1.6-.6v-7.3H5.2c-1.1 0-1.7-1.3-1-2.1L12.7 2.6c.5-.6 1.6-.3 1.6.6v7.3h6.5c1.1 0 1.7 1.3 1 2.1l-8.5 8.8Z" />
    </svg>
  ),
  postgresql: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 14c-1.8 0-3-1.4-3-3.8C4 6.7 6.8 4 10.5 4c1.3 0 2.2.4 2.8.9.7-.5 1.7-.9 3-.9 2.6 0 4.2 2 4.2 5 0 3.3-1.8 6-3.7 7.5-.7.5-1.1 1.4-1.1 2.5 0 1.1-.6 2-1.5 2s-1.4-.7-1.4-1.8v-3.7" />
      <path d="M10.5 14v4.5c0 1.1-.7 1.8-1.6 1.8" />
      <circle cx="9.2" cy="9" r="0.8" fill="currentColor" stroke="none" />
      <circle cx="15.3" cy="9" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  ),
  'llm-apis': (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" />
      <path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5" />
    </svg>
  ),
  figma: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 3h3v6H9a3 3 0 0 1 0-6Z" />
      <path d="M12 3h3a3 3 0 0 1 0 6h-3V3Z" />
      <path d="M12 12a3 3 0 1 1 6 0 3 3 0 0 1-6 0Z" />
      <path d="M9 9h3v6H9a3 3 0 0 1 0-6Z" />
      <path d="M9 15h3v3a3 3 0 1 1-3-3Z" />
    </svg>
  ),
  git: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="4.5" width="15" height="15" rx="2.5" transform="rotate(45 12 12)" />
      <circle cx="12" cy="8.5" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="15.2" cy="11.5" r="1.4" fill="currentColor" stroke="none" />
      <path d="M12 9.9v4.2M12 9.9l2.4 1.2" />
    </svg>
  ),
  eslint: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z" />
      <path d="M12 7.5 16 9.8v4.4L12 16.5l-4-2.3V9.8L12 7.5Z" />
    </svg>
  ),
  nodejs: (
    <svg className="skills__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z" />
      <path d="M10.5 9.5v4.2c0 .8-.5 1.3-1.2 1.3-.4 0-.8-.2-1-.4" />
      <path d="M15.5 10.2c-.4-.4-.9-.6-1.5-.6-.8 0-1.3.4-1.3 1s.5.9 1.4 1.1c.9.2 1.5.5 1.5 1.3 0 .8-.6 1.3-1.6 1.3-.7 0-1.3-.2-1.7-.7" />
    </svg>
  ),
};

/** Ikon monokrom 16 px untuk teknologi pada daftar Keahlian, dipetakan berdasarkan ID. */
export default function TechIcon({ id }: { id: TechIconId }) {
  return TECH_ICONS[id] ?? null;
}
