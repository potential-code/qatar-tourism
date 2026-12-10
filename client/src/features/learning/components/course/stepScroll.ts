/**
 * Moving between steps of the course (Previous/Next, or the course menu) keeps the learner in
 * the player: the page lands on the top of the course body, just under the sticky portal header,
 * instead of jumping back above the course card. The step links skip the router's own scroll
 * reset and mark the move here; the course layout scrolls once it has the new step on screen.
 */
let pending = false

/** Call from a step link's click. */
export function markStepNavigation() {
  pending = true
}

/** Space kept above the course body: the sticky header (h-16) plus a small gap. */
const HEADER_OFFSET = 64 + 16

/** Scroll the window to the course body when a step link was just used. */
export function settleStepScroll(body: HTMLElement | null) {
  if (!pending) return
  pending = false
  if (!body) return
  const top = body.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET
  window.scrollTo({ top: Math.max(0, top), behavior: 'instant' })
}
