import type { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string };
export function IconButton({ icon: Icon, label, className = '', ...rest }: Props) {
  return (
    <button aria-label={label} title={label} className={`retro grid size-14 shrink-0 place-items-center rounded-full bg-ink text-cream disabled:opacity-40 ${className}`} {...rest}>
      <Icon size={26} aria-hidden />
    </button>
  );
}
