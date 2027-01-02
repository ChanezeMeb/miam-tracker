import type { UserAccount } from '@/lib/apiTypes';
import { cn } from '@/lib/utils';

// Pastille Admin / Actif / Désactivé
export function AccountStatus({ account }: { account: UserAccount }) {
  const [label, className] = account.disabledAt
    ? ['Désactivé', 'bg-muted text-muted-foreground']
    : account.role === 'admin'
      ? ['Admin', 'bg-secondary text-secondary-foreground']
      : ['Actif', 'bg-success text-success-foreground'];
  return (
    <span
      className={cn(
        'shrink-0 rounded-[10px] px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap',
        className,
      )}
    >
      {label}
    </span>
  );
}
