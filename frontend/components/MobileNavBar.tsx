'use client'

import { useState, useEffect } from 'react'
import { Home, Search, Bookmark, Menu } from 'lucide-react'
import { getBookmarkCount, BOOKMARKS_UPDATED_EVENT } from '@/lib/bookmarks'
import { SearchModal } from './SearchModal'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function MobileNavBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [bookmarkCount, setBookmarkCount] = useState(0)
  const pathname = usePathname()

  useEffect(() => {
    const syncCount = () => setBookmarkCount(getBookmarkCount())
    syncCount()

    window.addEventListener(BOOKMARKS_UPDATED_EVENT, syncCount)
    window.addEventListener('storage', syncCount)
    return () => {
      window.removeEventListener(BOOKMARKS_UPDATED_EVENT, syncCount)
      window.removeEventListener('storage', syncCount)
    }
  }, [])

  const isHome = pathname === '/'
  const isBookmarks = pathname === '/reading-list'

  const navItems = [
    { href: '/', icon: Home, label: 'Home', isActive: isHome },
    {
      href: '#search',
      icon: Search,
      label: 'Search',
      isActive: isSearchOpen,
      onClick: () => {
        setIsMenuOpen(false)
        setIsSearchOpen(true)
      },
    },
    {
      href: '/reading-list',
      icon: Bookmark,
      label: 'Saved',
      badge: bookmarkCount > 0 ? bookmarkCount : null,
      isActive: isBookmarks,
    },
    {
      href: '#menu',
      icon: Menu,
      label: 'Menu',
      isActive: isMenuOpen,
      onClick: () => {
        setIsSearchOpen(false)
        setIsMenuOpen((prev) => !prev)
      },
    },
  ]

  return (
    <>
      {/* Bottom Navigation Bar - Mobile Only */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-neutral-950 border-t border-line md:hidden z-40">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = item.isActive

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  if (item.onClick) {
                    e.preventDefault()
                    item.onClick()
                  } else {
                    setIsMenuOpen(false)
                  }
                }}
                className={`flex flex-col items-center justify-center w-full h-full transition-colors relative ${
                  isActive
                    ? 'text-navy dark:text-gold'
                    : 'text-muted hover:text-ink'
                }`}
                title={item.label}
              >
                <div className="relative">
                  <Icon size={22} />
                  {item.badge && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-bold mt-0.5">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Mobile Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 bg-black/30 z-40 md:hidden" onClick={() => setIsMenuOpen(false)} />
      )}

      {/* Mobile Menu Drawer */}
      {isMenuOpen && (
        <div className="fixed bottom-16 left-0 right-0 bg-white dark:bg-neutral-950 border-t border-line z-50 max-h-[60vh] overflow-y-auto md:hidden">
          <div className="p-4 space-y-2">
            <div className="mb-4">
              <h3 className="font-bold text-ink text-sm mb-3 px-3">Categories</h3>
              {[
                { label: 'Nigeria', href: '/category/nigeria' },
                { label: 'Politics', href: '/category/politics' },
                { label: 'Economy', href: '/category/economy' },
                { label: 'World', href: '/category/world' },
                { label: 'Opinion', href: '/opinion' },
                { label: 'News Analysis', href: '/analysis' },
                { label: 'Fact Check', href: '/fact-check' },
                { label: 'Sport', href: '/category/sport' },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-3 py-2.5 text-sm text-ink hover:bg-paper rounded transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <hr className="border-line" />

            <div className="pt-2 space-y-1">
              <Link
                href="/about"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2.5 text-sm text-ink hover:bg-paper rounded transition-colors"
              >
                About Us &amp; Masthead
              </Link>
              <Link
                href="/about#standards"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2.5 text-sm text-ink hover:bg-paper rounded transition-colors"
              >
                Editorial Standards
              </Link>
              <Link
                href="/advertise"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2.5 text-sm text-ink hover:bg-paper rounded transition-colors"
              >
                Advertise With Us
              </Link>
              <Link
                href="/newsletter"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2.5 text-sm text-navy dark:text-gold font-semibold hover:bg-navy/5 rounded transition-colors"
              >
                Subscribe to The Briefing
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Spacing for fixed bottom nav */}
      <div className="h-16 md:hidden" />
    </>
  )
}
