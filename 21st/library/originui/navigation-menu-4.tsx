'use client'

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuImage,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPreview,
  NavigationMenuTrigger,
} from '@/components/kino/navigation-menu'

const themes = [
  {
    href: '/themes/night-sky',
    name: 'Night sky',
    line: 'Deep blue columns with violet accents. Dark.',
    photo: 'https://kinoui.com/home/night.webp',
    width: 1400,
    height: 1050,
  },
  {
    href: '/themes/coast',
    name: 'Coast',
    line: 'Slate columns with a sunset accent. Dark.',
    photo: 'https://kinoui.com/home/sea.webp',
    width: 2800,
    height: 1575,
  },
  {
    href: '/themes/highlands',
    name: 'Highlands',
    line: 'Sage ridges in a peach haze. Light.',
    photo: 'https://kinoui.com/home/haze.webp',
    width: 2800,
    height: 1575,
  },
  {
    href: '/themes/forest',
    name: 'Forest',
    line: 'Pine green on a pale, misty board. Light.',
    photo: 'https://kinoui.com/home/forest.webp',
    width: 1400,
    height: 1050,
  },
]

export function NavigationMenu4() {
  return (
    <NavigationMenu aria-label='Image preview'>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Themes</NavigationMenuTrigger>
          {themes.map((theme) => (
            <link key={theme.href} rel='prefetch' href={theme.photo} as='image' />
          ))}
          <NavigationMenuContent className='@container w-[38rem]'>
            <div className='grid gap-2 @md:grid-cols-[15rem_1fr]'>
              <div className='flex flex-col gap-0.5'>
                {themes.map((theme) => (
                  <NavigationMenuLink
                    key={theme.href}
                    href={theme.href}
                    preview={
                      <NavigationMenuImage
                        src={theme.photo}
                        width={theme.width}
                        height={theme.height}
                      />
                    }
                  >
                    <span className='leading-snug font-medium'>{theme.name}</span>
                    <span className='text-muted-foreground text-[0.8125rem] leading-snug text-pretty'>
                      {theme.line}
                    </span>
                  </NavigationMenuLink>
                ))}
              </div>
              <NavigationMenuPreview className='hidden @md:block' />
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}