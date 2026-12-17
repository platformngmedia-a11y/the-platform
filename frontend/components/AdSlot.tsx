import Link from 'next/link'

interface AdSlotProps {
  variant?: 'rectangle' | 'leaderboard'
  slotId?: string
  sponsor?: {
    label?: string
    headline: string
    body?: string
    cta?: string
    href: string
    imageUrl?: string
  }
}

/**
 * Reusable commercial slot with clear "Advertisement / Sponsored" disclosure.
 * Displays a direct-sold sponsor creative when provided, or a clean house promo
 * linking to /advertise and /media-kit when no paid campaign is active.
 */
export function AdSlot({ variant = 'rectangle', sponsor }: AdSlotProps) {
  if (sponsor) {
    return (
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted text-center">
          {sponsor.label || 'Sponsored'}
        </p>
        <a
          href={sponsor.href}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="block border border-line bg-paper overflow-hidden hover:border-navy transition-colors"
        >
          {sponsor.imageUrl ? (
            <img
              src={sponsor.imageUrl}
              alt={sponsor.headline}
              className="w-full h-auto block object-cover"
            />
          ) : (
            <div className="p-5 text-center space-y-1.5">
              <p className="text-sm font-bold text-ink">{sponsor.headline}</p>
              {sponsor.body && <p className="text-xs text-muted">{sponsor.body}</p>}
              {sponsor.cta && (
                <span className="inline-block text-xs font-bold text-navy underline mt-1">
                  {sponsor.cta} &rsaquo;
                </span>
              )}
            </div>
          )}
        </a>
      </div>
    )
  }

  if (variant === 'leaderboard') {
    return (
      <div className="my-8 border border-line bg-paper px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-gold">
            Partner With Us
          </span>
          <p className="text-sm font-bold text-ink">
            Feature your brand in The Briefing (7:00 AM daily) or across theplatformng.com
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/media-kit"
            className="px-3.5 py-1.5 rounded border border-line bg-white dark:bg-neutral-950 text-xs font-bold text-ink hover:border-navy transition-colors"
          >
            Media Kit
          </Link>
          <Link
            href="/advertise#inquiry"
            className="px-3.5 py-1.5 rounded bg-navy text-white text-xs font-bold hover:bg-navy-dark transition-colors"
          >
            Book a Slot &rsaquo;
          </Link>
        </div>
      </div>
    )
  }

  /* default rectangle (sidebar) */
  return (
    <div className="border border-line bg-paper p-5 text-center space-y-2">
      <span className="text-xs font-extrabold uppercase tracking-widest text-gold">
        Partner With Us
      </span>
      <p className="text-sm font-bold text-ink">Advertise on The Platform</p>
      <p className="text-xs text-muted leading-relaxed">
        Reach an engaged, mobile-first Nigerian audience alongside trusted journalism and The Briefing.
      </p>
      <div className="pt-2 flex flex-col gap-1.5">
        <Link
          href="/advertise#inquiry"
          className="px-4 py-2 rounded bg-navy text-white text-xs font-bold hover:bg-navy-dark transition-colors"
        >
          Explore Ad Packages &rsaquo;
        </Link>
        <Link
          href="/media-kit"
          className="text-xs font-semibold text-navy hover:underline"
        >
          View Media Kit (PDF)
        </Link>
      </div>
    </div>
  )
}
