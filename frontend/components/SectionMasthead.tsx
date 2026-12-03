import Link from 'next/link'

interface Props {
  eyebrow?: string
  title: string
  description?: string
  countLabel?: string
  // Kept optional for backward compatibility with existing callers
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
    <header className="border-b-4 border-navy pb-5 mb-8">
      <nav className="flex items-center gap-2 text-xs text-muted mb-3">
        <Link href="/" className="hover:text-navy transition-colors">
          Home
        </Link>
        <span>/</span>
        <span className="text-ink font-semibold">{title}</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-gold mb-1">
            {eyebrow}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-black text-ink tracking-tight">
            {title}
          </h1>
          {description && (
            <p className="text-muted mt-2 max-w-2xl leading-relaxed text-sm sm:text-base">
              {description}
            </p>
          )}
        </div>

        {countLabel && (
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-muted bg-paper px-3 py-1.5 rounded-full border border-line shrink-0 self-start md:self-auto">
            <span className="w-1.5 h-1.5 bg-navy rounded-full" />
            <span>{countLabel}</span>
          </div>
        )}
      </div>
    </header>
  )
}
