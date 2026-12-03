import { formatDistanceToNow } from 'date-fns'
import { Clock } from 'lucide-react'
import { OptimizedImage } from './OptimizedImage'

type Variant = 'hero' | 'top' | 'grid' | 'horizontal' | 'minimal' | 'editors'
interface Props {
  article: any
  variant?: Variant
  rank?: number
}

// Breaking treatment expires 24 hours after publication
function isStillBreaking(article: any): boolean {
  return (
    article.isBreaking &&
    article.publishedAt &&
    Date.now() - new Date(article.publishedAt).getTime() < 24 * 60 * 60 * 1000
  )
}

function CategoryPill({ cat }: { cat: any }) {
  const colorMap: Record<string, { text: string; dot: string }> = {
    Politics:   { text: 'text-blue-700 dark:text-blue-400',     dot: 'bg-blue-600' },
    Economy:    { text: 'text-amber-700 dark:text-amber-400',   dot: 'bg-amber-500' },
    Nigeria:    { text: 'text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-600' },
    World:      { text: 'text-purple-700 dark:text-purple-400', dot: 'bg-purple-600' },
    Health:     { text: 'text-teal-700 dark:text-teal-400',     dot: 'bg-teal-600' },
    Sport:      { text: 'text-orange-700 dark:text-orange-400', dot: 'bg-orange-500' },
    Technology: { text: 'text-sky-700 dark:text-sky-400',       dot: 'bg-sky-500' },
    Opinion:    { text: 'text-gray-700 dark:text-gray-300',     dot: 'bg-gray-500' },
  }
  const style = colorMap[cat?.title] ?? { text: 'text-navy', dot: 'bg-gold' }
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide ${style.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {cat?.title}
    </span>
  )
}

function Meta({ article }: { article: any }) {
  const ago = article.publishedAt
    ? formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })
    : ''
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted mt-2">
      {article.author?.name && (
        <span className="font-semibold text-ink/80">{article.author.name}</span>
      )}
      {article.author?.name && <span className="text-border">·</span>}
      <span>{ago}</span>
      {article.readingTime && (
        <>
          <span className="text-border">·</span>
          <span className="inline-flex items-center gap-1">
            <Clock size={11} />
            {article.readingTime} min
          </span>
        </>
      )}
    </div>
  )
}

