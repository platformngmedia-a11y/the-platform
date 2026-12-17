import { groq } from 'next-sanity'

export const articleFields = groq`
  _id, title, slug, excerpt, publishedAt, updatedAt, readingTime, wordCount, contentType,
  isBreaking, isFeatured, isEditorsPick, isSponsored, sponsorName, sponsorUrl, tags,
  "author": author->{ name, slug, image, role, credibilityBadge, articlesPublished, isVerifiedJournalist, expertise },
  "reviewedBy": reviewedBy->{ name, role },
  "categories": categories[]->{ title, slug },
  "mainImage": mainImage { asset->, alt, hotspot, crop },
  "sourcesUsed": sourcesUsed[] { name, url, type },
  "correctionsApplied": correctionsApplied[] { date, description },
  "linkedFactChecks": linkedFactChecks[]->{ _id, claim, slug, verdict, publishedAt, "checkedBy": checkedBy->{ name } }
`

export const featuredArticleQuery = groq`
  *[_type == "article" && isFeatured == true] | order(publishedAt desc)[0] {
    ${articleFields}
  }
`

export const breakingNewsQuery = groq`
  *[_type == "article" && isBreaking == true && dateTime(publishedAt) > dateTime(now()) - 60*60*24]
  | order(publishedAt desc)[0...6] {
    _id, title, slug, publishedAt
  }
`

export const topStoriesQuery = groq`
  *[_type == "article" && _id != $excludeId] | order(publishedAt desc)[0...5] {
    ${articleFields}
  }
`

export const latestArticlesQuery = groq`
  *[_type == "article"] | order(publishedAt desc)[0...24] {
    ${articleFields}
  }
`

export const editorsPicksQuery = groq`
  *[_type == "article" && isEditorsPick == true] | order(publishedAt desc)[0...4] {
    ${articleFields}
  }
`

export const featuredFactCheckQuery = groq`
  *[_type == "factCheck" && isFeatured == true] | order(publishedAt desc)[0] {
    _id, claim, slug, claimant, verdict, summary, publishedAt,
    "checkedBy": checkedBy->{ name }
  }
`

export const allFactChecksQuery = groq`
  *[_type == "factCheck"] | order(publishedAt desc) {
    _id, claim, slug, claimant, verdict, summary, publishedAt,
    "checkedBy": checkedBy->{ name }
  }
`

export const analysisArticlesQuery = groq`
  *[_type == "article" && contentType == "analysis"]
  | order(publishedAt desc)[0...12] { ${articleFields} }
`

export const featuredOpinionsQuery = groq`
  *[_type == "opinion"] | order(publishedAt desc)[0...20] {
    _id, title, slug, excerpt, publishedAt,
    "author": author->{ name, role, image },
    "mainImage": mainImage { asset->, alt, hotspot, crop }
  }
`

export const allCategoriesQuery = groq`
  *[_type == "category"] | order(order asc) {
    _id, title, slug, description
  }
`

export const articleBySlugQuery = groq`
  *[_type == "article" && slug.current == $slug][0] {
    ${articleFields},
    body[]{
      ...,
      _type == "image" => {
        ...,
        "asset": asset->
      }
    },
    seoTitle,
    seoDescription
  }
`

export const articlesByCategoryQuery = groq`
  *[_type == "article" && $slug in categories[]->slug.current]
  | order(publishedAt desc)[0...120] { ${articleFields} }
`

export const homeSpotlightsQuery = groq`{
  "politics": *[_type == "article" && "politics" in categories[]->slug.current] | order(publishedAt desc)[0...3] { ${articleFields} },
  "economy": *[_type == "article" && "economy" in categories[]->slug.current] | order(publishedAt desc)[0...3] { ${articleFields} },
  "nigeria": *[_type == "article" && "nigeria" in categories[]->slug.current] | order(publishedAt desc)[0...3] { ${articleFields} }
}`

export const articlesByTagQuery = groq`
  *[_type == "article" && $tag in tags]
  | order(publishedAt desc)[0...20] { ${articleFields} }
`

export const factCheckBySlugQuery = groq`
  *[_type == "factCheck" && slug.current == $slug][0] {
    _id, claim, slug, claimant, claimedOn, verdict, summary,
    body[]{
      ...,
      _type == "image" => {
        ...,
        "asset": asset->
      }
    },
    sources, publishedAt,
    "checkedBy": checkedBy->{ name, slug, role, image, credibilityBadge, isVerifiedJournalist }
  }
`

export const opinionBySlugQuery = groq`
  *[_type == "opinion" && slug.current == $slug][0] {
    _id, title, slug, excerpt, body, publishedAt,
    "author": author->{ name, slug, role, bio, image, twitter, credibilityBadge, isVerifiedJournalist },
    "mainImage": mainImage { asset->, alt, hotspot, crop },
    "categories": categories[]->{ title, slug }
  }
`