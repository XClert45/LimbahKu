import React from 'react';
import { Moon, Sun } from 'lucide-react';

export function BrandMark({ size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Crisp white badge so the forest-green L and lime leaf pop identically in Light & Dark themes */}
      <rect x="0.75" y="0.75" width="42.5" height="42.5" rx="11" fill="#FFFFFF" stroke="#DCE5DE" strokeWidth="1.5" />
      {/* Two small sprout leaves above the L stem */}
      <path d="M16.2 12.2C13.6 11.4 11.7 9.4 11.3 6.8C13.9 7.1 16.0 9.1 16.2 12.2Z" fill="#B5D36A" />
      <path d="M17.5 12.6C17.8 10.1 19.6 8.5 21.8 8.3C21.5 10.6 19.8 12.3 17.5 12.6Z" fill="#9BC14D" />
      {/* Dark forest-green curved L stem */}
      <path
        d="M11.2 13.8C14.8 14.0 17.4 16.1 17.4 19.4V25.5C17.4 28.4 19.6 30.4 22.8 30.4H32.2C30.3 33.9 26.4 36.2 21.8 36.2C15.5 36.2 11.2 31.8 11.2 25.4V13.8Z"
        fill="#1B3B2B"
      />
      {/* Lime-olive main leaf nestled inside the L curve */}
      <path
        d="M21.0 29.0C18.6 25.0 19.8 18.8 25.6 14.2C26.5 13.5 27.6 13.1 28.1 13.3C31.9 18.4 33.4 24.4 30.6 28.6C28.4 31.2 23.6 30.7 21.0 29.0Z"
        fill="#A3C653"
      />
      {/* Subtle leaf vein */}
      <path
        d="M22.2 28.8C23.9 25.6 25.8 22.1 27.9 18.8"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandWordmark({ className = '' }) {
  return (
    <span className={`font-display font-bold tracking-tight ${className}`}>
      <span>Limbah</span>
      <span className="text-[#9BC14D]">Ku</span>
    </span>
  );
}

export function ThemeToggle({ theme, onToggle, compact = false }) {
  const isDark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Ganti ke mode terang Nordic' : 'Ganti ke mode gelap Obsidian'}
      title={isDark ? 'Mode Terang (Nordic)' : 'Mode Gelap (Obsidian)'}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] ${
        compact ? 'min-w-[44px] px-2.5' : 'px-3.5'
      } rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)] transition-colors cursor-pointer`}
    >
      {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-[var(--ink)]" />}
      {!compact && <span>{isDark ? 'Nordic Light' : 'Obsidian Dark'}</span>}
    </button>
  );
}

export function Badge({ children, tone = 'emerald', className = '' }) {
  const styles = {
    emerald: 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] border-[var(--line)]',
    green: 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] border-[var(--line)]',
    amber: 'bg-[var(--warn-bg)] text-[var(--warn-ink)] border-[var(--warn-border)]',
    blue: 'bg-[var(--info-bg)] text-[var(--info-ink)] border-[var(--info-border)]',
    red: 'bg-[var(--danger-bg)] text-[var(--danger-ink)] border-[var(--danger-border)]',
    slate: 'bg-[var(--surface-alt)] text-[var(--ink)] border-[var(--line)]',
    gold: 'bg-[var(--pro-bg)] text-[var(--pro-ink)] border-[var(--pro-border)]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
        styles[tone] || styles.emerald
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function Card({ children, className = '', onClick }) {
  const clickable = onClick ? 'cursor-pointer card-lift' : '';
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 ${clickable} ${className}`}
    >
      {children}
    </div>
  );
}

export function CommandSurface({ children, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-[var(--line)] bg-[var(--cmd-bg)] text-[var(--cmd-ink)] p-5 sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function Button({ children, variant = 'primary', className = '', type = 'button', onClick, disabled }) {
  const styles = {
    primary:
      'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] border border-transparent',
    secondary:
      'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)] border border-[var(--line)] hover:border-[var(--accent)]',
    outline:
      'bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] hover:bg-[var(--surface-alt)] hover:border-[var(--ink)]',
    gold:
      'bg-[var(--pro-bg)] text-[var(--pro-ink)] border border-[var(--pro-border)] hover:brightness-95',
    danger:
      'bg-[var(--danger-bg)] text-[var(--danger-ink)] border border-[var(--danger-border)] hover:brightness-95',
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors duration-150 active:translate-y-px cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        styles[variant] || styles.primary
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function KVRow({ label, value, valueClass = 'text-[var(--ink)] font-semibold', mono = false }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-sm border-b border-[var(--line)] last:border-b-0">
      <span className="text-[var(--muted)]">{label}</span>
      <span className={`text-right ${mono ? 'font-mono' : ''} ${valueClass}`}>{value}</span>
    </div>
  );
}

export const inputClass =
  'w-full min-h-[44px] rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2';

export function RouteMapIllustration({
  fromLabel = 'Restoran Jaya Abadi',
  toLabel = 'Peternak Maggot Jaya',
  eta = '8 menit · 2,4 km',
}) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface-alt)]">
      <svg viewBox="0 0 600 220" className="w-full h-44 sm:h-52 object-cover" fill="none" role="img" aria-label={`Peta rute dari ${fromLabel} ke ${toLabel}`}>
        <rect width="600" height="220" fill="var(--surface-alt)" />
        <path
          d="M0 55 H600 M0 155 H600 M120 0 V220 M310 0 V220 M480 0 V220"
          stroke="var(--bg)"
          strokeWidth="12"
        />
        <path d="M0 110 H600 M215 0 V220" stroke="var(--surface)" strokeWidth="5" />
        <path
          d="M85 168 Q195 145 270 102 T505 56"
          stroke="var(--accent)"
          strokeWidth="5"
          strokeDasharray="10 7"
          strokeLinecap="round"
        />
        <circle cx="85" cy="168" r="11" fill="var(--ink)" stroke="var(--surface)" strokeWidth="4" />
        <circle cx="505" cy="56" r="12" fill="var(--accent)" stroke="var(--surface)" strokeWidth="4" />
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] bg-[var(--surface)] px-4 py-2.5">
        <div className="text-xs">
          <span className="font-semibold text-[var(--ink)]">{fromLabel}</span>
          <span className="mx-1.5 text-[var(--muted)]">→</span>
          <span className="font-semibold text-[var(--accent)]">{toLabel}</span>
        </div>
        <span className="font-mono text-xs font-semibold text-[var(--muted)]">{eta}</span>
      </div>
    </div>
  );
}
