import writingSlowly from '../content/posts/01-writing-slowly.md?raw'
import audienceYouLike from '../content/posts/02-audience-you-like.md?raw'
import villain from '../content/posts/03-villain.md?raw'
import boringNiche from '../content/posts/04-boring-niche.md?raw'
import editingVoice from '../content/posts/05-edit-without-losing-voice.md?raw'
import ideasSystem from '../content/posts/06-ideas-system.md?raw'

export type Post = {
  id: number
  slug: string
  title: string
  excerpt: string
  category: string
  date: string
  publishedAt: string
  readTime: string
  wordCount: number
  tags: string[]
  content: string
  relatedIds: number[]
  seoTitle: string
}

type PostMeta = Omit<Post, 'readTime' | 'wordCount' | 'content' | 'seoTitle'>

const contentById: Record<number, string> = {
  1: writingSlowly,
  2: audienceYouLike,
  3: villain,
  4: boringNiche,
  5: editingVoice,
  6: ideasSystem,
}

const metadata: PostMeta[] = [
  {
    id: 1,
    slug: 'writing-things-down-slowly',
    title: 'The Case for Writing Things Down Slowly',
    excerpt: 'Note-taking apps have made capturing thoughts effortless. But effortless capture might be making us worse thinkers, not better ones.',
    category: 'Craft',
    date: 'Sep 24, 2026',
    publishedAt: '2026-09-24',
    tags: ['notes', 'attention', 'thinking', 'writing'],
    relatedIds: [5, 6],
  },
  {
    id: 2,
    slug: 'building-an-audience-you-like',
    title: 'On Building an Audience You Actually Like',
    excerpt: 'Growth hacking your readership sounds appealing until you realise you have attracted the wrong people. Here is how to be selective from day one.',
    category: 'Strategy',
    date: 'Sep 18, 2026',
    publishedAt: '2026-09-18',
    tags: ['publishing', 'community', 'independence'],
    relatedIds: [4, 6],
  },
  {
    id: 3,
    slug: 'why-every-blog-post-needs-a-villain',
    title: 'Why Every Blog Post Needs a Villain',
    excerpt: 'The best essays create tension. They identify something worth resisting, an assumption, a convention, a lazy consensus, and push back against it.',
    category: 'Writing',
    date: 'Sep 11, 2026',
    publishedAt: '2026-09-11',
    tags: ['essays', 'argument', 'storytelling'],
    relatedIds: [5, 1],
  },
  {
    id: 4,
    slug: 'the-power-of-the-boring-niche',
    title: 'The Underrated Power of the Boring Niche',
    excerpt: 'Concrete expertise in an unexciting subject beats vague thought leadership in a popular one. Specificity is your edge.',
    category: 'Ideas',
    date: 'Sep 4, 2026',
    publishedAt: '2026-09-04',
    tags: ['focus', 'expertise', 'independent work'],
    relatedIds: [2, 6],
  },
  {
    id: 5,
    slug: 'editing-without-losing-your-voice',
    title: 'How to Edit Yourself Without Losing Your Voice',
    excerpt: 'Heavy editing strips away roughness. But sometimes roughness is exactly what makes a post feel alive. Learning the difference is the whole game.',
    category: 'Craft',
    date: 'Aug 28, 2026',
    publishedAt: '2026-08-28',
    tags: ['editing', 'voice', 'craft'],
    relatedIds: [1, 3],
  },
  {
    id: 6,
    slug: 'a-simple-system-for-ideas',
    title: 'A Simple System for Never Running Out of Ideas',
    excerpt: 'Writer’s block is almost always an input problem, not an output problem. Build the right reading and noting habits and ideas start arriving uninvited.',
    category: 'Process',
    date: 'Aug 21, 2026',
    publishedAt: '2026-08-21',
    tags: ['research', 'curiosity', 'creative process'],
    relatedIds: [1, 4],
  },
]

function countWords(value: string) {
  return value.match(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*/g)?.length ?? 0
}

export const posts: Post[] = metadata.map(meta => {
  const content = contentById[meta.id] ?? ''
  const wordCount = countWords(content)
  const minutes = Math.max(1, Math.ceil(wordCount / 220))

  return {
    ...meta,
    content,
    wordCount,
    readTime: minutes + ' min',
    seoTitle: meta.title + ' | Dimple',
  }
})
