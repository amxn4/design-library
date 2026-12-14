// src/components/Component.tsx (Exemplo de caminho)
import { useState, useEffect, useRef, useCallback } from 'react'
import { DynamicIcon, type IconName } from 'lucide-react/dynamic'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

// Configurações para o scroll infinito
const ICONES_CARGA_INICIAL = 20 * 5 // 30 ícones (ajuste para caber bem na altura do popover)
const ICONES_POR_CARGA_ADICIONAL = 6 * 3 // 18 ícones
const SCROLL_THRESHOLD = 100

interface ComponentProps {
  icons: IconName[]; // Recebe a lista de ícones (pode já estar filtrada)
  onIconSelect: (iconName: IconName) => void;
  selectedIcon?: IconName;
  heightClassName?: string; // Para controlar a altura do ScrollArea externamente
}

export function Component({
  icons,
  onIconSelect,
  selectedIcon,
  heightClassName = 'h-[280px]', // Altura padrão para o ScrollArea
}: ComponentProps) {
  const [visibleCount, setVisibleCount] = useState(ICONES_CARGA_INICIAL)
  const rootScrollAreaRef = useRef<HTMLDivElement>(null)
  const viewportScrollElementRef = useRef<HTMLElement | null>(null)

  const iconesAtuais = icons.slice(0, visibleCount)

  // Reinicia a contagem visível e reseta a posição do scroll se a lista de ícones mudar
  useEffect(() => {
    setVisibleCount(ICONES_CARGA_INICIAL)
    if (viewportScrollElementRef.current) {
      viewportScrollElementRef.current.scrollTop = 0 // Reseta o scroll para o topo
    }
  }, [icons])

  const carregarMaisIcones = useCallback(() => {
    setVisibleCount((prevCount) => {
      if (prevCount >= icons.length) {
        return prevCount
      }
      return Math.min(prevCount + ICONES_POR_CARGA_ADICIONAL, icons.length)
    })
  }, [icons.length])

  useEffect(() => {
    const rootElement = rootScrollAreaRef.current
    if (rootElement && !viewportScrollElementRef.current) {
      const viewport = rootElement.querySelector<HTMLElement>('[data-radix-scroll-area-viewport]')
      viewportScrollElementRef.current = viewport
    }

    const currentViewport = viewportScrollElementRef.current
    if (!currentViewport) return

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = currentViewport
      if (scrollHeight - scrollTop - clientHeight < SCROLL_THRESHOLD) {
        if (visibleCount < icons.length) {
          carregarMaisIcones()
        }
      }
    }

    currentViewport.addEventListener('scroll', handleScroll)
    return () => {
      currentViewport.removeEventListener('scroll', handleScroll)
    }
  }, [carregarMaisIcones, visibleCount, icons.length])

  return (
    <ScrollArea ref={rootScrollAreaRef} className={cn('w-full', heightClassName)}>
      <div className="p-2 grid grid-cols-5 sm:grid-cols-9 gap-1">
        {iconesAtuais.map((nomeDoIcone) => (
          <div
            key={nomeDoIcone}
            className={cn(
              'flex flex-col items-center justify-center text-center p-2 rounded-sm hover:bg-accent cursor-pointer group',
              selectedIcon === nomeDoIcone && 'bg-accent text-accent-foreground ring-2 ring-primary',
            )}
            title={nomeDoIcone}
            onClick={() => onIconSelect(nomeDoIcone)}
            role="button" // Adiciona semântica
            tabIndex={0} // Permite foco
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onIconSelect(nomeDoIcone)}}
          >
            <DynamicIcon
              name={nomeDoIcone}
              className={cn(
                'group-hover:scale-110 transition-transform',
                selectedIcon === nomeDoIcone ? 'text-primary' : 'text-accent-foreground',
              )}
              size={16}
            />
          </div>
        ))}
      </div>
      <ScrollBar orientation="vertical" />
    </ScrollArea>
  )
}