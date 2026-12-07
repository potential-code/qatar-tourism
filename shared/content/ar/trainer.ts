import { NOTIFICATIONS_AR_COPY, NOTIFICATIONS_AR_RULES } from '../notifications-ar'
import type { ArabicRule } from './types'

/**
 * Arabic seed and service copy owned by L1 trainer: trainer workspace, assignment review,
 * notifications, sessions, RSVPs and attendance service copy.
 *
 * Keyed by the exact English text, which is never changed. Shown at render time through
 * `tr()` / `localised()` (client/src/i18n/localised.ts); Arabic is never stored in IndexedDB.
 * One English key must map to one Arabic value across every dictionary (unit test
 * client/src/i18n/__tests__/arabic-dictionaries.test.ts). Glossary: docs/ARABIC-GLOSSARY.md.
 */
/** Assignment review (marking, rubric, decisions). */
const REVIEW_COPY: Record<string, string> = {}

/** Notifications, email templates and the facilitator demo toolbar. */
const NOTIFICATIONS_COPY: Record<string, string> = { ...NOTIFICATIONS_AR_COPY }

/** Trainer workspace: overview, attendance, learners, profile, resources, RSVPs. */
const WORKSPACE_COPY: Record<string, string> = {
  'Booking not found': 'لم يُعثر على الحجز',
  'Session not found': 'لم يُعثر على الجلسة',
  'A cancelled session cannot record attendance or scores.':
    'لا يمكن تسجيل الحضور أو الدرجات في جلسة ملغاة.',
  'Publish the session before recording attendance.': 'انشر الجلسة قبل تسجيل الحضور.',
  'Only confirmed learners have attendance.': 'يُسجَّل الحضور للمتعلّمين المؤكَّدين فقط.',
  'This learner has a final score. Give a reason for the correction.':
    'لدى هذا المتعلّم درجة نهائية. اذكر سبب التصحيح.',
  'Mark the learner attended or late before scoring. Absence never counts as a pass.':
    'سجّل المتعلّم حاضرًا أو متأخرًا قبل التقييم. الغياب لا يُحتسب نجاحًا أبدًا.',
  'A final score cannot return to draft.': 'لا يمكن إعادة درجة نهائية إلى مسودة.',
  'This score is final. Give a reason for the correction.': 'هذه الدرجة نهائية. اذكر سبب التصحيح.',
  'Changes inside 24 hours of the session need admin review. Send a request and the Academy will follow up.':
    'التغييرات خلال 24 ساعة من موعد الجلسة تتطلّب مراجعة المسؤول. أرسل طلبًا وستتابعه الأكاديمية.',
  'You already have a booking for this session.': 'لديك حجز في هذه الجلسة بالفعل.',
  'This session is full. You can join the waitlist.':
    'هذه الجلسة مكتملة العدد. يمكنك الانضمام إلى قائمة الانتظار.',
  'This booking is no longer active.': 'هذا الحجز لم يعد نشطًا.',
  'Cancelled by the learner': 'ألغاه المتعلّم',
  'You are already booked on this session.': 'أنت مسجّل في هذه الجلسة بالفعل.',
  'You already have a booking for that session.': 'لديك حجز في تلك الجلسة بالفعل.',
  'That session is full, so your current seat has been kept. You can join its waitlist separately.':
    'تلك الجلسة مكتملة العدد، لذا احتُفظ بمقعدك الحالي. يمكنك الانضمام إلى قائمة انتظارها بشكل منفصل.',
  'Moved to another session by the learner': 'نقله المتعلّم إلى جلسة أخرى',
  'You can still change this booking yourself in My sessions.':
    'لا يزال بإمكانك تغيير هذا الحجز بنفسك من جلساتي.',
  'This session is no longer open for booking.': 'لم يعد الحجز في هذه الجلسة متاحًا.',
  'Enrol in Program A': 'سجّل في البرنامج A',
  'Declined the seat offer': 'رفض عرض المقعد',
  'The seat offer expired': 'انتهت صلاحية عرض المقعد',
  'No learner profile': 'لا يوجد ملف للمتعلّم',
  'Account is not active': 'الحساب غير نشط',
  'Enrolment is not approved': 'التسجيل غير معتمد',
  'Prerequisite not met': 'المتطلب السابق غير مستوفى',
  'Time conflict with another booking': 'تعارض في الوقت مع حجز آخر',
  'Change request not found': 'لم يُعثر على طلب التغيير',
  'This change request has already been decided.': 'تم البتّ في طلب التغيير هذا بالفعل.',
  'Released by the Academy after a late change request': 'أتاحته الأكاديمية بعد طلب تغيير متأخر',
  'This seat offer has expired and the seat has gone to the next learner. You can join the waitlist again.':
    'انتهت صلاحية عرض المقعد هذا وانتقل المقعد إلى المتعلّم التالي. يمكنك الانضمام إلى قائمة الانتظار مجددًا.',
  'You are not on the waitlist for this session.': 'لست في قائمة الانتظار لهذه الجلسة.',
  'Left the waitlist': 'غادر قائمة الانتظار',
  'Only waitlisted learners can be re-ordered.':
    'لا يمكن إعادة ترتيب إلا المتعلّمين في قائمة الانتظار.',
  'Already first in the queue.': 'في أول القائمة بالفعل.',
  'Already last in the queue.': 'في آخر القائمة بالفعل.',
}

