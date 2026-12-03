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
      {/* BBC-style Masthead Strip */}
      <div className="bg-[#1a3a5c] text-white">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center gap-1 no-underline" aria-label="The Platform Home">
              {['T', 'P'].map((ch, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center justify-center w-6 h-6 bg-white text-[#1a3a5c] font-black text-sm leading-none"
                >
                  {ch}
                </span>
              ))}
              <span className="ml-1.5 font-black text-lg sm:text-xl tracking-tight text-white">
                THE PLATFORM
              </span>
            </a>
            <span className="hidden md:inline-block pl-3 border-l border-white/25 text-xs font-medium text-gold">
              Dependable. True. Engaging.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/newsletter"
              className="bg-gold text-[#111111] text-xs font-bold px-3.5 py-1.5 rounded-xs no-underline whitespace-nowrap hover:brightness-105 transition"
            >
              Subscribe
            </a>
          </div>
        </div>
      </div>

      {/* BBC-style Clean Centered/Scrollable Navigation Row */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between gap-2">
          <nav className="flex items-center md:justify-center overflow-x-auto flex-1 scrollbar-hide min-w-0">
            {navLinks.map(link => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-3 text-[13px] font-bold whitespace-nowrap border-b-[3px] no-underline block transition-colors ${
                    active
                      ? 'border-ink text-ink'
                      : 'border-transparent text-ink/75 hover:text-ink hover:border-line'
                  }`}
                >
                  {link.label}
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-1 shrink-0">
            <DarkModeToggle />
            <button
              type="button"
              onClick={() => setSearchOpen(o => !o)}
              className="p-2 rounded hover:bg-paper text-ink/75 hover:text-ink transition-colors"
              aria-label="Search articles"
              title="Search"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              className="flex md:hidden p-2 text-ink/75 hover:text-ink"
              onClick={() => setMobileOpen(o => !o)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

        {mobileOpen && (
          <div className="grid grid-cols-2 gap-1 py-4 border-t border-line md:hidden">
            {navLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-sm font-semibold text-ink no-underline hover:bg-paper block"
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
