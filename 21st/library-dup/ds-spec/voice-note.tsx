'use client'

import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import type { PointerEvent, Ref, SVGProps } from 'react'
import { AnimatePresence, motion } from 'motion/react'

export type SpokenWord = { word: string; at: number }
export type VoiceNoteHandle = { play(): void; pause(): void; seek(seconds: number): void; speed(rate: number): void; transcript(open: boolean): void }

export type VoiceNoteProps = {
  words: SpokenWord[]
  duration: number
  src?: string
  peaks?: number[]
  defaultTranscript?: boolean
  ref?: Ref<VoiceNoteHandle>
}

const COLS = 38
const ROWS = 7
const RATES = [1, 1.5, 2]
const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

const EASE = [0.2, 0.9, 0.25, 1] as const
const SMOOTH = { type: 'spring', bounce: 0, duration: 0.36 } as const
const SNAPPY = { type: 'spring', stiffness: 560, damping: 42, mass: 0.6 } as const
const PRESS = { scale: 0.97 }

const FOCUS = 'outline-none focus-visible:ring-2 focus-visible:ring-ring'
const CAPTION = 'text-[12px] leading-4'
const FOOTNOTE = 'text-[13px] leading-[18px]'
const CALLOUT = 'text-[14px] tracking-[-0.003em]'
const INK_2 = 'text-[color-mix(in_oklch,var(--color-foreground)_72%,transparent)]'
const FILL = 'bg-[color-mix(in_oklch,var(--color-foreground)_5.5%,var(--color-card))]'
const FILL_HOVER = 'hover:bg-[color-mix(in_oklch,var(--color-foreground)_5.5%,var(--color-card))]'
const FILL_3_HOVER = 'hover:bg-[color-mix(in_oklch,var(--color-foreground)_9%,var(--color-card))]'
const RAISED =
  'shadow-[0_0_0_1px_rgb(0_0_0/.07),0_1px_2px_rgb(0_0_0/.06),0_2px_6px_-2px_rgb(0_0_0/.05)] [.dark_&]:shadow-[inset_0_1px_0_rgb(255_255_255/.05),0_0_0_1px_rgb(255_255_255/.145),0_1px_2px_rgb(0_0_0/.5)]'
const COARSE_HIT = "[@media(pointer:coarse)]:before:absolute [@media(pointer:coarse)]:before:-inset-x-1 [@media(pointer:coarse)]:before:-inset-y-1.5 [@media(pointer:coarse)]:before:content-['']"

