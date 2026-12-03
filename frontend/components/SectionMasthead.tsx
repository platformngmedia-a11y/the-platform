interface Props {
  eyebrow?: string
  title: string
  description?: string
  countLabel?: string
  activeSlug?: string
  extraSections?: Array<{ label: string; href: string; slug: string }>
}

export function SectionMasthead({
  eyebrow,
  title,
  description,
  countLabel,
}: Props) {
  return (
    <header className="relative overflow-hidden rounded-xl border border-line border-l-4 border-l-gold bg-paper/70 dark:bg-neutral-900/80 px-4 py-3 sm:px-5 sm:py-3.5 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">
          <h1 className="font-serif text-xl sm:text-2xl font-black text-ink tracking-tight leading-tight">
            {title}
          </h1>
          {eyebrow && (
            <span className="text-xs font-bold uppercase tracking-wider text-navy dark:text-gold">
              {eyebrow}
            </span>
          )}
        </div>

        {countLabel && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted bg-white/80 dark:bg-neutral-950/80 px-2.5 py-1 rounded-full border border-line shrink-0">
            <span className="w-1.5 h-1.5 bg-gold rounded-full" />
            {countLabel}
          </span>
        )}
      </div>

      {description && (
        <p className="text-muted mt-1 max-w-3xl leading-snug text-xs sm:text-sm line-clamp-2">
          {description}
        </p>
      )}
    </header>
  )
}
