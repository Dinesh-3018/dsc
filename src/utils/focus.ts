/**
 * Moves focus and scrolls so that the section around it is seen from its
 * heading down. Focusing alone can leave the heading above the screen edge.
 */
export function focusInView(target: HTMLElement | null) {
  if (!target) return
  target.focus({ preventScroll: true })

  const section = target.closest("section")
  if (section) {
    const { top, height } = section.getBoundingClientRect()
    const fits = height <= window.innerHeight
    const isHeadingVisible = top >= 0 && top < window.innerHeight / 2
    if (fits) section.scrollIntoView({ block: "nearest" })
    else if (!isHeadingVisible) section.scrollIntoView({ block: "start" })
  }

  const { top, bottom } = target.getBoundingClientRect()
  const isVisible = top >= 0 && bottom <= window.innerHeight
  if (!isVisible) target.scrollIntoView({ block: "center" })
}