export function ArticleCard({ article, variant = 'grid', rank }: Props) {
  const cat  = article.categories?.[0]
  const href = `/article/${article.slug.current}`

  /* hero — BBC 16:9 lead story showcase */
  if (variant === 'hero') {
    return (
      <article className="group">
        {article.mainImage && (
          <a href={href} className="block w-full aspect-video overflow-hidden bg-paper relative mb-4 rounded-xl border border-line/60 shadow-xs">
            <div className="absolute inset-0 group-hover:scale-[1.02] transition-transform duration-500 origin-center">
              <OptimizedImage
                src={article.mainImage}
                alt={article.mainImage?.alt ?? article.title}
                width={1600}
                height={900}
                priority
                sizes="(max-width: 1024px) 100vw, 860px"
              />
            </div>
            {isStillBreaking(article) && (
              <span className="absolute top-3 left-3 z-10 text-xs font-extrabold uppercase tracking-wider text-white bg-red-700 px-2.5 py-1 rounded-md shadow-sm">
                ● Breaking
              </span>
            )}
          </a>
        )}
        <div className="flex items-center gap-2.5 mb-2 flex-wrap">
          {!article.mainImage && isStillBreaking(article) && (
            <span className="text-xs font-bold uppercase tracking-wider text-red-700 bg-red-50 px-2 py-0.5 rounded">
              Breaking
            </span>
          )}
          {cat && <CategoryPill cat={cat} />}
          {article.contentType === 'analysis' && (
            <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-navy/10 dark:bg-gold/15 text-navy dark:text-gold">
              Analysis
            </span>
          )}
        </div>
        <a href={href}>
          <h1 className="font-serif text-2xl sm:text-[28px] md:text-[32px] font-black text-ink leading-[1.16] tracking-tight group-hover:text-[#1d70b8] dark:group-hover:text-blue-400 transition-colors mb-2.5">
            {article.title}
          </h1>
        </a>
        {article.excerpt && (
          <p className="text-muted text-sm sm:text-base leading-relaxed line-clamp-2 mb-2.5">
            {article.excerpt}
          </p>
        )}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <Meta article={article} />
          <a href={href} className="text-xs font-bold text-navy group-hover:underline mt-2">
            Read story →
          </a>
        </div>
      </article>
    )
  }

  /* top — Ranked BBC/FT 16:9 side-column thumbnail */
  if (variant === 'top') {
    return (
      <article className="group flex gap-3 items-start border-b border-line pb-4 last:border-0 last:pb-0">
        {typeof rank === 'number' && (
          <span className="font-serif text-xl font-black text-gold/90 leading-none w-6 shrink-0 pt-0.5 select-none">
            {String(rank).padStart(2, '0')}
          </span>
        )}
        {article.mainImage && (
          <a href={href} className="shrink-0 w-28 sm:w-32 aspect-video overflow-hidden bg-paper relative rounded-lg border border-line/50">
            <div className="absolute inset-0 group-hover:scale-105 transition-transform duration-300 origin-center">
              <OptimizedImage
                src={article.mainImage}
                alt={article.mainImage?.alt ?? article.title}
                width={480}
                height={270}
                sizes="140px"
              />
            </div>
          </a>
        )}
        <div className="flex-1 min-w-0">
          {cat && <CategoryPill cat={cat} />}
          <a href={href}>
            <h3 className="text-sm font-bold text-ink group-hover:text-[#1d70b8] dark:group-hover:text-blue-400 transition-colors line-clamp-2 mt-1 leading-[1.35]">
              {article.title}
            </h3>
          </a>
          <Meta article={article} />
        </div>
      </article>
    )
  }

  /* horizontal — BBC 16:9 related story card */
  if (variant === 'horizontal') {
    return (
      <article className="group flex gap-3.5 items-start">
        {article.mainImage && (
          <a href={href} className="shrink-0 w-32 sm:w-36 aspect-video overflow-hidden bg-paper relative rounded-lg border border-line/50">
            <div className="absolute inset-0 group-hover:scale-105 transition-transform duration-300 origin-center">
              <OptimizedImage
                src={article.mainImage}
                alt={article.mainImage?.alt ?? article.title}
                width={480}
                height={270}
                sizes="160px"
              />
            </div>
          </a>
        )}
        <div className="flex-1 min-w-0">
          {cat && <CategoryPill cat={cat} />}
          <a href={href}>
            <h3 className="text-sm font-bold text-ink group-hover:text-[#1d70b8] dark:group-hover:text-blue-400 transition-colors line-clamp-2 mt-1 leading-[1.35]">
              {article.title}
            </h3>
          </a>
          <Meta article={article} />
        </div>
      </article>
    )
  }

  /* minimal */
  if (variant === 'minimal') {
    return (
      <article className="group border-b border-line pb-3 last:border-0">
        {cat && <CategoryPill cat={cat} />}
        <a href={href}>
          <h3 className="text-sm font-bold text-ink group-hover:text-[#1d70b8] dark:group-hover:text-blue-400 transition-colors line-clamp-2 mt-1 leading-[1.35]">
            {article.title}
          </h3>
        </a>
        <Meta article={article} />
      </article>
    )
  }

  /* editors */
  if (variant === 'editors') {
    return (
      <article className="group flex gap-3 border-b border-line pb-4 last:border-0">
        <div className="shrink-0 w-8 h-8 rounded-full bg-navy text-gold ring-1 ring-gold/40 flex items-center justify-center text-xs font-black">
          EP
        </div>
        <div>
          {cat && <CategoryPill cat={cat} />}
          <a href={href}>
            <h3 className="text-sm font-semibold text-ink group-hover:text-[#1d70b8] dark:group-hover:text-blue-400 transition-colors line-clamp-2 mt-1 leading-[1.35]">
              {article.title}
            </h3>
          </a>
          <Meta article={article} />
        </div>
      </article>
    )
  }

  /* default grid — Elevated 16:9 card */
  return (
    <article className="group flex flex-col justify-between rounded-xl border border-line/80 bg-white dark:bg-neutral-950 p-3 hover:border-navy/40 dark:hover:border-gold/40 hover:shadow-sm transition-all duration-200">
      <div>
        {article.mainImage && (
          <a href={href} className="block aspect-video overflow-hidden bg-paper mb-3 relative rounded-lg">
            <div className="absolute inset-0 group-hover:scale-[1.03] transition-transform duration-300 origin-center">
              <OptimizedImage
                src={article.mainImage}
                alt={article.mainImage?.alt ?? article.title}
                width={960}
                height={540}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
              />
            </div>
          </a>
        )}
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          {cat && <CategoryPill cat={cat} />}
        </div>
        <a href={href}>
          <h2 className="font-bold text-ink group-hover:text-[#1d70b8] dark:group-hover:text-blue-400 transition-colors line-clamp-2 leading-[1.35] text-base">
            {article.title}
          </h2>
        </a>
        {article.excerpt && (
          <p className="text-xs text-muted line-clamp-2 mt-1.5 leading-relaxed">
            {article.excerpt}
          </p>
        )}
      </div>
      <Meta article={article} />
    </article>
  )
}
