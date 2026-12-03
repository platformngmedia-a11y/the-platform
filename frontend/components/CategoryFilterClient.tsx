'use client'

import { useState, useMemo } from 'react'
import { Filter, X } from 'lucide-react'
import { ArticleCard } from './ArticleCard'
import { calculateArticleTrustScore } from '@/lib/trust-scoring'

interface Props {
  articles: any[]
  categorySlug: string
}

const PAGE_SIZE = 12

export function CategoryFilterClient({ articles }: Props) {
  const [contentType, setContentType] = useState<string | null>(null)
  const [trustLevel, setTrustLevel] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'popular' | 'trustScore'>('newest')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [isOpen, setIsOpen] = useState(false)

  const contentTypes = useMemo(() => {
    const types = new Set(articles.map(a => a.contentType).filter(Boolean))
    return Array.from(types).sort()
  }, [articles])

  const filteredArticles = useMemo(() => {
    let filtered = [...articles]

    if (contentType) {
      filtered = filtered.filter(a => a.contentType === contentType)
    }

    if (trustLevel) {
      filtered = filtered.filter(a => {
        const trust = calculateArticleTrustScore(a)
        if (trustLevel === 'excellent') return trust.level === 'Excellent'
        if (trustLevel === 'good') return trust.level === 'Good'
        if (trustLevel === 'fair') return trust.level === 'Fair'
        return true
      })
    }

    if (sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    } else if (sortBy === 'oldest') {
      filtered.sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime())
    } else if (sortBy === 'trustScore') {
      filtered.sort((a, b) => calculateArticleTrustScore(b).score - calculateArticleTrustScore(a).score)
    } else if (sortBy === 'popular') {
      filtered.sort((a, b) => (b.wordCount || 0) - (a.wordCount || 0))
    }

    return filtered
  }, [articles, contentType, trustLevel, sortBy])

  const visibleArticles = filteredArticles.slice(0, visibleCount)
  const remainingCount = Math.max(0, filteredArticles.length - visibleArticles.length)
  const activeFiltersCount = [contentType, trustLevel].filter(Boolean).length

  const resetFilters = () => {
    setContentType(null)
    setTrustLevel(null)
    setSortBy('newest')
    setVisibleCount(PAGE_SIZE)
    setIsOpen(false)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Mobile Filter Toggle */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden flex items-center justify-center gap-2 px-4 py-2.5 bg-navy text-white rounded-lg text-sm font-semibold hover:bg-navy-dark transition-colors col-span-1"
      >
        <Filter size={16} />
        <span>Sort &amp; Filter Stories</span>
        {activeFiltersCount > 0 && (
          <span className="ml-1 bg-gold text-ink px-2 py-0.5 rounded-full text-xs font-bold">
            {activeFiltersCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 lg:hidden z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Filter Sidebar */}
      <aside
        className={`lg:col-span-1 fixed lg:relative inset-y-0 left-0 w-72 lg:w-auto bg-white dark:bg-neutral-950 lg:bg-transparent border-r lg:border-none border-line z-50 transform transition-transform lg:transform-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } p-6 lg:p-0 overflow-y-auto`}
      >
        <div className="flex items-center justify-between lg:hidden mb-6 pb-3 border-b border-line">
          <span className="font-bold text-ink text-base">Sort &amp; Filter</span>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close filters"
            className="p-1 text-muted hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sort */}
        <div className="mb-6 pb-6 border-b border-line">
          <h3 className="font-bold text-ink text-sm mb-3">Sort By</h3>
          <div className="space-y-2">
            {[
              { value: 'newest', label: 'Newest First' },
              { value: 'oldest', label: 'Oldest First' },
              { value: 'trustScore', label: 'Highest Trust Score' },
              { value: 'popular', label: 'Most In-Depth' },
            ].map(option => (
              <label key={option.value} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="radio"
                  name="sort"
                  value={option.value}
                  checked={sortBy === option.value}
                  onChange={(e) => {
                    setSortBy(e.target.value as any)
                    setVisibleCount(PAGE_SIZE)
                    setIsOpen(false)
                  }}
                  className="w-4 h-4 cursor-pointer accent-navy"
                />
                <span className="text-sm text-ink">{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Content Type Filter */}
        {contentTypes.length > 0 && (
          <div className="mb-6 pb-6 border-b border-line">
            <h3 className="font-bold text-ink text-sm mb-3">Content Type</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={contentType === null}
                  onChange={() => {
                    setContentType(null)
                    setVisibleCount(PAGE_SIZE)
                    setIsOpen(false)
                  }}
                  className="w-4 h-4 cursor-pointer accent-navy"
                />
                <span className="text-sm text-ink">All Types</span>
              </label>
              {contentTypes.map(type => {
                const count = articles.filter(a => a.contentType === type).length
                return (
                  <label key={type} className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={contentType === type}
                      onChange={() => {
                        setContentType(contentType === type ? null : type)
                        setVisibleCount(PAGE_SIZE)
                        setIsOpen(false)
                      }}
                      className="w-4 h-4 cursor-pointer accent-navy"
                    />
                    <span className="text-sm text-ink capitalize">
                      {type}
                      <span className="text-xs text-muted ml-1">({count})</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </div>
        )}

        {/* Trust Score Filter */}
        <div className="mb-6 pb-6 border-b border-line">
          <h3 className="font-bold text-ink text-sm mb-3">Credibility</h3>
          <div className="space-y-2">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={trustLevel === null}
                onChange={() => {
                  setTrustLevel(null)
                  setVisibleCount(PAGE_SIZE)
                  setIsOpen(false)
                }}
                className="w-4 h-4 cursor-pointer accent-navy"
              />
              <span className="text-sm text-ink">All Levels</span>
            </label>
            {[
              { value: 'excellent', label: '⭐ Excellent' },
              { value: 'good', label: '✓ Good' },
              { value: 'fair', label: '📊 Fair' },
            ].map(level => {
              const count = articles.filter(a => {
                const trust = calculateArticleTrustScore(a)
                if (level.value === 'excellent') return trust.level === 'Excellent'
                if (level.value === 'good') return trust.level === 'Good'
                if (level.value === 'fair') return trust.level === 'Fair'
                return false
              }).length
              return (
                <label key={level.value} className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={trustLevel === level.value}
                    onChange={() => {
                      setTrustLevel(trustLevel === level.value ? null : level.value)
                      setVisibleCount(PAGE_SIZE)
                      setIsOpen(false)
                    }}
                    className="w-4 h-4 cursor-pointer accent-navy"
                  />
                  <span className="text-sm text-ink">
                    {level.label}
                    <span className="text-xs text-muted ml-1">({count})</span>
                  </span>
                </label>
              )
            })}
          </div>
        </div>

        {/* Results Summary */}
        <div className="bg-paper border border-line rounded-lg p-3.5 text-sm text-muted">
          <p className="font-semibold text-ink">
            Showing {visibleArticles.length} of {filteredArticles.length}
          </p>
          <p className="text-xs mt-0.5">archive stories in this section</p>
        </div>

        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 w-full px-3 py-2 bg-paper border border-line text-ink hover:border-navy rounded-lg text-xs font-semibold transition-colors"
          >
            Clear All Filters
          </button>
        )}
      </aside>

      {/* Articles Grid + Load More */}
      <div className="lg:col-span-3 space-y-8">
        {visibleArticles.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleArticles.map((a: any) => (
                <ArticleCard key={a._id} article={a} />
              ))}
            </div>

            {remainingCount > 0 && (
              <div className="pt-4 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="px-6 py-2.5 rounded-lg border border-line bg-paper text-ink text-sm font-bold hover:border-navy hover:text-navy transition-colors"
                >
                  Load More Stories ({remainingCount} remaining)
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 bg-paper rounded-xl border border-line">
            <p className="text-base text-muted">No stories match your selected filters.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 px-4 py-2 bg-navy text-white rounded-lg text-sm font-semibold hover:bg-navy-dark transition-colors"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
