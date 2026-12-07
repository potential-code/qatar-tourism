import { describe, expect, test } from 'bun:test'
import {
  cancellationModalCopy,
  NOTIFICATION_TEMPLATES,
  renderTemplate,
  rescheduleModalCopy,
  SIMULATED_EMAIL_LABEL,
} from '@shared/content/notifications'
import { arabicQatarDates } from '@shared/content/notifications-ar'
import { formatQatarDateTime } from '@shared/utils/qatar-calendar'
import { registerArabicCopy, tr } from '@/i18n/localised'
import {
  cancelledMessage,
  changeDecisionMessage,
  changeRequestMessage,
  locationOf,
  rescheduledMessage,
  type SessionCopyContext,
  waitlistCancelledMessage,
  waitlistPromotedMessage,
  waitlistRescheduledMessage,
} from '@/services/notifications/copy'

/**
 * Notifications are stored in English; `tr()` shows them in Arabic. These fixtures register
 * Arabic for the made-up title, names and reason so any English left over is a template gap.
 */
registerArabicCopy({
  'Test session title': 'جلسة اختبار',
  Mariam: 'مريم',
  'Amal Hassan': 'أمل حسن',
  'The room was needed': 'كانت القاعة مطلوبة',
  'Test assignment': 'مهمة اختبار',
  'Test credential': 'شهادة اختبار',
  'Test external course': 'دورة خارجية اختبارية',
})

const ctx: SessionCopyContext = {
  sessionTitle: 'Test session title',
  trainerName: 'Amal Hassan',
  format: 'online',
  location: locationOf({
    format: 'online',
    venue: null,
    room: null,
    meetingRef: 'DEMO-ROOM-T02-2',
  }),
}
const start = new Date('2026-10-27T06:00:00Z')
const later = new Date('2026-10-29T10:30:00Z')

/** Latin words that may stay: IDs, codes and acronyms (glossary). */
const ALLOWED = /^(?:DEMO-ROOM-T02-2|LRN-\d+|REQ-\d+|QTA-[\w-]+|CPD|CRM|SES-\w+|[A-C])$/

function leftoverEnglish(text: string): string[] {
  return (text.match(/[A-Za-z][\w-]*/g) ?? []).filter((word) => !ALLOWED.test(word))
}

function expectArabic(english: string) {
  const arabic = tr(english, 'ar')
  expect(arabic, english).not.toBe(english)
  expect(arabic).toMatch(/[؀-ۿ]/)
  expect(leftoverEnglish(arabic), arabic).toEqual([])
  // English is never changed.
  expect(tr(english, 'en')).toBe(english)
}

