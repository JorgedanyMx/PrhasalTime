import type { ButtonHTMLAttributes } from 'react';
import type { Icon as LucideIcon } from './icons';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string };
export function IconButton({ icon: Icon, label, className = '', ...rest }: Props) {
  return (
    <button aria-label={label} title={label} className={`retro grid size-14 shrink-0 place-items-center rounded-full bg-slate-900 text-ink disabled:opacity-40 ${className}`} {...rest}>
      <Icon size={26} aria-hidden />
    </button>
  );
}
