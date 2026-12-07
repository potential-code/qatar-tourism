import { DEMO_LEARNERS, type DemoLearner } from '@shared/constants'
import { type FacilitatorTarget, facilitatorSwitchInput } from '@shared/schemas/profile-account'
import { ApiError, db, delay, out, parseInput, requireUser } from '../api'
import { recordAudit } from '../audit.service'
import { startSession } from './session'

/**
 * Demo facilitator quick switch (brief §3: "Demo facilitator access can offer role switching in
 * a clearly marked demo toolbar. Keep this separate from ordinary public registration."),
 * formerly server/modules/profiles/facilitator.service.ts.
 *
 * Presenter aid (DEVIATIONS.md, 7 Dec 2026): any signed-in demo user may switch, so the
 * presenter can move between portals without signing in as the administrator first. The brief
 * §3 rule that a learner cannot reach another portal "by changing a URL or selector" is relaxed
 * for this clearly marked demo control only; route guards still check the signed-in role.
 * Switching signs in as one of a fixed list of SEEDED demo accounts; it can never reach a newly
 * registered account. The session keeps the demo administrator behind it (`facilitatorId`).
 */

/** Seeded user id per target: ids are stable, sign-in addresses are derived from names. */
const TARGET_USER_IDS: Record<FacilitatorTarget, string> = {
  ...(Object.fromEntries(DEMO_LEARNERS.map((l) => [l.key, l.userId])) as Record<
    DemoLearner['key'],
    string
  >),
  'trainer-01': 'user-t01',
  'trainer-02': 'user-t02',
  'trainer-03': 'user-t03',
  'trainer-04': 'user-t04',
  'trainer-05': 'user-t05',
  'trainer-06': 'user-t06',
  'trainer-07': 'user-t07',
  'trainer-08': 'user-t08',
  'trainer-09': 'user-t09',
  'trainer-10': 'user-t10',
  admin: 'user-admin',
}

/** What each persona demonstrates (brief §15), shown in the toolbar. */
const PERSONA_PURPOSE: Partial<Record<FacilitatorTarget, string>> = {
  'persona-36': 'Fresh learner: profile wizard, then the Program B baseline',
  'persona-1': 'B learner, baseline 40, service recovery practice',
  'persona-2': 'A learner, Level 1 complete, ready to book',
  'persona-3': 'A and B, independent progress in each',
  'persona-4': 'A assignment returned for revision',
  'persona-5': 'B completed, pre 60 and post 100',
  'persona-42': 'A and B unified record, CRM-0042, expiring credential',
}

const isAdmin = (userId: string | null | undefined) =>
  Boolean(userId) && db.users.find((u) => u.id === userId)?.role === 'admin'

const DEMO_ADMIN_ID = 'user-admin'

/**
 * The admin id behind the current session: the admin themselves, the facilitator who switched,
 * or (presenter aid) the seeded demo administrator for any other signed-in user.
 */
function facilitatorId(): string | null {
  const user = requireUser()
  if (user.role === 'admin') return user.id
  const behind = db.session?.facilitatorId
  if (behind && isAdmin(behind)) return behind
  return isAdmin(DEMO_ADMIN_ID) ? DEMO_ADMIN_ID : null
}

function listTargets() {
  return (Object.entries(TARGET_USER_IDS) as [FacilitatorTarget, string][]).flatMap(
    ([key, userId]) => {
      const account = db.users.find((u) => u.id === userId)
      if (!account) return []
      const learnerCode = db.profiles.find((p) => p.userId === account.id)?.learnerCode
      const trainer = db.trainerProfiles.find((t) => t.userId === account.id)
      const description =
        PERSONA_PURPOSE[key] ?? trainer?.headline ?? 'Academy administrator: Dashboard and reports'
      return [
        {
          key,
          name: account.name,
          role: account.role,
          code: learnerCode ?? trainer?.code ?? null,
          description,
          image: account.image,
        },
      ]
    },
  )
}

/** Whether the toolbar shows for this session, and the accounts it can open. */
export async function getFacilitatorStatus() {
  await delay(120)
  return facilitatorId()
    ? out({ active: true as const, targets: listTargets() })
    : { active: false as const, targets: [] }
}

/** Signs in as a seeded demo account, keeping the facilitator behind it. Audited. */
export async function switchFacilitator(input: FacilitatorTarget) {
  await delay()
  const { target } = parseInput(facilitatorSwitchInput, { target: input })
  const actor = requireUser()
  const adminId = facilitatorId()
  if (!adminId) throw ApiError.forbidden('The demo toolbar is not available in this dataset')
  const account = db.users.find((u) => u.id === TARGET_USER_IDS[target])
  if (!account) throw ApiError.notFound('That demo account is not in the current dataset')
  const admin = db.users.find((u) => u.id === adminId)
  if (admin?.role !== 'admin') throw ApiError.forbidden()

  startSession(account, admin.id)
  // The person who pressed the switch is the actor; the reason names the demo control.
  recordAudit(
    { id: actor.id, role: actor.role, name: actor.name },
    {
      action: 'demo.role_switch',
      objectType: 'user',
      objectId: account.id,
      after: { target, role: account.role },
      reason: 'Demo facilitator quick switch',
    },
  )
  return { role: account.role, name: account.name }
}