describe('notification copy in Arabic', () => {
  const messages = {
    rescheduled: rescheduledMessage(ctx, 'Mariam', start, later, 'The room was needed.'),
    rescheduledInPerson: rescheduledMessage(
      { ...ctx, format: 'in_person', location: 'Venue to be confirmed' },
      'Mariam',
      start,
      later,
      'The room was needed',
    ),
    cancelled: cancelledMessage(ctx, 'Mariam', start, 'The room was needed'),
    waitlistMoved: waitlistRescheduledMessage(ctx, 'Mariam', start, later, 3),
    waitlistCancelled: waitlistCancelledMessage(ctx, 'Mariam', start, 'The room was needed'),
    promoted: waitlistPromotedMessage(ctx, 'Mariam', start),
    lateCancel: changeRequestMessage(
      'LRN-0042',
      'Test session title',
      start,
      'cancel',
      'The room was needed',
    ),
    lateMove: changeRequestMessage(
      'LRN-0042',
      'Test session title',
      start,
      'reschedule',
      'The room was needed',
    ),
    approvedCancel: changeDecisionMessage(
      'Mariam',
      'Test session title',
      'cancel',
      'approved',
      null,
    ),
    approvedMove: changeDecisionMessage(
      'Mariam',
      'Test session title',
      'reschedule',
      'approved',
      'The room was needed',
    ),
    declined: changeDecisionMessage(
      'Mariam',
      'Test session title',
      'cancel',
      'declined',
      'The room was needed',
    ),
    declinedNoNote: changeDecisionMessage(
      'Mariam',
      'Test session title',
      'reschedule',
      'declined',
      null,
    ),
  }

  for (const [name, message] of Object.entries(messages)) {
    test(`${name}: subject and body`, () => {
      expectArabic(message.subject)
      expectArabic(message.body)
    })
  }

  test('the brief §11 templates rendered as the seed renders them', () => {
    const values = {
      'Session title': 'Test session title',
      'First name': 'Mariam',
      Trainer: 'Amal Hassan',
      'Old date and time': formatQatarDateTime(start),
      'New date and time, Qatar time': formatQatarDateTime(later),
      'Date and time': formatQatarDateTime(start),
      Format: 'In person',
      'Venue or online details': 'Venue to be confirmed',
      Reason: 'The room was needed',
    }
    for (const template of Object.values(NOTIFICATION_TEMPLATES)) {
      expectArabic(renderTemplate(template.subject, values))
      expectArabic(renderTemplate(template.body, values))
    }
  })

  test('messages built by other services', () => {
    const date = formatQatarDateTime(start)
    for (const english of [
      'A seat is available: Test session title',
      `Hello Mariam, a seat has opened on Test session title on ${date}. It is reserved for you until ${date} Qatar time. Open My sessions to accept or decline. This is a demonstration message.`,
      `Hello Mariam, you accepted the seat offer. Your booking for Test session title on ${date} is now confirmed.`,
      'Your seat offer expired: Test session title',
      'Hello Mariam, the seat offered to you on Test session title was not accepted in time and has gone to the next learner. You can join the waitlist again if the session is still full.',
      'New submission to mark: Test assignment',
      'Mariam submitted version 2 of Test assignment. Open Assignments in your trainer workspace to mark it.',
      'Your assignment has been returned for revision',
      'Hello Mariam, your trainer has returned your submission with feedback. Please review it in Assignments and submit a revised version.',
      'Your assignment has been approved: Test assignment',
      'Hello Mariam, your trainer has approved version 2 of Test assignment with a mark of 78/100. You can read the feedback in Assignments.',
      'Your assignment mark has been updated: Test assignment',
      'Hello Mariam, your trainer has corrected the mark for version 1 of Test assignment. Your mark is now 81/100. You can review it in Assignments.',
      'Short retraining path assigned',
      'Certificate QTA-2026-0001 has expired. Complete the short retraining path, then the refresher and the renewal check.',
      'The renewal check for QTA-2026-0001 was not passed (55%). Complete the short retraining path, then try again.',
      'Your certificate has been renewed',
      'New credential QTA-2026-0002 was issued. The earlier credential QTA-2026-0001 is kept in your record as superseded.',
      'Renewal due: your Test credential certificate expires in 30 days',
      'Renewal due: your Test credential certificate expires in 1 day',
      'Your certificate QTA-2026-0001 expires soon. Open My Learning Record and choose Start renewal. Reminder interval: 30 days before expiry (demo setting).',
      'Your Test credential certificate has expired',
      'Certificate QTA-2026-0001 is no longer valid. It is not extended: start renewal to follow a short retraining path and earn a new credential.',
      'You are invited to the Qatar Tourism Academy',
      'Hello Mariam, an Academy administrator has created your account. Use the link in this demo message to set your password and complete your profile. This is a demonstration email in the notification log; no external email was sent.',
      'New enrolment request REQ-0007',
      'A learner asked to join Program A. Review it under Enrolments and Approvals.',
      'Your request REQ-0007 approved',
      'Your request REQ-0007 was not approved',
      'Hello Mariam, your request REQ-0007 for Program B needs more information. Note from the Academy: The room was needed This is a demonstration message.',
      'Hello Mariam, your request REQ-0007 for Program A approved. This is a demonstration message.',
      'You have one more assessment attempt',
      'An administrator granted you one extra attempt for the baseline assessment. You can start it from Assessments.',
      'External certificate submitted',
      'Test external course is pending review (REQ-0007). It adds no approved CPD until it is reviewed.',
      'External certificate approved: 6 hours CPD recognised',
      'External certificate not approved',
      'More information needed for your external certificate',
      'Test external course is now counted in your CPD ledger.',
      'Verify your Qatar Tourism Academy email',
      'Hello Mariam, your demo verification code is 123456. It expires in 15 minutes. This is a simulated email: no external email was sent.',
      'Reset your Qatar Tourism Academy password',
      'Hello Mariam, use the demo link to choose a new password. It expires in 30 minutes. This is a simulated email: no external email was sent.',
    ]) {
      expectArabic(english)
    }
  })

  test('the result modal copy and the simulated email label keep the simulated meaning', () => {
    for (const english of [rescheduleModalCopy(18), cancellationModalCopy(1)]) {
      expectArabic(english)
      expect(tr(english, 'ar')).toContain('محاكاة')
    }
    expect(tr(rescheduleModalCopy(18), 'ar')).toContain('18')
    expect(tr(SIMULATED_EMAIL_LABEL, 'ar')).toContain('محاكاة')
  })

  test('dates use Arabic month names and Latin digits', () => {
    expect(arabicQatarDates(formatQatarDateTime(start))).toBe('27 أكتوبر 2026، 09:00 بتوقيت قطر')
    expect(arabicQatarDates(`${formatQatarDateTime(start)} Qatar time`)).toBe(
      '27 أكتوبر 2026، 09:00 بتوقيت قطر',
    )
  })

  test('an unknown title or name stays as stored, the sentence around it is Arabic', () => {
    const message = cancelledMessage(
      { ...ctx, sessionTitle: 'Untranslated title' },
      'Zed',
      start,
      'Untranslated reason',
    )
    const arabic = tr(message.body, 'ar')
    expect(arabic).toContain('Zed')
    expect(arabic).toContain('Untranslated reason')
    expect(arabic).toContain('أُلغيت جلستك')
  })
})
