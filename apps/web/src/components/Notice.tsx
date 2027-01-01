import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const variants = {
  success: { icon: CircleCheck, className: 'bg-success text-success-foreground' },
  info: { icon: Info, className: 'bg-info text-info-foreground' },
  warning: { icon: CircleAlert, className: 'bg-warning text-warning-foreground' },
};

type NoticeProps = {
  variant: keyof typeof variants;
  children: ReactNode;
};

// Message de la charte : toujours une icône et un texte (la couleur ne suffit jamais)
export function Notice({ variant, children }: NoticeProps) {
  const { icon: Icon, className } = variants[variant];
  return (
    <div
      role={variant === 'warning' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-2xl px-4 py-3 text-sm leading-relaxed',
        className,
      )}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
