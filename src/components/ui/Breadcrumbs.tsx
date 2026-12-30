import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#6E6C67]">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#A8A59E]" />}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="transition-colors hover:text-[#171717]"
              >
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? 'font-medium text-[#171717]' : ''}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
