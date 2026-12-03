interface Props {
  eyebrow?: string
  title: string
  description?: string
  countLabel?: string
  activeSlug?: string
  extraSections?: Array<{ label: string; href: string; slug: string }>
}

export function SectionMasthead({
  title,
  description,
  countLabel,
}: Props) {
  return (
    <header className="border-b border-line pb-3 mb-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 min-w-0">
          <h1 className="font-serif text-2xl sm:text-3xl font-black text-ink tracking-tight leading-none">
            {title}
          </h1>
          {description && (
            <p className="text-xs sm:text-sm text-muted truncate max-w-2xl">
              {description}
            </p>
          )}
        </div>

        {countLabel && (
          <span className="text-xs font-semibold text-muted shrink-0">
            {countLabel}
          </span>
        )}
      </div>
    </header>
  )
}
