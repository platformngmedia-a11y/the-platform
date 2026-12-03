import Image from 'next/image'
import { urlForImage } from '@/lib/sanity/image'
import { formatDistanceToNow } from 'date-fns'

export function OpinionCard({
  opinion,
  showExcerpt = false,
}: {
  opinion: any
  showExcerpt?: boolean
}) {
  return (
    <a
      href={`/opinion/${opinion.slug.current}`}
      className="group flex gap-3.5 border-b border-line pb-4 last:border-0 hover:bg-paper/60 -mx-2 px-2 py-2.5 rounded-lg transition-colors"
    >
      <div className="shrink-0">
        {opinion.author?.image ? (
          <div className="w-11 h-11 rounded-full overflow-hidden relative ring-1 ring-line">
            <Image
              src={urlForImage(opinion.author.image)
                .width(160)
                .height(160)
                .fit('crop')
                .auto('format')
                .quality(85)
                .url()}
              alt={opinion.author.name}
              fill
              sizes="44px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="w-11 h-11 rounded-full bg-navy text-white flex items-center justify-center text-xs font-bold">
            {opinion.author?.name
              ?.split(' ')
              .map((w: string) => w[0])
              .slice(0, 2)
              .join('') ?? 'OP'}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-ink/80 truncate">{opinion.author?.name}</p>
        {opinion.author?.role && (
          <p className="text-xs text-muted truncate">{opinion.author.role}</p>
        )}
        <h3 className="text-[15px] font-serif font-semibold text-ink group-hover:text-navy transition-colors line-clamp-2 mt-1 leading-snug">
          {opinion.title}
        </h3>
        {showExcerpt && opinion.excerpt && (
          <p className="text-sm text-muted line-clamp-2 mt-1.5 leading-relaxed">
            {opinion.excerpt}
          </p>
        )}
        <p className="text-xs text-muted mt-1">
          {opinion.publishedAt
            ? formatDistanceToNow(new Date(opinion.publishedAt), { addSuffix: true })
            : ''}
        </p>
      </div>
    </a>
  )
}
