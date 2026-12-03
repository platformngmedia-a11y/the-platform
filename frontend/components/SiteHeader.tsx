'use client'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Search, Menu, X } from 'lucide-react'
import { SearchModal } from './SearchModal'
import { DarkModeToggle } from './DarkModeToggle'

export function SiteHeader({ categories }: { categories: any[] }) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const baseLinks = [
    { label: 'Home',       href: '/' },
    { label: 'Nigeria',    href: '/category/nigeria' },
    { label: 'Politics',   href: '/category/politics' },
    { label: 'Economy',    href: '/category/economy' },
    { label: 'World',      href: '/category/world' },
    { label: 'Opinion',    href: '/opinion' },
    { label: 'Analysis',   href: '/analysis' },
    { label: 'Fact Check', href: '/fact-check' },
    { label: 'Sport',      href: '/category/sport' },
    { label: 'Technology', href: '/category/technology' },
  ]

  const baseLabels = new Set(baseLinks.map(l => l.label.toLowerCase()))
  const excludedSlugs = new Set([
    'nigeria', 'politics', 'economy', 'world', 'opinion', 'opinions',
    'analysis', 'news-analysis', 'fact-check', 'fact-checks', 'sport', 'sports', 'technology',
  ])

  const extraLinks = (categories ?? [])
    .filter(c => {
      const slug = (c?.slug?.current || '').toLowerCase()
      const label = (c?.title || '').toLowerCase().trim()
      return slug && label && !excludedSlugs.has(slug) && !baseLabels.has(label)
    })
    .slice(0, 3)
    .map(c => ({ label: c.title, href: `/category/${c.slug.current}` }))

  const navLinks = [...baseLinks, ...extraLinks]

  return (
    <header className="bg-white dark:bg-neutral-950 border-b border-line sticky top-0 z-50">

      {/* Identity strip */}
      <div className="bg-gradient-to-r from-[#122840] via-[#1a3a5c] to-[#122840]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <a href="/" className="text-xl sm:text-2xl font-black text-white no-underline tracking-tight">
              THE PLATFORM
            </a>
            <span className="hidden sm:inline-block ml-3 pl-3 border-l border-white/25 text-xs font-semibold tracking-wide text-gold">
              Dependable. True. Engaging.
            </span>
          </div>
          <a
            href="/newsletter"
            style={{ backgroundColor: '#c8a84b', color: '#1c1c1e' }}
            className="text-xs font-bold px-4 py-1.5 rounded-md no-underline whitespace-nowrap hover:brightness-105 transition shadow-xs"
          >
            Subscribe
          </a>
        </div>
      </div>

      {/* Nav row */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between relative">

          {/* Nav links - scrollable */}
          <nav className="flex items-center overflow-x-auto flex-1 scrollbar-hide min-w-0">
            {navLinks.map(link => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-3.5 text-[13px] font-semibold whitespace-nowrap border-b-2 no-underline block transition-colors ${
                    active
                      ? 'border-navy dark:border-gold text-navy dark:text-gold'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  {link.label}
                </a>
              )
            })}
          </nav>

          {/* Search, Theme & Menu buttons */}
          <div className="flex items-center gap-1 shrink-0 relative z-40">
            <DarkModeToggle />
            <button
              type="button"
              onClick={() => setSearchOpen(o => !o)}
              className="p-2 rounded-lg text-muted hover:text-ink hover:bg-paper dark:hover:bg-neutral-900 transition-colors"
              aria-label="Search articles"
              title="Search"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              className="flex md:hidden p-2.5 text-muted hover:text-ink"
              onClick={() => setMobileOpen(o => !o)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

        {/* Mobile menu dropdown */}
        {mobileOpen && (
          <div className="grid grid-cols-2 gap-1 py-4 border-t border-line md:hidden">
            {navLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-ink no-underline rounded-lg hover:bg-paper block"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}
