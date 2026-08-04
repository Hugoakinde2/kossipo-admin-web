import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger" | "ghost" }) {
  const variants: Record<string, string> = {
    primary: "bg-kossipo-gold text-slate-900 hover:brightness-110",
    secondary: "bg-kossipo-surfaceAlt text-slate-100 hover:bg-kossipo-border",
    danger: "bg-kossipo-red text-white hover:brightness-110",
    ghost: "bg-transparent text-slate-300 hover:bg-kossipo-surfaceAlt",
  };
  return (
    <button
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-kossipo-border bg-kossipo-surface p-4 ${className}`}>{children}</div>;
}

export function Badge({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "success" | "warning" | "danger" | "vip" }) {
  const tones: Record<string, string> = {
    default: "bg-kossipo-surfaceAlt text-slate-300",
    success: "bg-kossipo-jade/15 text-kossipo-jade",
    warning: "bg-amber-500/15 text-amber-400",
    danger: "bg-kossipo-red/15 text-kossipo-red",
    vip: "bg-kossipo-vip/15 text-kossipo-vip",
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <div
      className={`h-5 w-5 animate-spin rounded-full border-2 border-slate-500 border-t-kossipo-gold ${className}`}
      role="status"
      aria-label="Chargement"
    />
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 py-16 text-center text-slate-400">
      <p className="font-display font-bold text-slate-300">{title}</p>
      {description && <p className="text-sm">{description}</p>}
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg rounded-2xl border border-kossipo-border bg-kossipo-surface p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200" aria-label="Fermer">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
