const DURATION_MS = 700
const EASING = "cubic-bezier(0.65, 0, 0.35, 1)"

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max)

/**
 * Applies a visual change behind a circle that grows out of an element until
 * it covers the page. Without browser support, or with reduced motion, the
 * change is applied at once.
 */
export function revealFrom(source: Element | null, applyChange: () => void) {
  const canAnimate =
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (!canAnimate) return applyChange()

  const { innerWidth: width, innerHeight: height } = window
  const box = source?.getBoundingClientRect()
  const x = clamp(box ? box.left + box.width / 2 : width, width)
  const y = clamp(box ? box.top + box.height / 2 : 0, height)
  const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))

  const transition = document.startViewTransition(applyChange)
  transition.ready
    .then(() =>
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: DURATION_MS,
          easing: EASING,
          fill: "both",
          pseudoElement: "::view-transition-new(root)",
        }
      )
    )
    .catch(() => {
      // A newer switch replaced this one. The theme itself is already applied.
    })
}
