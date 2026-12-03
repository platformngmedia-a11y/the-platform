import Link from 'next/link'

interface SiblingLink {
  label: string
  href: string
  slug: string
}

const DEFAULT_SECTIONS: SiblingLink[] = [
  { label: 'Nigeria', href: '/category/nigeria', slug: 'nigeria' },
  { label: 'Politics', href: '/category/politics', slug: 'politics' },
  { label: 'Economy', href: '/category/economy', slug: 'economy' },
  { label: 'World', href: '/category/world', slug: 'world' },
  { label: 'News Analysis', href: '/analysis', slug: 'analysis' },
  { label: 'Opinion', href: '/opinion', slug: 'opinion' },
  { label: 'Fact Check', href: '/fact-check', slug: 'fact-check' },
  { label: 'Technology', href: '/category/technology', slug: 'technology' },
  { label: 'Sport', href: '/category/sport', slug: 'sport' },
]

interface Props {
  eyebrow?: string
  title: string
  description?: string
  activeSlug: string
  countLabel?: string
  extraSections?: SiblingLink[]
}

export function SectionMasthead({
  eyebrow = 'Section',
  title,
  description,
  activeSlug,
  countLabel,
  extraSections = [],
}: Props) {
  const seen = new Set<string>()
  const sections = [...DEFAULT_SECTIONS, ...extraSections].filter((s) => {
    if (seen.has(s.slug)) return false
    seen.add(s.slug)
    return true
  })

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

      {/* Sibling Section Quick Switcher */}
      <div className="mt-5 pt-4 border-t border-line flex items-center gap-2 overflow-x-auto scrollbar-hide">
        <span className="text-xs font-bold text-muted shrink-0 mr-1">Explore:</span>
        {sections.map((sec) => {
          const isActive = sec.slug === activeSlug
          return (
            <Link
              key={sec.slug}
              href={sec.href}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                isActive
                  ? 'bg-navy text-white border-navy'
                  : 'bg-paper text-ink border-line hover:border-navy'
              }`}
            >
              {sec.label}
            </Link>
          )
        })}
      </div>
    </header>
  )
}