/** Trainer session pages, session form, reschedule and cancel, and the sessions services. */
const SESSIONS_COPY: Record<string, string> = {
  // Session form options (services/sessions.service.ts formOptions).
  'Program A Level 1 complete': 'إكمال المستوى الأول من البرنامج A',
  'No prerequisite (optional session)': 'لا يوجد متطلب سابق (جلسة اختيارية)',
  // Form validation (shared/schemas/trainer-ops.ts sessionUpdateInput).
  'End time must be after the start time': 'يجب أن يكون وقت الانتهاء بعد وقت البدء',
  'The booking deadline must be before the session starts':
    'يجب أن يكون آخر موعد للحجز قبل بدء الجلسة',
  'Required for in-person sessions': 'مطلوب للجلسات الحضورية',
  'Required for online sessions': 'مطلوب للجلسات عبر الإنترنت',
  // Service errors (services/sessions.service.ts, services/sessions/*).
  'End time must be after the start time.': 'يجب أن يكون وقت الانتهاء بعد وقت البدء.',
  'Cancelled and completed sessions cannot be rescheduled.':
    'لا يمكن إعادة جدولة الجلسات الملغاة أو المكتملة.',
  'Choose a new time in the future.': 'اختر وقتًا جديدًا في المستقبل.',
  'Choose a new date or time.': 'اختر تاريخًا أو وقتًا جديدًا.',
  'This session is already cancelled.': 'هذه الجلسة ملغاة بالفعل.',
  'A completed session cannot be cancelled.': 'لا يمكن إلغاء جلسة مكتملة.',
  'The overview is for trainers.': 'النظرة العامة مخصصة للمدرّبين.',
  'Only trainers have a trainer profile.': 'الملف الشخصي للمدرّب متاح للمدرّبين فقط.',
  'Trainer profile not found': 'لم يُعثر على الملف الشخصي للمدرّب',
  'Unknown programme': 'برنامج غير معروف',
  'Unknown trainer': 'مدرّب غير معروف',
  'Choose a start time in the future.': 'اختر وقت بدء في المستقبل.',
  'Cancelled and completed sessions cannot be edited.':
    'لا يمكن تعديل الجلسات الملغاة أو المكتملة.',
  'This session has bookings. Use Reschedule so every learner is notified.':
    'لهذه الجلسة حجوزات. استخدم إعادة الجدولة ليُبلَّغ كل متعلّم.',
  'The format cannot change once learners have booked. Cancel and create a new session instead.':
    'لا يمكن تغيير الصيغة بعد حجز المتعلّمين. ألغِ الجلسة وأنشئ جلسة جديدة بدلًا من ذلك.',
  'Only a draft session can be published.': 'لا يمكن نشر إلا جلسة في حالة المسودة.',
  'This session starts in the past. Change the time first.':
    'تبدأ هذه الجلسة في الماضي. غيّر الوقت أولًا.',
  'Only a published or full session can be completed.':
    'لا يمكن إكمال إلا جلسة منشورة أو مكتملة العدد.',
  'A session can be completed once it has started.': 'يمكن إكمال الجلسة بعد بدئها.',
  'Only an admin can create a session for another trainer.':
    'لا يمكن إلا للمسؤول إنشاء جلسة لمدرّب آخر.',
  'You are not approved to run sessions for this programme. Ask an admin to assign it.':
    'لست معتمدًا لتقديم جلسات هذا البرنامج. اطلب من المسؤول تعيينه لك.',
  'Programme reassignment requires an admin.': 'لا يغيّر البرنامج إلا المسؤول.',
  'Assigning a session to another trainer requires an admin.':
    'لا يُسند الجلسة إلى مدرّب آخر إلا المسؤول.',
  'Session not found': 'لم يُعثر على الجلسة',
}

