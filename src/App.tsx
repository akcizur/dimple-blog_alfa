import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { flushSync } from 'react-dom'
import {
  ArrowLeft,
  Check,
  Globe2,
  Mail,
  Moon,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react'
import { PostPage } from './components/PostPage'
import { PostCard } from './components/PostCard'
import { posts } from './data/posts'
import { VIEW_MODE_ORDER, VIEW_MODES, type ViewMode } from './config/viewModes'
import { usePreferences } from './hooks/usePreferences'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import { MOTION, SPATIAL_MOTION, motionDirector, type MotionHandle } from './motion'

function normalizeSearchValue(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

export default function App() {
  const { preferences, updatePreference } = usePreferences()
  const { scrollTo: scrollToPosition } = useSmoothScroll()
  const [searchOpen, setSearchOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const settingsButtonRef = useRef<HTMLButtonElement>(null)
  const settingsPanelRef = useRef<HTMLDivElement>(null)
  const settingsIconRef = useRef<HTMLSpanElement>(null)
  const layoutIconRef = useRef<HTMLSpanElement>(null)
  const themeIconRef = useRef<HTMLSpanElement>(null)
  const searchIconRef = useRef<HTMLSpanElement>(null)
  const previousViewModeRef = useRef(preferences.viewMode)
  const previousThemeRef = useRef(preferences.theme)
  const previousSearchOpenRef = useRef(searchOpen)
  const previousSettingsOpenRef = useRef(settingsOpen)
  const layoutSnapshotRef = useRef<{
    scrollY: number
    anchorPostId: string | null
    anchorTop: number | null
    positions: Map<string, { left: number; top: number; width: number; height: number }>
    nativeTransition: boolean
  } | null>(null)
  const layoutTransitionLockRef = useRef(false)
  const transitionLockRef = useRef(false)
  const queuedNavigationRef = useRef<{
    postId: number | null
    direction: 'forward' | 'back'
    restoreScrollY: number
  } | null>(null)
  const [selectedPostId, setSelectedPostId] = useState<number | null>(() => {
    const value = new URLSearchParams(window.location.search).get('post')
    const id = value ? Number(value) : NaN
    return Number.isInteger(id) && id > 0 ? id : null
  })

  const pageRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  const selectedPostIdRef = useRef(selectedPostId)
  const navigationTargetRef = useRef(selectedPostId)
  const historyIndexRef = useRef(0)
  const historyBackPendingRef = useRef(false)
  const transitionIdRef = useRef(0)
  const activePageAnimationsRef = useRef<MotionHandle[]>([])
  const cursorFrameRef = useRef<number | null>(null)
  const cursorPointRef = useRef({ x: 0, y: 0 })
  const cursorEventTargetRef = useRef<Element | null>(null)
  const activeCursorTargetRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    return () => {
      if (cursorFrameRef.current !== null) {
        window.cancelAnimationFrame(cursorFrameRef.current)
      }
      releaseCursorTarget()
    }
  }, [])

  useEffect(() => {
    if (!preferences.spatialMode) {
      releaseCursorTarget()
      const app = pageRef.current?.closest<HTMLElement>('.app')
      app?.style.removeProperty('--spatial-light-x')
      app?.style.removeProperty('--spatial-light-y')
      app?.style.removeProperty('--spatial-light-alpha')
    }
  }, [preferences.spatialMode])


  function clearActivePageTransition() {
    activePageAnimationsRef.current.forEach(animation => animation.cancel())
    activePageAnimationsRef.current = []
    motionDirector.endRoute()

    pageRef.current?.classList.remove('is-route-transitioning')
    headerRef.current?.classList.remove('is-route-transitioning')

    if (pageRef.current) {
      pageRef.current.style.visibility = ''
      pageRef.current.style.pointerEvents = ''
      pageRef.current.style.opacity = ''
      pageRef.current.style.transform = ''
      pageRef.current.style.filter = ''
      pageRef.current.style.transformOrigin = ''
      pageRef.current.style.willChange = ''
    }
  }

  async function transitionToPost(
    nextPostId: number | null,
    direction: 'forward' | 'back',
    restoreScrollY = 0,
  ) {
    if (transitionLockRef.current) {
      queuedNavigationRef.current = {
        postId: nextPostId,
        direction,
        restoreScrollY,
      }
      navigationTargetRef.current = nextPostId
      return
    }

    if (nextPostId === navigationTargetRef.current) return

    transitionLockRef.current = true
    const transitionId = ++transitionIdRef.current
    navigationTargetRef.current = nextPostId
    const page = pageRef.current
    const reduceMotion = motionDirector.prefersReducedMotion()
    const pageMotion = preferences.spatialMode ? SPATIAL_MOTION.page : MOTION.page

    try {
      if (!page || typeof page.animate !== 'function' || reduceMotion) {
        flushSync(() => {
          selectedPostIdRef.current = nextPostId
          setSelectedPostId(nextPostId)
        })
        scrollToPosition(nextPostId === null ? restoreScrollY : 0)
        return
      }

      // Lock the motion runtime before touching the page. This cancels any
      // running control motion and prevents another channel from starting.
      motionDirector.beginRoute()
      page.classList.add('is-route-transitioning')
      headerRef.current?.classList.add('is-route-transitioning')
      page.style.pointerEvents = 'none'
      page.style.willChange = 'transform'

      // A cinematic page move: directional travel, restrained perspective,
      // shallow depth, and a focus pull. Exit and entrance remain strictly serial.
      const outgoingX = direction === 'forward'
        ? -pageMotion.distance
        : pageMotion.distance
      const incomingX = -outgoingX
      const outgoingRotation = direction === 'forward'
        ? -pageMotion.rotation
        : pageMotion.rotation
      const incomingRotation = -outgoingRotation
      const makeTravelPose = (x: number, rotation: number) =>
        'translate3d(' + x + 'px, ' + pageMotion.lift + 'px, -' + pageMotion.depth + 'px) ' +
        'rotateY(' + rotation + 'deg) scale(' + pageMotion.scale + ')'
      const outgoingPose = makeTravelPose(outgoingX, outgoingRotation)
      const incomingPose = makeTravelPose(incomingX, incomingRotation)
      const softFocus = 'blur(' + pageMotion.blur + 'px)'

      page.style.transformOrigin = 'center 48%'
      const outgoingMotion = motionDirector.play({
        channel: 'route',
        element: page,
        keyframes: [
          { transform: 'translate3d(0, 0, 0) rotateY(0deg) scale(1)', opacity: 1, filter: 'blur(0px)' },
          { transform: outgoingPose, opacity: 0, filter: softFocus },
        ],
        timing: pageMotion.exit,
      })
      activePageAnimationsRef.current = [outgoingMotion]
      if (!(await outgoingMotion.finished)) throw new Error('Page exit motion was cancelled')
      if (transitionId !== transitionIdRef.current) return

      // Pin every animated property before canceling WAAPI, preventing a frame
      // jump while the old route is replaced in the hidden wrapper.
      page.style.transform = outgoingPose
      page.style.opacity = '0'
      page.style.filter = softFocus
      outgoingMotion.cancel()
      activePageAnimationsRef.current = []
      page.style.visibility = 'hidden'

      flushSync(() => {
        selectedPostIdRef.current = nextPostId
        setSelectedPostId(nextPostId)
      })
      scrollToPosition(nextPostId === null ? restoreScrollY : 0)

      // Prepare the incoming page at the opposite edge and at shallow depth.
      page.style.transform = incomingPose
      page.style.opacity = '0'
      page.style.filter = softFocus
      page.style.visibility = ''
      const incomingMotion = motionDirector.play({
        channel: 'route',
        element: page,
        keyframes: [
          { transform: incomingPose, opacity: 0, filter: softFocus },
          { transform: 'translate3d(0, 0, 0) rotateY(0deg) scale(1)', opacity: 1, filter: 'blur(0px)' },
        ],
        timing: pageMotion.enter,
      })
      activePageAnimationsRef.current = [incomingMotion]
      if (!(await incomingMotion.finished)) throw new Error('Page entrance motion was cancelled')
      if (transitionId !== transitionIdRef.current) return

      // Remove the WAAPI effect only after the exact resting pose is pinned.
      page.style.transform = 'none'
      page.style.opacity = ''
      page.style.filter = ''
      incomingMotion.cancel()
      activePageAnimationsRef.current = []
    } catch {
      // Recover visibly and deterministically if an animation is interrupted.
      if (transitionId === transitionIdRef.current) {
        flushSync(() => {
          selectedPostIdRef.current = nextPostId
          navigationTargetRef.current = nextPostId
          setSelectedPostId(nextPostId)
        })
        scrollToPosition(nextPostId === null ? restoreScrollY : 0)
      }
    } finally {
      if (transitionId === transitionIdRef.current) {
        clearActivePageTransition()
        transitionLockRef.current = false

        const queued = queuedNavigationRef.current
        queuedNavigationRef.current = null
        if (queued && queued.postId !== selectedPostIdRef.current) {
          // The queue stores the newest target; reset the guard to the page
          // that is now rendered so the queued transition can actually start.
          navigationTargetRef.current = selectedPostIdRef.current
          void transitionToPost(queued.postId, queued.direction, queued.restoreScrollY)
        } else {
          navigationTargetRef.current = selectedPostIdRef.current
        }
      }
    }
  }

  function releaseCursorTarget() {
    const target = activeCursorTargetRef.current
    if (!target) return

    target.removeAttribute('data-cursor-near')
    target.style.removeProperty('--cursor-proximity')
    target.style.removeProperty('--cursor-pull-x')
    target.style.removeProperty('--cursor-pull-y')
    target.style.removeProperty('--spatial-tilt-x')
    target.style.removeProperty('--spatial-tilt-y')
    activeCursorTargetRef.current = null
  }

  function handleAppPointerLeave() {
    const app = pageRef.current?.closest<HTMLElement>('.app')
    app?.style.setProperty('--spatial-light-alpha', '0')
    if (cursorFrameRef.current !== null) {
      window.cancelAnimationFrame(cursorFrameRef.current)
      cursorFrameRef.current = null
    }
    releaseCursorTarget()
  }

  function handleGlowPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return

    cursorPointRef.current = { x: event.clientX, y: event.clientY }
    cursorEventTargetRef.current = event.target instanceof Element ? event.target : null
    if (cursorFrameRef.current !== null) return

    cursorFrameRef.current = window.requestAnimationFrame(() => {
      cursorFrameRef.current = null
      const { x, y } = cursorPointRef.current
      const app = pageRef.current?.closest<HTMLElement>('.app')
      if (!app) {
        releaseCursorTarget()
        return
      }

      if (preferences.spatialMode && !motionDirector.prefersReducedMotion()) {
        app.style.setProperty('--spatial-light-x', x.toFixed(1) + 'px')
        app.style.setProperty('--spatial-light-y', y.toFixed(1) + 'px')
        app.style.setProperty('--spatial-light-alpha', '.18')
      }

      const eventTarget = cursorEventTargetRef.current
      const directTarget = eventTarget?.closest<HTMLElement>(
        '[data-glow="true"], [data-cursor-object="true"]',
      )
      let target = directTarget && app.contains(directTarget) ? directTarget : null
      let nearestDistance = 0

      // When the pointer is just outside a control, gently engage only the
      // nearest object. This avoids activating a whole row of nearby cards.
      if (!target) {
        let closestDistance = 64
        const candidates = app.querySelectorAll<HTMLElement>(
          '[data-glow="true"], [data-cursor-object="true"]',
        )

        for (const candidate of candidates) {
          if (candidate.getClientRects().length === 0 || candidate.closest('[aria-hidden="true"]')) continue

          const bounds = candidate.getBoundingClientRect()
          if (bounds.width === 0 || bounds.height === 0) continue

          const nearestX = Math.min(Math.max(x, bounds.left), bounds.right)
          const nearestY = Math.min(Math.max(y, bounds.top), bounds.bottom)
          const distance = Math.hypot(x - nearestX, y - nearestY)
          if (distance < closestDistance) {
            closestDistance = distance
            nearestDistance = distance
            target = candidate
          }
        }
      }

      if (!target) {
        releaseCursorTarget()
        return
      }

      if (activeCursorTargetRef.current !== target) releaseCursorTarget()

      const bounds = target.getBoundingClientRect()
      const localX = Math.min(Math.max(x - bounds.left, 0), bounds.width)
      const localY = Math.min(Math.max(y - bounds.top, 0), bounds.height)
      const proximity = target === directTarget
        ? 1
        : Math.max(0, 1 - nearestDistance / 64)

      // A sub-pixel magnetic pull makes the surface acknowledge the pointer
      // without changing its layout or competing with existing transitions.
      const offsetX = x - (bounds.left + bounds.width / 2)
      const offsetY = y - (bounds.top + bounds.height / 2)
      const pullLimit = target.matches('.post-link') ? .8 : .55
      const pullX = Math.max(-1, Math.min(1, offsetX / Math.max(bounds.width * .42, 18))) * pullLimit * proximity
      const pullY = Math.max(-1, Math.min(1, offsetY / Math.max(bounds.height * .42, 18))) * pullLimit * proximity

      target.setAttribute('data-cursor-near', 'true')
      target.style.setProperty('--cursor-proximity', proximity.toFixed(3))
      target.style.setProperty('--cursor-pull-x', pullX.toFixed(2) + 'px')
      target.style.setProperty('--cursor-pull-y', pullY.toFixed(2) + 'px')
      target.style.setProperty('--glow-x', localX.toFixed(1) + 'px')
      target.style.setProperty('--glow-y', localY.toFixed(1) + 'px')

      if (preferences.spatialMode && target.matches('.post-link')) {
        const normalizedX = localX / Math.max(bounds.width, 1)
        const normalizedY = localY / Math.max(bounds.height, 1)
        const tiltX = Math.max(-2.2, Math.min(2.2, (0.5 - normalizedY) * 4.4 * proximity))
        const tiltY = Math.max(-2.2, Math.min(2.2, (normalizedX - 0.5) * 4.4 * proximity))
        target.style.setProperty('--spatial-tilt-x', tiltX.toFixed(2) + 'deg')
        target.style.setProperty('--spatial-tilt-y', tiltY.toFixed(2) + 'deg')
      } else {
        target.style.removeProperty('--spatial-tilt-x')
        target.style.removeProperty('--spatial-tilt-y')
      }

      activeCursorTargetRef.current = target
    })
  }

  function handleAppClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) return

    const target = event.target
    if (!(target instanceof Element)) return

    const link = target.closest<HTMLAnchorElement>('a[href]')
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return

    const destination = new URL(link.href, window.location.href)
    if (
      destination.origin !== window.location.origin ||
      destination.pathname !== window.location.pathname
    ) return

    const value = destination.searchParams.get('post')
    const id = value ? Number(value) : NaN
    const nextPostId = Number.isInteger(id) && id > 0 ? id : null

    // Do not mutate browser history while a page swap is in flight.
    // Popstate is queued separately, but in-app clicks are ignored until idle.
    if (transitionLockRef.current) {
      event.preventDefault()
      return
    }

    if (nextPostId === navigationTargetRef.current) {
      event.preventDefault()
      return
    }

    // The article's own Back link should use the real previous history entry,
    // so it gets the same reverse transition as the browser Back button.
    if (link.classList.contains('back-link') && nextPostId === null) {
      event.preventDefault()

      // Prevent a rapid double-click from traversing two history entries.
      if (historyBackPendingRef.current) return

      if (historyIndexRef.current > 0) {
        historyBackPendingRef.current = true
        window.history.back()
      } else {
        // A post opened from an external link has no in-app list entry behind
        // it. Replace the current URL instead of pushing another entry, so the
        // browser Back button does not reopen the same article.
        const currentState = window.history.state ?? {}
        window.history.replaceState(
          { ...currentState, __kaapHistoryIndex: historyIndexRef.current },
          '',
          destination.pathname + destination.search + destination.hash,
        )
        void transitionToPost(null, 'back', 0)
      }
      return
    }

    setSearchOpen(false)
    setSettingsOpen(false)
    event.preventDefault()
    const currentState = window.history.state ?? {}
    window.history.replaceState(
      {
        ...currentState,
        __kaapHistoryIndex: historyIndexRef.current,
        __kaapScrollY: window.scrollY,
      },
      '',
      window.location.href,
    )

    const nextHistoryIndex = historyIndexRef.current + 1
    window.history.pushState(
      { ...currentState, __kaapHistoryIndex: nextHistoryIndex, __kaapScrollY: 0 },
      '',
      destination.pathname + destination.search + destination.hash,
    )
    historyIndexRef.current = nextHistoryIndex

    void transitionToPost(nextPostId, 'forward', 0)
  }

  const { theme, viewMode } = preferences

  const selectedPost = selectedPostId
    ? posts.find(post => post.id === selectedPostId)
    : undefined

  useEffect(() => {
    document.title = selectedPost?.seoTitle ?? 'Dimple | Independent writing'
    const descriptionTag = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (descriptionTag) descriptionTag.content = selectedPost?.excerpt ??
      'Dimple is an independent editorial space for writing about craft, ideas, and the work.'
  }, [selectedPost])

  const filteredPosts = useMemo(() => {
    const query = normalizeSearchValue(searchQuery.trim())
    if (!query) return posts

    return posts.filter(post =>
      [post.title, post.excerpt, post.category, post.date, ...post.tags, post.content]
        .some(value => normalizeSearchValue(value).includes(query)),
    )
  }, [searchQuery])

  useLayoutEffect(() => {
    const snapshot = layoutSnapshotRef.current
    if (!snapshot) return
    layoutSnapshotRef.current = null

    // Keep the same article at the same viewport coordinate after the new
    // layout has committed. This prevents a grid/list height change from
    // pulling the reader to a different part of the page.
    if (snapshot.anchorPostId !== null && snapshot.anchorTop !== null) {
      const anchor = pageRef.current?.querySelector<HTMLElement>(
        '.posts .post-link[data-post-id="' + snapshot.anchorPostId + '"]',
      )
      const anchorBounds = anchor?.getBoundingClientRect()
      if (anchorBounds) {
        const correctedScrollY = Math.max(
          0,
          snapshot.scrollY + anchorBounds.top - snapshot.anchorTop,
        )
        if (Math.abs(correctedScrollY - window.scrollY) > 1) {
          scrollToPosition(correctedScrollY)
        }
      }
    }

    // Native shared-element transitions move stable article identities between
    // layouts. Older browsers use a measured FLIP fallback on visible cards.
    if (snapshot.nativeTransition) return
    if (motionDirector.prefersReducedMotion()) {
      layoutTransitionLockRef.current = false
      return
    }

    const page = pageRef.current
    if (!page) {
      layoutTransitionLockRef.current = false
      return
    }

    const animations: Animation[] = []
    const links = page.querySelectorAll<HTMLElement>('.posts .post-link[data-post-id]')
    for (const link of links) {
      const id = link.dataset.postId
      if (!id) continue
      const first = snapshot.positions.get(id)
      if (!first) continue

      const last = link.getBoundingClientRect()
      if (last.bottom <= 0 || last.top >= window.innerHeight) continue

      const dx = first.left - last.left
      const dy = first.top - last.top
      const scaleX = first.width / Math.max(last.width, 1)
      const scaleY = first.height / Math.max(last.height, 1)
      if (
        Math.abs(dx) < 1 &&
        Math.abs(dy) < 1 &&
        Math.abs(scaleX - 1) < .01 &&
        Math.abs(scaleY - 1) < .01
      ) continue

      try {
        const animation = link.animate(
          [
            {
              transform: 'translate3d(' + dx + 'px, ' + dy + 'px, 0) scale(' + scaleX + ', ' + scaleY + ')',
              transformOrigin: 'top left',
            },
            {
              transform: 'translate3d(0, 0, 0) scale(1, 1)',
              transformOrigin: 'top left',
            },
          ],
          {
            duration: 480,
            easing: 'cubic-bezier(.2, .82, .2, 1)',
            fill: 'both',
          },
        )
        animations.push(animation)
      } catch {
        // A single card failing to animate must not block the new layout.
      }
    }

    if (animations.length === 0) {
      layoutTransitionLockRef.current = false
      return
    }

    page.classList.add('is-layout-transitioning')
    void Promise.all(animations.map(animation =>
      animation.finished.catch(() => undefined),
    )).then(() => {
      animations.forEach(animation => animation.cancel())
      page.classList.remove('is-layout-transitioning')
      layoutTransitionLockRef.current = false
    })
  }, [viewMode])

  useEffect(() => {
    if (previousViewModeRef.current === viewMode) return
    previousViewModeRef.current = viewMode
    const element = layoutIconRef.current
    if (!element) return
    const motion = motionDirector.play({
      channel: 'control', element,
      keyframes: [
        { opacity: .52, transform: 'translate3d(0, 2px, 0) rotate(-12deg) scale(.94)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) rotate(0) scale(1)' },
      ],
      timing: MOTION.control.icon,
    })
    return () => motion.cancel()
  }, [viewMode])

  useEffect(() => {
    if (previousThemeRef.current === preferences.theme) return
    previousThemeRef.current = preferences.theme
    const element = themeIconRef.current
    if (!element) return
    const rotation = preferences.theme === 'dark' ? -72 : 72
    const motion = motionDirector.play({
      channel: 'control', element,
      keyframes: [
        { opacity: .58, transform: 'rotate(' + rotation + 'deg) scale(.86)' },
        { opacity: 1, transform: 'rotate(0) scale(1)' },
      ],
      timing: MOTION.control.icon,
    })
    return () => motion.cancel()
  }, [preferences.theme])

  useEffect(() => {
    if (previousSearchOpenRef.current === searchOpen) return
    previousSearchOpenRef.current = searchOpen
    const element = searchIconRef.current
    if (!element) return
    const rotation = searchOpen ? 72 : -72
    const motion = motionDirector.play({
      channel: 'control', element,
      keyframes: [
        { opacity: .58, transform: 'rotate(' + rotation + 'deg) scale(.84)' },
        { opacity: 1, transform: 'rotate(0) scale(1)' },
      ],
      timing: MOTION.control.icon,
    })
    return () => motion.cancel()
  }, [searchOpen])

  useEffect(() => {
    if (previousSettingsOpenRef.current === settingsOpen) return
    previousSettingsOpenRef.current = settingsOpen
    const element = settingsIconRef.current
    if (!element) return
    const motion = motionDirector.play({
      channel: 'control',
      element,
      keyframes: [
        {
          opacity: .62,
          transform: settingsOpen ? 'rotate(-18deg) scale(.92)' : 'rotate(22deg) scale(.9)',
        },
        {
          opacity: 1,
          transform: settingsOpen ? 'rotate(32deg) scale(1)' : 'rotate(0deg) scale(1)',
        },
      ],
      timing: { duration: 280, easing: 'cubic-bezier(.2, .82, .2, 1)' },
    })
    void motion.finished.then(() => motion.cancel())
    return () => motion.cancel()
  }, [settingsOpen])

  useEffect(() => {
    // This app owns scroll restoration because each history entry stores its
    // own position. Native restoration can otherwise race the shared morph.
    const previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'

    // Store a monotonic index in each app-managed history entry so Back and
    // Forward can animate in opposite directions.
    const currentState = window.history.state ?? {}
    const currentIndex = Number.isInteger(currentState.__kaapHistoryIndex)
      ? currentState.__kaapHistoryIndex as number
      : 0

    historyIndexRef.current = currentIndex
    window.history.replaceState(
      { ...currentState, __kaapHistoryIndex: currentIndex, __kaapScrollY: window.scrollY },
      '',
      window.location.href,
    )

    const syncPost = (event: PopStateEvent) => {
      setSearchOpen(false)
      setSettingsOpen(false)
      historyBackPendingRef.current = false
      const nextIndex = Number.isInteger(event.state?.__kaapHistoryIndex)
        ? event.state.__kaapHistoryIndex as number
        : historyIndexRef.current - 1
      const direction = nextIndex < historyIndexRef.current ? 'back' : 'forward'

      historyIndexRef.current = nextIndex
      const value = new URLSearchParams(window.location.search).get('post')
      const id = value ? Number(value) : NaN
      const restoreScrollY = Number.isFinite(event.state?.__kaapScrollY)
        ? Math.max(0, Number(event.state.__kaapScrollY))
        : 0
      void transitionToPost(Number.isInteger(id) && id > 0 ? id : null, direction, restoreScrollY)
    }

    window.addEventListener('popstate', syncPost)
    return () => {
      window.removeEventListener('popstate', syncPost)
      window.history.scrollRestoration = previousScrollRestoration
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (transitionLockRef.current) return

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSettingsOpen(false)
        setSearchOpen(true)
        return
      }

      if (event.key === 'Escape') {
        if (searchOpen) {
          closeSearch()
        } else if (settingsOpen) {
          setSettingsOpen(false)
          window.requestAnimationFrame(() => settingsButtonRef.current?.focus())
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [searchOpen, settingsOpen])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])


  useEffect(() => {
    if (!settingsOpen) return

    const handleOutsidePointer = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (settingsButtonRef.current?.contains(target)) return
      if (settingsPanelRef.current?.contains(target)) return
      setSettingsOpen(false)
    }

    document.addEventListener('pointerdown', handleOutsidePointer)
    return () => document.removeEventListener('pointerdown', handleOutsidePointer)
  }, [settingsOpen])


  function closeSearch() {
    setSearchOpen(false)
    setSearchQuery('')
    window.requestAnimationFrame(() => searchButtonRef.current?.focus())
  }

  function handleSearchToggle() {
    if (transitionLockRef.current) return
    if (searchOpen) {
      closeSearch()
      return
    }
    setSettingsOpen(false)
    setSearchOpen(true)
  }

  function handleSettingsToggle() {
    if (transitionLockRef.current || selectedPostId !== null) return
    if (settingsOpen) {
      setSettingsOpen(false)
      window.requestAnimationFrame(() => settingsButtonRef.current?.focus())
      return
    }
    setSearchOpen(false)
    setSettingsOpen(true)
  }

  function handleLayoutChange(nextMode: ViewMode) {
    if (
      transitionLockRef.current ||
      layoutTransitionLockRef.current ||
      selectedPostId !== null ||
      nextMode === viewMode
    ) return

    const links = Array.from(
      pageRef.current?.querySelectorAll<HTMLElement>('.posts .post-link[data-post-id]') ?? [],
    )
    let anchorPostId: string | null = null
    let anchorTop: number | null = null
    const positions = new Map<string, { left: number; top: number; width: number; height: number }>()

    // Capture stable identities and geometry before React changes the layout.
    // The same measurements power the compatibility FLIP fallback.
    for (const link of links) {
      const id = link.dataset.postId
      if (!id) continue
      const bounds = link.getBoundingClientRect()
      positions.set(id, {
        left: bounds.left,
        top: bounds.top,
        width: bounds.width,
        height: bounds.height,
      })

      if (
        anchorPostId === null &&
        bounds.bottom > 56 &&
        bounds.top < window.innerHeight
      ) {
        anchorPostId = id
        anchorTop = bounds.top
      }
    }

    const snapshot = {
      scrollY: window.scrollY,
      anchorPostId,
      anchorTop,
      positions,
      nativeTransition: false,
    }
    layoutSnapshotRef.current = snapshot
    layoutTransitionLockRef.current = true

    const nextLayout = () => flushSync(() => updatePreference('viewMode', nextMode))
    const transitionDocument = document as Document & {
      startViewTransition?: (callback: () => void) => { finished: Promise<void> }
    }

    // View Transitions moves shared article identities without reloading.
    // The measured FLIP animation remains the fallback for older browsers.
    if (
      !motionDirector.prefersReducedMotion() &&
      typeof transitionDocument.startViewTransition === 'function'
    ) {
      snapshot.nativeTransition = true
      try {
        const transition = transitionDocument.startViewTransition(nextLayout)
        void transition.finished
          .catch(() => undefined)
          .finally(() => { layoutTransitionLockRef.current = false })
        return
      } catch {
        snapshot.nativeTransition = false
      }
    }

    updatePreference('viewMode', nextMode)
  }
  function handleThemeToggle() {
    if (transitionLockRef.current) return
    updatePreference('theme', theme === 'light' ? 'dark' : 'light')
  }

  return (
    <div className="app" onClick={handleAppClick} onPointerMove={handleGlowPointerMove} onPointerLeave={handleAppPointerLeave}>
      <header
        ref={headerRef}
        className={'site-header' + (searchOpen ? ' has-search-open' : '') + (settingsOpen ? ' has-settings-open' : '')}
      >
        <div className="header-inner">
          <div className="header-leading">
            {selectedPost ? (
              <a
                href="./"
                className="nav-button nav-back back-link"
                data-glow="true"
                aria-label="Back to posts"
                title="Back to posts"
              >
                <ArrowLeft className="ui-icon" size={16} strokeWidth={2} aria-hidden="true" />
              </a>
            ) : (
              <button
                ref={settingsButtonRef}
                type="button"
                className={'nav-button settings-toggle' + (settingsOpen ? ' is-active' : '')}
                data-glow="true"
                onClick={handleSettingsToggle}
                title={settingsOpen ? 'Close settings' : 'Settings'}
                aria-label={settingsOpen ? 'Close settings' : 'Open settings'}
                aria-expanded={settingsOpen}
                aria-controls="navbar-settings"
              >
                <span ref={settingsIconRef} className="settings-icon-wrap" aria-hidden="true">
                  <Settings className="ui-icon" size={16} strokeWidth={1.9} />
                </span>
              </button>
            )}
          </div>

          <a
            className="brand brand-link soft-emboss soft-emboss--header header-brand"
            href="./"
            aria-label="Dimple home"
          >
            Dimple
          </a>

          <nav className="header-actions" aria-label="Site controls">
            <button
              type="button"
              className="nav-button"
              data-glow="true"
              onClick={handleThemeToggle}
              title={`Theme: ${theme === 'light' ? 'Light' : 'Dark'}`}
              aria-label={`Change theme. Current: ${theme === 'light' ? 'Light' : 'Dark'}`}
            >
              <span ref={themeIconRef} key={theme} className={'nav-icon-swap nav-icon-swap--theme-' + theme} aria-hidden="true">
                {theme === 'light' ? (
                  <Sun className="ui-icon" size={15} strokeWidth={2} />
                ) : (
                  <Moon className="ui-icon" size={15} strokeWidth={2} />
                )}
              </span>
            </button>

            <button
              ref={searchButtonRef}
              type="button"
              className={`nav-button search-toggle${searchOpen ? ' is-active' : ''}`}
              data-glow="true"
              onClick={handleSearchToggle}
              title={searchOpen ? 'Close search' : 'Search'}
              aria-label={searchOpen ? 'Close search' : 'Search'}
              aria-expanded={searchOpen}
              aria-controls="navbar-search"
            >
              <span ref={searchIconRef} key={searchOpen ? 'close' : 'search'} className={'nav-icon-swap nav-icon-swap--search-' + (searchOpen ? 'open' : 'closed')} aria-hidden="true">
                {searchOpen ? (
                  <X className="ui-icon" size={15} strokeWidth={2} />
                ) : (
                  <Search className="ui-icon" size={15} strokeWidth={2} />
                )}
              </span>
            </button>
          </nav>
        </div>

        {!selectedPost && (
          <div
            ref={settingsPanelRef}
            id="navbar-settings"
            className={'nav-panel nav-panel--settings' + (settingsOpen ? ' is-open' : '')}
            aria-hidden={!settingsOpen}
          >
            <div className="nav-panel-inner settings-panel-inner">
              <div className="settings-panel-content">
                <div className="settings-panel-heading">
                  <span className="settings-panel-kicker">DISPLAY</span>
                  <strong>Layout</strong>
                  <small>Choose how posts are arranged</small>
                </div>
                <div className="settings-layout-options" role="group" aria-label="Post layout">
                  {VIEW_MODE_ORDER.map(mode => {
                    const ViewIcon = VIEW_MODES[mode].icon
                    const isSelected = viewMode === mode
                    return (
                      <button
                        key={mode}
                        type="button"
                        className={'settings-layout-option' + (isSelected ? ' is-active' : '')}
                        data-glow="true"
                        onClick={() => handleLayoutChange(mode)}
                        aria-pressed={isSelected}
                        tabIndex={settingsOpen ? 0 : -1}
                      >
                        <span
                          ref={isSelected ? layoutIconRef : undefined}
                          className="settings-layout-icon"
                          aria-hidden="true"
                        >
                          <ViewIcon className="ui-icon" size={15} strokeWidth={1.9} />
                        </span>
                        <span>{VIEW_MODES[mode].label}</span>
                        {isSelected && <Check className="settings-layout-check" size={13} strokeWidth={2} aria-hidden="true" />}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="settings-panel-content settings-panel-content--spatial">
                <div className="settings-panel-heading">
                  <span className="settings-panel-kicker">SPATIAL LAYER</span>
                  <strong>Spatial 2.0</strong>
                  <small>Ultra spatial · Standard depth · Cursor light · Glass</small>
                </div>
                <button
                  type="button"
                  className={'settings-spatial-toggle' + (preferences.spatialMode ? ' is-active' : '')}
                  data-glow="true"
                  onClick={() => updatePreference('spatialMode', !preferences.spatialMode)}
                  aria-pressed={preferences.spatialMode}
                  aria-label={preferences.spatialMode ? 'Disable Spatial 2.0 and restore the original design' : 'Enable Spatial 2.0'}
                  tabIndex={settingsOpen ? 0 : -1}
                >
                  {preferences.spatialMode ? 'Spatial enabled' : 'Enable Spatial 2.0'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div
          id="navbar-search"
          className={'nav-panel nav-panel--search' + (searchOpen ? ' is-open' : '')}
          aria-hidden={!searchOpen}
        >
          <div className="nav-panel-inner">
            <div className="nav-search" role="search">
              <Search className="ui-icon" size={15} strokeWidth={2} aria-hidden="true" />
              <input
                ref={searchInputRef}
                className="nav-search-input"
                type="search"
                value={searchQuery}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    const firstResult = pageRef.current?.querySelector<HTMLAnchorElement>('.posts .post-link')
                    if (firstResult) {
                      event.preventDefault()
                      firstResult.focus()
                    }
                  } else if (event.key === 'Enter' && searchQuery.trim() && filteredPosts.length > 0) {
                    event.preventDefault()
                    pageRef.current?.querySelector<HTMLAnchorElement>('.posts .post-link')?.click()
                  }
                }}
                placeholder="Search by title, topic, date, and article text..."
                aria-label="Search posts"
                aria-keyshortcuts="Control+K Meta+K"
                tabIndex={searchOpen ? 0 : -1}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="nav-search-clear"
                  data-glow="true"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  tabIndex={searchOpen ? 0 : -1}
                >
                  <X className="ui-icon" size={14} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="page-stage">
        <div ref={pageRef} className="page-transition">
      {selectedPost ? (
        <PostPage post={selectedPost} posts={posts} />
      ) : (
        <main className="main-content">
          <section className="hero">
            <h1 className="hero-title soft-emboss soft-emboss--canvas" data-transition-item="hero-title">
              Writing about craft,<br />ideas, and the work.
            </h1>
            <p className="hero-copy" data-transition-item="hero-copy">
              Dimple is an independent blog about writing, thinking, and building things worth reading. Published weekly.
            </p>
            <code className="site-chip" data-transition-item="site-chip">dimple.blog</code>
          </section>

          <div className="posts-heading" data-transition-item="posts-heading">
            <h2 className="soft-emboss soft-emboss--canvas">Posts</h2>
            <span aria-live="polite">
              {searchQuery
                ? `${filteredPosts.length} of ${posts.length} articles`
                : `${posts.length} articles`}
            </span>
          </div>

          <div className={VIEW_MODES[viewMode].containerClass}>
            {filteredPosts.map((post, index) => (
              <PostCard
                key={post.id}
                post={post}
                mode={viewMode}
                index={index}
                searchQuery={searchQuery}
                articleClassName={`post post-${viewMode}`}
              />
            ))}
          </div>

          {searchQuery && filteredPosts.length === 0 && (
            <div className="empty-search" data-transition-item="empty-search">
              <Search className="ui-icon" size={20} strokeWidth={2} aria-hidden="true" />
              <strong>No posts found</strong>
              <span>Try a different search.</span>
              <button
                type="button"
                className="empty-search-reset"
                onClick={() => setSearchQuery('')}
              >
                Clear search
              </button>
            </div>
          )}

          <section className="newsletter" data-transition-item="newsletter">
            <div className="newsletter-copy">
              <h3 className="soft-emboss soft-emboss--glass">Get it in your inbox</h3>
              <p>Email subscriptions are not connected yet. This section will be activated when a real mailing service is configured.</p>
            </div>
          </section>
        </main>
      )}
        </div>
      </div>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-copy">
            <span><strong>DIMPLE</strong> · Independent writing</span>
            <span>© 2026</span>
          </div>

          <nav className="footer-links" aria-label="External links">
            <a
              className="footer-icon-link" data-glow="true"
              href="https://dimple.blog"
              target="_blank"
              rel="noreferrer"
              title="Website"
              aria-label="Open website"
            >
              <Globe2 className="ui-icon" size={15} strokeWidth={2} aria-hidden="true" />
            </a>

            <a
              className="footer-icon-link" data-glow="true"
              href="mailto:hello@dimple.blog"
              title="Mail"
              aria-label="Send email"
            >
              <Mail className="ui-icon" size={15} strokeWidth={2} aria-hidden="true" />
            </a>

            <a
              className="footer-icon-link" data-glow="true"
              href="https://github.com/akcizur/dimple-blog_alfa"
              target="_blank"
              rel="noreferrer"
              title="GitHub"
              aria-label="Open GitHub repository"
            >
              <svg className="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2.5a9.5 9.5 0 0 0-3 18.52c.47.09.64-.2.64-.45v-1.72c-2.62.57-3.18-1.26-3.18-1.26-.43-1.1-1.05-1.4-1.05-1.4-.86-.59.07-.58.07-.58.95.07 1.45.97 1.45.97.85 1.45 2.22 1.03 2.76.79.09-.61.33-1.03.6-1.27-2.09-.24-4.29-1.05-4.29-4.68 0-1.03.37-1.87.97-2.53.1-.24-.42-1.2.09-2.5 0 0 .79-.25 2.59.97A9 9 0 0 1 12 6.9c.8 0 1.6.11 2.35.33 1.8-1.22 2.59-.97 2.59-.97.51 1.3.19 2.26.09 2.5.6.66.97 1.5.97 2.53 0 3.64-2.2 4.44-4.3 4.67.34.3.64.88.64 1.78v2.64c0 .25.17.54.64.45A9.5 9.5 0 0 0 12 2.5Z" />
              </svg>
            </a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
