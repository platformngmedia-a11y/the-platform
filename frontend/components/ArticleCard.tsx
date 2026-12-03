import { formatDistanceToNow } from 'date-fns'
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

function CategoryLabel({ cat }: { cat: any }) {
  if (!cat?.title) return null
  return (
    <span className="font-semibold text-ink/80">{cat.title}</span>
  )
}

/**
 * BBC-style compact footer line: "2 hrs ago  |  Politics"
 */
function BbcMeta({ article }: { article: any }) {
  const cat = article.categories?.[0]
  const ago = article.publishedAt
    ? formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })
    : ''
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted mt-2">
      {ago && <span>{ago}</span>}
      {ago && cat?.title && <span className="text-line">|</span>}
      <CategoryLabel cat={cat} />
      {article.readingTime && (
        <>
          <span className="text-line">|</span>
          <span>{article.readingTime} min read</span>
        </>
      )}
    </div>
  )
}

export function ArticleCard({ article, variant = 'grid' }: Props) {
  const href = `/article/${article.slug.current}`

  /* hero — BBC center-column main lead story */
  if (variant === 'hero') {
    return (
      <article className="group">
        {article.mainImage && (
          <a href={href} className="block w-full aspect-video overflow-hidden bg-paper relative mb-3">
            <div className="absolute inset-0 group-hover:scale-[1.02] transition-transform duration-500 origin-center">
              <OptimizedImage
                src={article.mainImage}
                alt={article.mainImage?.alt ?? article.title}
                width={1600}
                height={900}
                priority
                sizes="(max-width: 1024px) 100vw, 680px"
              />
            </div>
            {isStillBreaking(article) && (
              <span className="absolute top-3 left-3 z-10 text-xs font-extrabold uppercase tracking-wider text-white bg-red-700 px-2.5 py-0.5">
                LIVE / BREAKING
              </span>
            )}
          </a>
        )}
        <a href={href}>
          <h1 className="font-serif text-2xl sm:text-[28px] md:text-[32px] font-black text-ink leading-[1.15] tracking-tight group-hover:underline decoration-2 underline-offset-4 mb-2.5">
            {article.title}
          </h1>
        </a>
        {article.excerpt && (
          <p className="text-muted text-sm sm:text-[15px] leading-relaxed line-clamp-3 mb-2">
            {article.excerpt}
          </p>
        )}
        <BbcMeta article={article} />
      </article>
    )
  }

  /* top — BBC right-column compact side story */
  if (variant === 'top') {
    return (
      <article className="group flex gap-3 items-start border-b border-line pb-3.5 last:border-0 last:pb-0">
        {article.mainImage && (
          <a href={href} className="shrink-0 w-24 sm:w-28 aspect-video overflow-hidden bg-paper relative">
            <div className="absolute inset-0 group-hover:scale-105 transition-transform duration-300 origin-center">
              <OptimizedImage
                src={article.mainImage}
                alt={article.mainImage?.alt ?? article.title}
                width={480}
                height={270}
                sizes="120px"
              />
            </div>
          </a>
        )}
        <div className="flex-1 min-w-0">
          <a href={href}>
            <h3 className="font-serif text-[15px] font-bold text-ink group-hover:underline underline-offset-2 line-clamp-3 leading-[1.28]">
              {article.title}
            </h3>
          </a>
          <BbcMeta article={article} />
        </div>
      </article>
    )
  }

  /* horizontal — BBC related story row */
  if (variant === 'horizontal') {
    return (
      <article className="group flex gap-3.5 items-start border-b border-line pb-4 last:border-0 last:pb-0">
        {article.mainImage && (
          <a href={href} className="shrink-0 w-28 sm:w-32 aspect-video overflow-hidden bg-paper relative">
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
          <a href={href}>
            <h3 className="font-serif text-[15px] font-bold text-ink group-hover:underline underline-offset-2 line-clamp-2 leading-[1.28]">
              {article.title}
            </h3>
          </a>
          <BbcMeta article={article} />
        </div>
      </article>
    )
  }

  /* minimal — BBC text-only headline stack */
  if (variant === 'minimal') {
    return (
      <article className="group border-b border-line pb-3 last:border-0 last:pb-0">
        <a href={href}>
          <h3 className="font-serif text-[15px] font-bold text-ink group-hover:underline underline-offset-2 line-clamp-2 leading-[1.3]">
            {article.title}
          </h3>
        </a>
        <BbcMeta article={article} />
      </article>
    )
  }

  /* editors */
  if (variant === 'editors') {
    return (
      <article className="group border-b border-line pb-3.5 last:border-0 last:pb-0">
        <a href={href}>
          <h3 className="font-serif text-[15px] font-bold text-ink group-hover:underline underline-offset-2 line-clamp-2 leading-[1.3]">
            {article.title}
          </h3>
        </a>
        <BbcMeta article={article} />
      </article>
    )
  }

  /* default grid — Clean borderless BBC story card */
  return (
    <article className="group flex flex-col justify-between">
      <div>
        {article.mainImage && (
          <a href={href} className="block aspect-video overflow-hidden bg-paper mb-2.5 relative">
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
        <a href={href}>
          <h2 className="font-serif font-bold text-ink group-hover:underline underline-offset-2 line-clamp-3 leading-[1.25] text-[17px]">
            {article.title}
          </h2>
        </a>
        {article.excerpt && (
          <p className="text-xs sm:text-[13px] text-muted line-clamp-2 mt-1.5 leading-relaxed">
            {article.excerpt}
          </p>
        )}
      </div>
      <BbcMeta article={article} />
    </article>
  )
}
