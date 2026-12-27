import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

type Props = ComponentProps<'button'> & { variant?: 'default' | 'ghost' | 'outline' };
export function Button({ className, variant = 'default', type = 'button', ...props }: Props) {
  return <button type={type} data-slot="button" className={cn(
    'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-40',
    variant === 'default' && 'bg-[var(--accent)] text-[var(--accent-text)] hover:brightness-110',
    variant === 'ghost' && 'text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--fg)]',
    variant === 'outline' && 'border border-[var(--line)] hover:bg-[var(--hover)]', className,
  )} {...props} />;
}
