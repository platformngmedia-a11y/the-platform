interface Props {
  eyebrow?: string
  title: string
  description?: string
  countLabel?: string
  activeSlug?: string
  extraSections?: Array<{ label: string; href: string; slug: string }>
}

export function SectionMasthead({
  eyebrow = 'Section',
  title,
  description,
  countLabel,
}: Props) {
  return (
    <header className="relative overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-navy/[0.06] via-paper to-gold/[0.10] dark:from-navy/40 dark:via-neutral-900 dark:to-gold/10 p-6 sm:p-8 mb-10">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-navy via-gold to-navy" />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-navy/10 dark:bg-gold/15 text-navy dark:text-gold text-xs font-extrabold uppercase tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-gold" />
            {eyebrow}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-[2.6rem] font-black text-ink tracking-tight leading-tight">
            {title}
          </h1>
          {description && (
            <p className="text-muted max-w-2xl leading-relaxed text-sm sm:text-base">
              {description}
            </p>
          )}
        </div>

        {countLabel && (
          <div className="inline-flex items-center gap-2 text-xs font-bold text-ink bg-white/80 dark:bg-neutral-950/80 px-3.5 py-1.5 rounded-full border border-line shadow-xs shrink-0 self-start md:self-auto">
            <span className="w-2 h-2 bg-gold rounded-full" />
            <span>{countLabel}</span>
          </div>
        )}
      </div>
    </header>
  )
}
