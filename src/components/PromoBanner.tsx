import { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, type AnimationPlaybackControls, type MotionValue, type PanInfo } from 'framer-motion'
import { ChevronDoubleRightIcon } from '@heroicons/react/24/outline'
import prod2 from '../assets/Prod2.png'
import prod3 from '../assets/Prod3.png'

// Replace `image` with your exported banner art from Figma when you have it.
const slides = [
  { heading: 'NEW ARRIVALS', title: 'PHYSICAL EDUCATION UNIFORM', cta: 'GET 30% OFF', note: 'Limited time offer. Visit Panika to buy!', image: prod3 },
  { heading: 'NEW ARRIVALS', title: 'MSUN VARSITY JACKETS', cta: 'SEE DETAILS', note: 'Now available at Panika Hub.', image: prod2 },
  { heading: 'STAY WARM', title: 'UNIVERSITY MERCHANDISE', cta: 'BROWSE ITEMS', note: 'Check stock online before you visit.', image: prod2 },
]

const COUNT = slides.length
// Endless loop trick: the track is [copy of last, ...slides, copy of first].
// When the slide-in animation finishes on a copy, we jump (invisibly) to the real slide it looks like.
const TRACK = [slides[COUNT - 1], ...slides, slides[0]]

const AUTO_MS = 4500
const SWIPE_DISTANCE = 50 // px dragged to count as a swipe
const SWIPE_SPEED = 400 // px/s, so a quick flick also counts
const WHEEL_DISTANCE = 60 // trackpad scroll needed for one slide
const WHEEL_COOLDOWN_MS = 600 // ignore the rest of one long trackpad swipe
const SLIDE_ANIMATION = { type: 'tween', duration: 0.35, ease: 'easeOut' } as const

// Slide the track to track-position `pos`; if that is a copy, jump to the matching real slide afterwards.
function glide(x: MotionValue<number>, pos: number, width: number, setPos: (p: number) => void): AnimationPlaybackControls {
  return animate(x, -pos * width, {
    ...SLIDE_ANIMATION,
    onComplete: () => {
      if (pos === 0) {
        x.jump(-COUNT * width)
        setPos(COUNT)
      } else if (pos === COUNT + 1) {
        x.jump(-width)
        setPos(1)
      }
    },
  })
}

export default function PromoBanner() {
  const frameRef = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<AnimationPlaybackControls | null>(null)
  const x = useMotionValue(0)
  const [pos, setPos] = useState(1) // position in TRACK (1 = first real slide)
  const [width, setWidth] = useState(0)
  const [dragging, setDragging] = useState(false)

  const current = (pos - 1 + COUNT) % COUNT // which real slide is showing (for the dots)

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const update = () => setWidth(el.clientWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Move the track whenever the position changes (swipe, dot tap, or auto-advance).
  useEffect(() => {
    controlsRef.current = glide(x, pos, width, setPos)
    return () => controlsRef.current?.stop()
  }, [pos, width, x])

  // Two-finger swipe on a laptop trackpad (or a sideways mouse wheel). These are scroll events, not drags.
  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    let total = 0
    let lastEvent = 0
    let lockedUntil = 0
    function onWheel(e: WheelEvent) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return // vertical scroll: let the page scroll
      e.preventDefault() // also stops the browser's swipe-to-go-back gesture
      const now = performance.now()
      if (now < lockedUntil) return
      if (now - lastEvent > 150) total = 0
      lastEvent = now
      total += e.deltaX
      if (Math.abs(total) < WHEEL_DISTANCE) return
      const step = total > 0 ? 1 : -1
      total = 0
      lockedUntil = now + WHEEL_COOLDOWN_MS
      setPos((p) => Math.min(Math.max(p + step, 0), COUNT + 1))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  // Auto-advance, but not while the user is dragging.
  useEffect(() => {
    if (dragging) return
    const t = setTimeout(() => setPos((p) => Math.min(p + 1, COUNT + 1)), AUTO_MS)
    return () => clearTimeout(t)
  }, [pos, dragging])

  function handleDragStart() {
    setDragging(true)
    controlsRef.current?.stop()
    // Grabbed while still sliding onto a copy: move to the identical real slide, no visual change.
    if (pos === 0) {
      x.set(x.get() - COUNT * width)
      setPos(COUNT)
    } else if (pos === COUNT + 1) {
      x.set(x.get() + COUNT * width)
      setPos(1)
    }
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    setDragging(false)
    let step = 0
    if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_SPEED) step = 1 // swipe left  -> next
    else if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_SPEED) step = -1 // swipe right -> back
    const next = Math.min(Math.max(pos + step, 0), COUNT + 1)
    controlsRef.current = glide(x, next, width, setPos)
    setPos(next)
  }

  return (
    <section aria-label="Promotions" className="relative rounded-3xl bg-navy text-white shadow-xl">
      <div ref={frameRef} className="overflow-hidden rounded-3xl">
        <motion.div
          style={{ x }}
          drag="x"
          dragConstraints={{ left: -(COUNT + 1) * width, right: 0 }}
          dragElastic={0.1}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          className="flex cursor-grab active:cursor-grabbing"
        >
          {TRACK.map((s, i) => (
            <div key={i} aria-hidden={i !== pos} className="flex w-full shrink-0 items-center gap-2 px-5 pb-7 pt-4">
              <div className="flex-1">
                <p className="text-lg font-extrabold leading-tight">{s.heading}</p>
                <p className="mt-1 text-[13px] font-extrabold leading-tight text-gold">{s.title}</p>
                <button tabIndex={i === pos ? 0 : -1} className="mt-3 flex items-center gap-2 rounded-full border border-white px-4 py-1.5 text-xs font-bold">
                  {s.cta}
                  <ChevronDoubleRightIcon className="h-3 w-3" />
                </button>
                <p className="mt-3 text-[9px] font-semibold text-white/80">{s.note}</p>
              </div>
              <img src={s.image} alt="" draggable={false} className="h-28 w-28 shrink-0 select-none object-contain" />
            </div>
          ))}
        </motion.div>
      </div>

      <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setPos(i + 1)}
            aria-label={`Show promotion ${i + 1}`}
            aria-current={i === current}
            className={`h-1.5 rounded-full transition-all ${i === current ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`}
          />
        ))}
      </div>
    </section>
  )
}