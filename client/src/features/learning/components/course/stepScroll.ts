/**
 * Moving between steps of the course (Previous/Next, or the course menu) keeps the learner in
 * the player: the page lands on the top of the course body, just under the sticky portal header,
 * instead of jumping back above the course card. The step links skip the router's own scroll
 * reset and mark the move here; the course layout calls settleStepScroll once the step renders.
 *
 * The next step's data can still be loading at that moment (the page is short, then the course
 * card and content arrive and push the body down), so the alignment holds for a short while as
 * the page grows, and stops as soon as the learner scrolls, presses a key or touches the screen.
 */
let pending = false

/** Call from a step link's click. */
export function markStepNavigation() {
  pending = true
}

/** Space kept above the course body: the sticky header (h-16) plus a small gap. */
const HEADER_OFFSET = 64 + 16
/** How long the alignment follows the page while the new step finishes loading. */
const SETTLE_MS = 1500
/** The course body carries this attribute (CourseLayout). */
export const COURSE_BODY_ATTR = 'data-course-body'

function align() {
  const body = document.querySelector<HTMLElement>(`[${COURSE_BODY_ATTR}]`)
  if (!body) return
  const top = Math.max(0, body.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET)
  if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior: 'instant' })
}

/** Scroll the window to the course body when a step link was just used. */
export function settleStepScroll() {
  if (!pending) return
  pending = false
  align()
  if (typeof ResizeObserver === 'undefined') return
  const follow = new ResizeObserver(() => align())
  follow.observe(document.body)
  const stop = () => {
    follow.disconnect()
    window.clearTimeout(timer)
    for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) {
      window.removeEventListener(type, stop)
    }
  }
  const timer = window.setTimeout(stop, SETTLE_MS)
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) {
    window.addEventListener(type, stop, { passive: true })
  }
}
