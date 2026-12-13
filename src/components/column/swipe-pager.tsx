import type { PropsWithChildren } from "react"

/** 一次横滑最多翻一屏：位移阈值（占一屏宽度的比例，且有上限） */
const DISTANCE_RATIO = 0.2
const DISTANCE_MAX = 80
/** 快速轻扫的速度阈值，px / ms */
const VELOCITY = 0.35
/** 手势主方向判定：横向位移要明显大于纵向位移 */
const AXIS_RATIO = 1.15
/** 小于这个位移不做方向判定（点击 / 抖动） */
const AXIS_START = 6
/** 首尾越界时的阻尼 */
const EDGE_RESISTANCE = 0.3
/** 吸附动画时长，和手机 ViewPager 接近 */
const SNAP_DURATION = 320
const SNAP_EASING = "cubic-bezier(0.22, 0.61, 0.36, 1)"

interface SwipePagerProps {
  /** 屏数 */
  count: number
  /** 一屏的步进宽度（卡片宽 + 间距） */
  step: number
}

/**
 * 手机式单屏切页：无论滑动多快多远，一次手势最多切换上一屏或下一屏。
 * 横向手势由这里受控位移 + 吸附（直接改 transform，不触发 React 重渲染）；
 * 纵向手势完全交给页面 / 卡片内部的原生滚动。
 */
export function SwipePager({ count, step, children }: PropsWithChildren<SwipePagerProps>) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const indexRef = useRef(0)
  const maxIndex = Math.max(count - 1, 0)

  const setTransform = useCallback((translate: number, animate: boolean) => {
    const el = trackRef.current
    if (!el) return
    el.style.transition = animate ? `transform ${SNAP_DURATION}ms ${SNAP_EASING}` : "none"
    el.style.transform = `translate3d(${translate}px, 0, 0)`
  }, [])

  /** 根据位移 / 速度决定停在当前屏、上一屏还是下一屏（永远只差一屏） */
  const settle = useCallback((base: number, dx: number, startTime: number) => {
    const elapsed = Math.max(Date.now() - startTime, 1)
    const velocity = dx / elapsed
    const threshold = Math.min(step * DISTANCE_RATIO, DISTANCE_MAX)
    let next = base
    if (dx <= -threshold || velocity <= -VELOCITY) {
      next = base + 1
    } else if (dx >= threshold || velocity >= VELOCITY) {
      next = base - 1
    }
    next = Math.max(0, Math.min(next, maxIndex))
    indexRef.current = next
    setTransform(-next * step, true)
  }, [maxIndex, step, setTransform])

  /** 跟手位移，首尾加阻尼 */
  const follow = useCallback((base: number, dx: number) => {
    const atStart = base <= 0 && dx > 0
    const atEnd = base >= maxIndex && dx < 0
    setTransform(-base * step + (atStart || atEnd ? dx * EDGE_RESISTANCE : dx), false)
  }, [maxIndex, step, setTransform])

  // 屏宽 / 屏数变化时把当前位置重新对齐到当前屏（不做动画）
  useEffect(() => {
    const clamped = Math.max(0, Math.min(indexRef.current, maxIndex))
    indexRef.current = clamped
    setTransform(-clamped * step, false)
  }, [step, maxIndex, setTransform])

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return

    let active = false
    let axis: null | "x" | "y" = null
    let startX = 0
    let startY = 0
    let startTime = 0
    let lastDx = 0
    let base = 0
    // 刚完成一次横滑时，吞掉随后浏览器补发的 click，避免误开卡片里的链接
    let suppressClickUntil = 0

    const begin = (x: number, y: number) => {
      startX = x
      startY = y
      startTime = Date.now()
      lastDx = 0
      base = indexRef.current
      axis = null
      active = true
    }

    /** 返回 true 表示手势归横向切屏管 */
    const move = (x: number, y: number) => {
      if (!active) return false
      const dx = x - startX
      const dy = y - startY
      if (!axis) {
        if (Math.abs(dx) < AXIS_START && Math.abs(dy) < AXIS_START) return false
        axis = Math.abs(dx) > Math.abs(dy) * AXIS_RATIO ? "x" : "y"
        if (axis === "y") {
          // 纵向手势不参与切屏，交给页面和卡片内部滚动
          active = false
          return false
        }
      }
      lastDx = dx
      follow(base, dx)
      return true
    }

    const end = () => {
      if (!active) return
      active = false
      if (axis === "x" && Math.abs(lastDx) >= AXIS_START) {
        suppressClickUntil = Date.now() + 300
      }
      settle(base, lastDx, startTime)
    }

    const cancel = () => {
      if (!active) return
      active = false
      setTransform(-indexRef.current * step, true)
    }

    // 触摸：横向交给本组件，纵向留给原生滚动（容器已设 touch-action: pan-y）
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      if (isIgnored(e.target)) return
      begin(e.touches[0].clientX, e.touches[0].clientY)
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      move(e.touches[0].clientX, e.touches[0].clientY)
    }
    const onTouchEnd = () => end()
    const onTouchCancel = () => cancel()

    // 鼠标：窄窗口（无触摸）时也能左右拖，拖动结束后同样只走一屏
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return
      if (isIgnored(e.target)) return
      begin(e.clientX, e.clientY)
    }
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      if (move(e.clientX, e.clientY)) e.preventDefault()
    }
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      end()
    }
    // 拖动排序手柄保留原生拖拽，其他位置的拖拽不触发浏览器默认行为
    const onDragStart = (e: DragEvent) => {
      if (!isIgnored(e.target)) e.preventDefault()
    }
    const onClickCapture = (e: MouseEvent) => {
      if (Date.now() < suppressClickUntil) {
        e.preventDefault()
        e.stopPropagation()
      }
    }

    el.addEventListener("touchstart", onTouchStart, { passive: true })
    el.addEventListener("touchmove", onTouchMove, { passive: true })
    el.addEventListener("touchend", onTouchEnd, { passive: true })
    el.addEventListener("touchcancel", onTouchCancel, { passive: true })
    el.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("pointermove", onPointerMove, { passive: false })
    window.addEventListener("pointerup", onPointerUp)
    el.addEventListener("dragstart", onDragStart)
    el.addEventListener("click", onClickCapture, true)
    return () => {
      el.removeEventListener("touchstart", onTouchStart)
      el.removeEventListener("touchmove", onTouchMove)
      el.removeEventListener("touchend", onTouchEnd)
      el.removeEventListener("touchcancel", onTouchCancel)
      el.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      el.removeEventListener("dragstart", onDragStart)
      el.removeEventListener("click", onClickCapture, true)
    }
  }, [follow, settle, setTransform, step])

  return (
    <div
      ref={viewportRef}
      className="touch-pan-y"
      // 只裁掉横向溢出的卡片；用 clip 而不是 hidden，避免把纵向滚动链挡在容器里
      style={{ overflowX: "clip", overflowY: "visible" }}
    >
      <div
        ref={trackRef}
        style={{
          transform: "translate3d(0px, 0, 0)",
          willChange: "transform",
        }}
      >
        {children}
      </div>
    </div>
  )
}

/** 拖动排序手柄等控件上的手势不参与切屏 */
function isIgnored(target: EventTarget | null) {
  return target instanceof Element && !!target.closest("[data-swipe-ignore]")
}
