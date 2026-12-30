import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  align?: 'left' | 'center';
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTo,
  align = 'left',
}: SectionHeadingProps) {
  if (align === 'center') {
    return (
      <div className="mx-auto mb-10 max-w-2xl text-center md:mb-12">
        {eyebrow && (
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6C67]">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl font-semibold tracking-tight text-[#171717] sm:text-3xl md:text-[2.15rem]">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-sm leading-relaxed text-[#6E6C67] sm:text-[15px]">
            {description}
          </p>
        )}
        {actionLabel && actionTo && (
          <Link
            to={actionTo}
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] transition-opacity hover:opacity-70"
          >
            {actionLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between md:mb-10">
      <div className="max-w-xl">
        {eyebrow && (
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6C67]">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl font-semibold tracking-tight text-[#171717] sm:text-3xl md:text-[2.15rem]">
          {title}
        </h2>
        {description && (
          <p className="mt-2.5 text-sm leading-relaxed text-[#6E6C67]">
            {description}
          </p>
        )}
      </div>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="group inline-flex shrink-0 items-center gap-2 border-b border-[#171717] pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] transition-colors hover:border-[#6E6C67] hover:text-[#6E6C67]"
        >
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
