import type { DemoMetaView } from '@shared/schemas'
import { resetDemo } from '@/mocks/db'
import { anchorClock, commit, db, delay, nowIso, requireUser } from './api'
import { recordAudit } from './audit.service'

/** The demo snapshot: its metadata, and the administrator's reset (brief §17). */

function metaView(): DemoMetaView {
  return {
    referenceDate: db.meta.referenceDate,
    seedVersion: db.meta.seedVersion,
    seededAt: db.meta.seededAt,
    now: nowIso(),
    counts: { ...db.meta.counts },
  }
}

/** Reference date, seed version and counts of the current snapshot. Any signed-in user. */
export async function getDemoMeta(): Promise<DemoMetaView> {
  await delay()
  requireUser()
  return metaView()
}

/**
 * Restores the deterministic snapshot: rebuilds every collection from the seed, empties
 * uploaded demo files, restarts the demo clock and keeps a seeded account signed in. Any
 * signed-in user may reset (presenter aid in the top bar, DEVIATIONS.md, 7 Dec 2026). An account
 * registered during the walkthrough is not in the seed, so the reset signs it out
 * (`signedOut: true`). Audited after the rebuild, since the old audit trail is part of what a
 * reset replaces.
 */
export async function resetDemoData() {
  await delay(400)
  const actor = requireUser()
  await resetDemo()
  const signedOut = !db.session
  anchorClock()
  const meta = metaView()
  recordAudit(signedOut ? null : { id: actor.id, role: actor.role, name: actor.name }, {
    action: 'demo.reset',
    objectType: 'demo',
    objectId: 'snapshot',
    after: {
      referenceDate: meta.referenceDate,
      seedVersion: meta.seedVersion,
      counts: meta.counts,
    },
    reason: 'Demo snapshot restored from the demo controls',
  })
  commit()
  return {
    message:
      'Demo data has been reset to the snapshot. All learner and training data is fictional.',
    resetAt: meta.now,
    meta,
    signedOut,
  }
}