export const COPY: Readonly<Record<string, string>> = {
  ...WORKSPACE_COPY,
  ...SESSIONS_COPY,
  ...REVIEW_COPY,
  ...NOTIFICATIONS_COPY,
}

/** Template sentences built from seed text. Checked after the exact-text dictionaries. */
/** Notification subjects and bodies stored in English by the services (rendered in Arabic). */
const NOTIFICATIONS_RULES: ArabicRule[] = [...NOTIFICATIONS_AR_RULES]

/** Trainer workspace, RSVP and attendance template sentences. */
const AR_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
]
const EN_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

/** "27 Oct 2026, 09:00 Qatar time" (formatQatarDateTime) as "27 أكتوبر 2026، 09:00 بتوقيت قطر". */
function workspaceDate(text: string): string {
  return text.replace(
    /(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4}), (\d{2}:\d{2})( Qatar time)?/g,
    (_m, day: string, month: string, year: string, time: string, label?: string) =>
      `${day} ${AR_MONTHS[EN_MONTHS.indexOf(month)]} ${year}، ${time}${label ? ' بتوقيت قطر' : ''}`,
  )
}

const WORKSPACE_RULES: ArabicRule[] = [
  [
    /^Booking closed on (.+)\. Choose another session\.$/,
    (m) => `أُغلق الحجز في ${workspaceDate(m[1] ?? '')}. اختر جلسة أخرى.`,
  ],
  [
    /^This session is for Program (\w+) learners\. Enrol in Program \w+ to book it\.$/,
    (m) => `هذه الجلسة لمتعلّمي البرنامج ${m[1]}. سجّل في البرنامج ${m[1]} لتتمكّن من حجزها.`,
  ],
  [
    /^Complete Level 1 first\. Still to do: (.+)\.$/,
    (m, translate) =>
      `أكمل المستوى الأول أولًا. المتبقّي: ${(m[1] ?? '')
        .split('; ')
        .map((item) => translate(item))
        .join('؛ ')}.`,
  ],
  [
    /^Pass the foundation quiz \((\d+) percent\)$/,
    (m) => `اجتز الاختبار التأسيسي (${m[1]} بالمئة)`,
  ],
  [
    /^You already hold a place on (.+) \(([^)]+)\)\. Use Reschedule to move it to this session\.$/,
    (m, translate) =>
      `لديك مقعد بالفعل في ${translate(m[1] ?? '')} (${m[2]}). استخدم إعادة الجدولة لنقله إلى هذه الجلسة.`,
  ],
  [
    /^This overlaps your booking for (.+) \(([^)]+)\)\.$/,
    (m, translate) => `تتعارض هذه الجلسة مع حجزك في ${translate(m[1] ?? '')} (${m[2]}).`,
  ],
]

/** Session service sentences (reasons, change results). */
const SESSIONS_RULES: ArabicRule[] = [
  // "Title (SES-...), Title (SES-...)": each title translated, the code kept.
  [
    /^(The new time|This time) overlaps (.+)\.$/,
    (m, translate) =>
      `${m[1] === 'The new time' ? 'الموعد الجديد' : 'هذا الموعد'} يتعارض مع ${(m[2] ?? '').replace(
        /([^,]+?) \(([^)]+)\)(, )?/g,
        (_all, title: string, code: string, sep?: string) =>
          `${translate(title.trim())} (${code})${sep ? '، ' : ''}`,
      )}.`,
  ],
  [
    /^Capacity cannot be below the (\d+) confirmed learners already booked\.$/,
    (m) => `لا يمكن أن تقل السعة عن ${m[1]}، وهو عدد المتعلّمين المؤكدين الذين حجزوا بالفعل.`,
  ],
]

export const RULES: readonly ArabicRule[] = [
  ...NOTIFICATIONS_RULES,
  ...WORKSPACE_RULES,
  ...SESSIONS_RULES,
]
