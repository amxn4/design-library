'use client'

import { useId, useMemo, useRef, useState } from 'react'
import type { ComponentProps, KeyboardEvent } from 'react'
import { ArrowRightIcon, CalendarDaysIcon, SearchIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

export interface BlogPost {
  title: string
  description: string
  imageUrl: string
  imageAlt: string
  date: string
  category: string
  author: string
  authorLink: string
  blogLink: string
  categoryLink: string
}

export interface BlogComponent15Props {
  blogPosts: BlogPost[]
  /** Category tabs shown after the "All" tab. Defaults to the unique categories found in `blogPosts`. */
  categories?: string[]
  eyebrow?: string
  heading?: string
  description?: string
  searchPlaceholder?: string
  allLabel?: string
  emptyMessage?: string
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                               Local primitives                             */
/* -------------------------------------------------------------------------- */

const Card = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn(
      'bg-card text-card-foreground ring-foreground/10 flex flex-col gap-4 overflow-hidden rounded-xl py-4 text-sm ring-1',
      className
    )}
    {...props}
  />
)

const CardHeader = ({ className, ...props }: ComponentProps<'div'>) => (
  <div className={cn('grid auto-rows-min items-start gap-1 rounded-t-xl px-4', className)} {...props} />
)

const CardContent = ({ className, ...props }: ComponentProps<'div'>) => (
  <div className={cn('px-4', className)} {...props} />
)

/* -------------------------------------------------------------------------- */
/*                                  Blog grid                                 */
/* -------------------------------------------------------------------------- */

const focusRing =
  'focus-visible:border-ring focus-visible:ring-ring/50 outline-none focus-visible:ring-[3px]'