export function VoiceNote({ words, duration, src, peaks: given, defaultTranscript = true, ref }: VoiceNoteProps) {
  const [t, setT] = useState(0)
  const head = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState(1)
  const [reading, setReading] = useState(defaultTranscript)
  const audio = useRef<HTMLAudioElement | null>(null)
  const wave = useRef<HTMLDivElement>(null)
  const scrubbing = useRef(false)

  const peaks = useMemo(() => {
    if (given) return Array.from({ length: COLS }, (_, c) => given[Math.floor((c / COLS) * given.length)] ?? 0)
    return Array.from({ length: COLS }, (_, c) => {
      const at = ((c + 0.5) / COLS) * duration
      const w = words.findLast((x) => x.at <= at)
      const next = words.find((x) => x.at > at)
      const gap = next && w ? next.at - w.at : 1
      const into = w ? at - w.at : 9
      const voiced = into < Math.min(0.42, gap * 0.85)
      return voiced ? 0.2 + 0.8 * Math.abs(Math.sin(c * 2.3 + w!.word.length) * Math.cos(c * 0.7)) : 0.04
    })
  }, [given, duration, words])

  useEffect(() => {
    if (!src) return
    const a = new Audio(src)
    audio.current = a
    a.onended = () => setPlaying(false)
    return () => {
      a.pause()
      audio.current = null
    }
  }, [src])

  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      if (!scrubbing.current) {
        const next = Math.min(duration, audio.current ? audio.current.currentTime : head.current + dt * rate)
        head.current = next
        setT(next)
        if (next >= duration) setPlaying(false)
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [playing, rate, duration])

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = rate
  }, [rate])

  const play = () => {
    const from = t >= duration ? 0 : t
    head.current = from
    setT(from)
    if (audio.current) {
      audio.current.currentTime = from
      audio.current.play().catch(() => {})
    }
    setPlaying(true)
  }
  const pause = () => {
    audio.current?.pause()
    setPlaying(false)
  }
  const seek = (s: number) => {
    const to = Math.max(0, Math.min(duration, s))
    if (audio.current) audio.current.currentTime = to
    head.current = to
    setT(to)
  }
  const cycle = () => setRate((r) => RATES[(RATES.indexOf(r) + 1) % RATES.length])

  useImperativeHandle(ref, () => ({ play, pause, seek, speed: setRate, transcript: setReading }))

  const scrubTo = (e: PointerEvent) => {
    const r = wave.current!.getBoundingClientRect()
    seek(((e.clientX - r.left) / r.width) * duration)
  }

  const played = t / duration
  const spoken = words.findLastIndex((w) => w.at <= t + 0.05)
  return (
    <div className={`w-[384px] max-w-full rounded-[22px] bg-card p-3 text-foreground ${RAISED}`}>
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          aria-label={playing ? 'Pause' : 'Play'}
          whileTap={PRESS}
          onClick={playing ? pause : play}
          className={`${FOCUS} flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground text-card`}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={playing ? 'pause' : 'play'} className="flex" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={SNAPPY}>
              {playing ? <Pause size={15} /> : <Play size={15} className="translate-x-px" />}
            </motion.span>
          </AnimatePresence>
        </motion.button>

        <div
          ref={wave}
          role="slider"
          tabIndex={0}
          aria-label="Position"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(t)}
          aria-valuetext={`${time(t)} of ${time(duration)}`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') seek(t + 2)
            else if (e.key === 'ArrowLeft') seek(t - 2)
            else return
            e.preventDefault()
          }}
          onPointerDown={(e) => {
            ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
            scrubbing.current = true
            scrubTo(e)
          }}
          onPointerMove={(e) => scrubbing.current && scrubTo(e)}
          onPointerUp={() => (scrubbing.current = false)}
          onPointerCancel={() => (scrubbing.current = false)}
          className={`${FOCUS} grid h-9 min-w-0 flex-1 cursor-pointer touch-pan-y content-center items-center justify-between gap-y-[1.5px] rounded-[6px]`}
          style={{ gridTemplateColumns: `repeat(${COLS}, 3px)`, gridTemplateRows: `repeat(${ROWS}, 3px)`, gridAutoFlow: 'column' }}
        >
          {peaks.flatMap((p, c) => {
            const reach = p < 0.08 ? 0 : p < 0.35 ? 1 : p < 0.65 ? 2 : 3
            const done = (c + 0.5) / COLS <= played
            return Array.from({ length: ROWS }, (_, r) => {
              const lit = Math.abs(r - 3) <= reach
              return <span key={`${c}-${r}`} className="size-[3px] rounded-full bg-foreground transition-opacity duration-150" style={{ opacity: lit ? (done ? 1 : 0.28) : 0.07 }} />
            })
          })}
        </div>

        <p className={`flex w-[74px] shrink-0 justify-end tabular-nums ${FOOTNOTE}`}>
          <RollingText text={time(t)} className="text-foreground" />
          <span className="text-muted-foreground">&nbsp;/ {time(duration)}</span>
        </p>
      </div>

      <div className="mt-2 flex items-center gap-1 pl-[52px]">
        <motion.button
          type="button"
          whileTap={PRESS}
          onClick={cycle}
          aria-label={`Speed ${rate}×`}
          className={`${FOCUS} relative flex h-6 items-center rounded-full px-2 ${FILL} ${COARSE_HIT} ${CAPTION} font-medium text-foreground transition-colors ${FILL_3_HOVER}`}
        >
          <RollingText text={`${rate}×`} />
        </motion.button>
        <button
          type="button"
          onClick={() => setReading((o) => !o)}
          aria-expanded={reading}
          className={`${FOCUS} relative flex h-6 items-center gap-1 rounded-full px-2 ${COARSE_HIT} ${CAPTION} font-medium ${INK_2} transition-colors ${FILL_HOVER} hover:text-foreground`}
        >
          Transcript
          <motion.span className="flex" animate={{ rotate: reading ? 180 : 0 }} transition={SNAPPY}>
            <ChevronDown size={12} />
          </motion.span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {reading && (
          <motion.div className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ height: SMOOTH, opacity: { duration: 0.2, ease: EASE } }}>
            <p className={`px-[52px] pb-1.5 pr-3 pt-2.5 ${CALLOUT} leading-[22px]`}>
              {words.map((w, i) => (
                <span key={i} className={`transition-colors duration-200 ${i <= spoken ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {i > 0 && ' '}
                  {w.word}
                </span>
              ))}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const ROLL = { type: 'spring', stiffness: 380, damping: 34, mass: 0.8 } as const

function RollingText({ text, className = '' }: { text: string; className?: string }) {
  const chars = [...text]
  return (
    <span className={`relative inline-flex tabular-nums ${className}`} style={{ lineHeight: '1.25em', height: '1.25em' }}>
      <span className="sr-only">{text}</span>
      {chars.map((c, i) => {
        const key = chars.length - i
        return /\d/.test(c) ? (
          <Digit key={key} d={+c} />
        ) : (
          <span key={`${key}${c}`} aria-hidden className="whitespace-pre">
            {c}
          </span>
        )
      })}
    </span>
  )
}

function Digit({ d }: { d: number }) {
  return (
    <span aria-hidden className="relative inline-block overflow-hidden" style={{ height: '1.25em', width: '1ch' }}>
      <motion.span className="absolute inset-x-0 top-0 flex flex-col items-center" initial={false} animate={{ y: `${-d * 10}%` }} transition={ROLL}>
        {Array.from({ length: 10 }, (_, n) => (
          <span key={n} className="block" style={{ height: '1.25em' }}>
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  )
}

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function Icon({ size = 20, children, ...rest }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...rest}>
      {children}
    </svg>
  )
}

const Play = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 5.8v12.4l9.6-6.2z" fill="currentColor" />
  </Icon>
)

const Pause = (p: IconProps) => (
  <Icon {...p}>
    <rect x="6" y="5" width="4" height="14" rx="1.6" fill="currentColor" stroke="none" />
    <rect x="14" y="5" width="4" height="14" rx="1.6" fill="currentColor" stroke="none" />
  </Icon>
)

const ChevronDown = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6.5 9.5 12 15l5.5-5.5" />
  </Icon>
)

