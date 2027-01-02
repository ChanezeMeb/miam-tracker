import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router';

type PageHeaderProps = { title: string; backTo: string };

// Titre d'une page secondaire, avec un lien de retour
export function PageHeader({ title, backTo }: PageHeaderProps) {
  return (
    <header className="flex items-center gap-2 pt-2">
      <Link
        to={backTo}
        aria-label="Retour"
        className="-ml-2.5 flex size-11 shrink-0 items-center justify-center text-foreground"
      >
        <ChevronLeft className="size-6" aria-hidden />
      </Link>
      <h1 className="min-w-0 text-[22px] font-semibold tracking-tight break-words">{title}</h1>
    </header>
  );
}
