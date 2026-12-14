import { cn } from '@/lib/utils'

export interface GalleryImage {
  src: string
  alt: string
}

export interface GallerySection {
  /** `grid` renders the images in a two-column grid, otherwise they stack. */
  type?: 'single' | 'grid'
  images: GalleryImage[]
}

export interface GalleryComponent01Props {
  sections: GallerySection[]
  /** Underlined lead-in of the heading. */
  highlight?: string
  title?: string
  description?: string
  className?: string
}

const GalleryComponent01 = ({
  sections,
  highlight = 'Explore our',
  title = 'Gallery',
  description = 'Explore our gallery to learn more about our amazing products and their features.',
  className
}: GalleryComponent01Props) => {
  return (
    <section className={cn('py-8 sm:py-16 lg:py-24', className)}>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-12 space-y-4 text-center sm:mb-16 lg:mb-24'>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>
            <span className='relative z-1'>
              {highlight}
              <span className='bg-primary absolute bottom-1 left-0 -z-1 h-px w-full' aria-hidden='true'></span>
            </span>{' '}
            {title}
          </h2>
          <p className='text-muted-foreground text-xl'>{description}</p>
        </div>

        {/* Gallery grid */}
        <div className='grid gap-6 md:grid-cols-2'>
          {sections.map((section, sectionIndex) => (
            <div key={sectionIndex} className={cn(section.type === 'grid' && 'grid grid-cols-2 gap-6')}>
              {section.images.map(image => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={image.src} src={image.src} alt={image.alt} loading='lazy' className='rounded-lg object-cover' />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default GalleryComponent01
