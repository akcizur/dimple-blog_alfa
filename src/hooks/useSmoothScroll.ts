import { useCallback, useEffect, useRef } from 'react'
import LocomotiveScroll from 'locomotive-scroll'
import 'locomotive-scroll/dist/locomotive-scroll.css'

type ScrollInstance = InstanceType<typeof LocomotiveScroll>

/**
 * Smooth desktop wheel scrolling with native touch scrolling.
 * App-owned route/history restoration is sent through this instance so its
 * internal position never drifts from window.scrollY.
 */
export function useSmoothScroll() {
  const instanceRef = useRef<ScrollInstance | null>(null)

  useEffect(() => {
    const instance = new LocomotiveScroll({
      lenisOptions: {
        smoothWheel: true,
        lerp: 0.085,
        syncTouch: false,
        respectReducedMotion: true,
        anchors: false,
        stopInertiaOnNavigate: true,
      },
    })

    instanceRef.current = instance

    return () => {
      instance.destroy()
      if (instanceRef.current === instance) instanceRef.current = null
    }
  }, [])

  const scrollTo = useCallback((position: number) => {
    const target = Number.isFinite(position) ? Math.max(0, position) : 0
    const instance = instanceRef.current

    if (instance) {
      // Route content can change height in the same commit; refresh bounds
      // before restoring a history position from the previous listing.
      instance.resize()
      instance.scrollTo(target, { immediate: true, force: true })
      return
    }

    window.scrollTo(0, target)
  }, [])

  return { scrollTo }
}