const BlogGrid = ({ posts, emptyMessage }: { posts: BlogPost[]; emptyMessage: string }) => {
  if (posts.length === 0) {
    return (
      <p role='status' className='text-muted-foreground py-12 text-center text-base'>
        {emptyMessage}
      </p>
    )
  }

  return (
    <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
      {posts.map(post => (
        <Card key={`${post.blogLink}-${post.title}`} className='group h-full transition-all duration-300'>
          <CardHeader>
            <a
              href={post.blogLink}
              tabIndex={-1}
              aria-hidden='true'
              className='overflow-hidden rounded-lg'
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.imageUrl}
                alt={post.imageAlt}
                loading='lazy'
                className='h-59.5 w-full object-cover transition-transform duration-300 group-hover:scale-105'
              />
            </a>
          </CardHeader>
          <CardContent className='space-y-3.5'>
            <div className='flex items-center justify-between gap-1.5'>
              <div className='text-muted-foreground flex items-center gap-1.5'>
                <CalendarDaysIcon className='size-6' aria-hidden='true' />
                <span className='text-base'>{post.date}</span>
              </div>
              <a href={post.categoryLink} className={cn('rounded-4xl', focusRing)}>
                <span className='bg-primary/10 text-primary inline-flex h-auto w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl px-2 py-0.5 text-sm font-medium whitespace-nowrap'>
                  {post.category}
                </span>
              </a>
            </div>
            <h3 className='line-clamp-2 text-lg font-medium md:text-xl'>
              <a href={post.blogLink} className={cn('rounded-sm', focusRing)}>
                {post.title}
              </a>
            </h3>
            <p className='text-muted-foreground line-clamp-2 text-base'>{post.description}</p>
            <div className='flex items-center justify-between'>
              <a href={post.authorLink} className={cn('rounded-sm text-sm font-medium', focusRing)}>
                {post.author}
              </a>
              <a
                href={post.blogLink}
                className={cn(
                  'border-border bg-background text-foreground dark:border-input dark:bg-input/30 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border text-sm font-medium transition-all select-none',
                  'group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground dark:group-hover:bg-primary dark:hover:bg-primary',
                  focusRing
                )}
              >
                <ArrowRightIcon className='size-4 -rotate-45' aria-hidden='true' />
                <span className='sr-only'>Read more: {post.title}</span>
              </a>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

const BlogComponent15 = ({
  blogPosts,
  categories,
  eyebrow = 'Blogs',
  heading = 'Build Better Products with Insights & Inspiration.',
  description = 'Practical insights and real stories to guide your product from vision to reality.',
  searchPlaceholder = 'Search',
  allLabel = 'All',
  emptyMessage = 'No posts found.',
  className
}: BlogComponent15Props) => {
  const baseId = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [query, setQuery] = useState('')

  const tabs = useMemo(
    () => [allLabel, ...(categories ?? Array.from(new Set(blogPosts.map(post => post.category))))],
    [allLabel, categories, blogPosts]
  )

  const activeTab = tabs[activeIndex] ?? allLabel
  const normalizedQuery = query.trim().toLowerCase()

  const visiblePosts = blogPosts.filter(post => {
    const matchesCategory = activeIndex === 0 || post.category === activeTab
    const matchesQuery =
      normalizedQuery === '' ||
      `${post.title} ${post.description} ${post.author} ${post.category}`.toLowerCase().includes(normalizedQuery)

    return matchesCategory && matchesQuery
  })

  const focusTab = (index: number) => {
    setActiveIndex(index)
    tabRefs.current[index]?.focus()
  }

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabs.length - 1

    if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusTab(index === last ? 0 : index + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusTab(index === 0 ? last : index - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusTab(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusTab(last)
    }
  }

  return (
    <section className={cn('py-8 sm:py-16 lg:py-24', className)}>
      <div className='mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:space-y-16 lg:px-8'>
        {/* Header */}
        <div className='space-y-4'>
          <p className='text-sm'>{eyebrow}</p>

          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>{heading}</h2>

          <p className='text-muted-foreground text-lg md:text-xl'>{description}</p>
        </div>

        <div className='flex flex-col gap-8 lg:gap-16'>
          {/* Tabs and search */}
          <div className='flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center'>
            <div className='max-md:bg-muted w-full overflow-x-auto rounded-lg sm:w-auto'>
              <div
                role='tablist'
                aria-label='Blog categories'
                className='bg-muted text-muted-foreground inline-flex h-auto w-fit items-center justify-center gap-1 rounded-lg p-[3px]'
              >
                {tabs.map((tab, index) => {
                  const selected = index === activeIndex

                  return (
                    <button
                      key={tab}
                      ref={element => {
                        tabRefs.current[index] = element
                      }}
                      id={`${baseId}-tab-${index}`}
                      type='button'
                      role='tab'
                      aria-selected={selected}
                      aria-controls={`${baseId}-panel`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setActiveIndex(index)}
                      onKeyDown={event => handleTabKeyDown(event, index)}
                      className={cn(
                        'relative inline-flex h-[calc(100%-1px)] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-0.5 text-base font-medium whitespace-nowrap transition-all',
                        focusRing,
                        selected
                          ? 'bg-background text-foreground dark:border-input dark:bg-input/30 shadow-sm'
                          : 'text-foreground/60 hover:text-foreground hover:bg-primary/10 dark:text-muted-foreground dark:hover:text-foreground'
                      )}
                    >
                      {tab}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className='relative max-md:w-full'>
              <label htmlFor={`${baseId}-search`} className='sr-only'>
                Search posts
              </label>
              <div className='text-muted-foreground pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-3'>
                <SearchIcon className='size-4' aria-hidden='true' />
              </div>
              <input
                id={`${baseId}-search`}
                type='search'
                value={query}
                onChange={event => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                className='border-input dark:bg-input/30 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 h-8 w-full min-w-0 rounded-lg border bg-transparent px-9 py-1 text-base transition-colors outline-none focus-visible:ring-3 md:text-sm [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none'
              />
            </div>
          </div>

          <div
            id={`${baseId}-panel`}
            role='tabpanel'
            aria-labelledby={`${baseId}-tab-${activeIndex}`}
            tabIndex={0}
            className={cn('flex-1 rounded-lg text-sm', focusRing)}
          >
            <BlogGrid posts={visiblePosts} emptyMessage={emptyMessage} />
          </div>
        </div>
      </div>
    </section>
  )
}

export default BlogComponent15
