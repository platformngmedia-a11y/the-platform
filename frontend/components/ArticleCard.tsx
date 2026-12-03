import { formatDistanceToNow } from 'date-fns'
import { Clock } from 'lucide-react'
import { OptimizedImage } from './OptimizedImage'

type Variant = 'hero' | 'top' | 'grid' | 'horizontal' | 'minimal' | 'editors'
interface Props { article: any; variant?: Variant }

// Breaking treatment expires 24 hours after publication
function isStillBreaking(article: any): boolean {
  return (
    article.isBreaking &&
    article.publishedAt &&
    Date.now() - new Date(article.publishedAt).getTime() < 24 * 60 * 60 * 1000
  )
}


function CategoryPill({ cat }: { cat: any }) {
  const colorMap: Record<string, string> = {
    Politics:   'text-blue-700 dark:text-blue-400',
    Economy:    'text-amber-700 dark:text-amber-400',
    Nigeria:    'text-green-700 dark:text-green-400',
    World:      'text-purple-700 dark:text-purple-400',
    Health:     'text-teal-700 dark:text-teal-400',
    Sport:      'text-orange-700 dark:text-orange-400',
    Technology: 'text-sky-700 dark:text-sky-400',
    Opinion:    'text-gray-600 dark:text-gray-300',
  }
  const color = colorMap[cat?.title] ?? 'text-navy'
  return (
    <span className={`inline-block text-xs font-bold uppercase tracking-wide ${color}`}>
      {cat?.title}
    </span>
  )
}

function Meta({ article }: { article: any }) {
  const ago = article.publishedAt
    ? formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })
    : ''
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted mt-1.5">
      {article.author?.name && (
        <span className="font-medium text-ink/70">{article.author.name}</span>
      )}
      {article.author?.name && <span className="text-border">·</span>}
      <span>{ago}</span>
      {article.readingTime && (
        <>
          <span className="text-border">·</span>
          <span className="flex items-center gap-1">
            <Clock size={10} />{article.readingTime} min
          </span>
        </>
      )}
    </div>
  )
}

export function ArticleCard({ article, variant = 'grid' }: Props) {
  const cat  = article.categories?.[0]
  const href = `/article/${article.slug.current}`

  /* hero — BBC 16:9 lead story standard (1600×900 master, priority LCP) */
  if (variant === 'hero') {
    return (
      <article className="group">
        {article.mainImage && (
          <a href={href} className="block w-full aspect-video overflow-hidden bg-paper relative mb-3.5 rounded-sm group">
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
          </a>
        )}
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          {isStillBreaking(article) && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-700 bg-red-50 px-2 py-0.5 rounded">Breaking</span>
          )}
          {cat && <CategoryPill cat={cat} />}
        </div>
        <a href={href}>
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-ink leading-[1.2] tracking-tight group-hover:text-[#1d70b8] dark:group-hover:text-blue-400 transition-colors mb-2">
            {article.title}
          </h1>
        </a>
        {article.excerpt && (
          <p className="text-muted text-sm sm:text-[15px] leading-relaxed line-clamp-2 mb-2">{article.excerpt}</p>
        )}
        <Meta article={article} />
      </article>
    )
  }

  /* top — BBC 16:9 side-column thumbnail (136×76 display, 480×270 Retina source) */
  if (variant === 'top') {
    return (
      <article className="group flex gap-3.5 items-start border-b border-border pb-4 last:border-0 last:pb-0">
        {article.mainImage && (
          <a href={href} className="shrink-0 w-32 sm:w-36 aspect-video overflow-hidden bg-paper relative rounded-sm group">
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
            <h3 className="text-sm font-bold text-ink group-hover:text-[#1d70b8] dark:group-hover:text-blue-400 transition-colors line-clamp-2 mt-0.5 leading-[1.35]">
              {article.title}
            </h3>
          </a>
          <Meta article={article} />
        </div>
      </article>
    )
  }

  /* horizontal — BBC 16:9 related story card (480×270 Retina source) */
  if (variant === 'horizontal') {
    return (
      <article className="group flex gap-3.5 items-start">
        {article.mainImage && (
          <a href={href} className="shrink-0 w-32 sm:w-36 aspect-video overflow-hidden bg-paper relative rounded-sm group">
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
            <h3 className="text-sm font-bold text-ink group-hover:text-[#1d70b8] dark:group-hover:text-blue-400 transition-colors line-clamp-2 mt-0.5 leading-[1.35]">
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
      <article className="group border-b border-border pb-3 last:border-0">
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
      <article className="group flex gap-3 border-b border-border pb-4 last:border-0">
        <div className="shrink-0 w-8 h-8 rounded-full bg-navy text-white flex items-center justify-center text-xs font-black">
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

  /* default grid — BBC 16:9 standard grid card (960×540 Retina source) */
  return (
    <article className="group">
      {article.mainImage && (
        <a href={href} className="block aspect-video overflow-hidden bg-paper mb-3 relative rounded-sm group">
          <div className="absolute inset-0 group-hover:scale-[1.02] transition-transform duration-300 origin-center">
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
      <Meta article={article} />
    </article>
  )
}
