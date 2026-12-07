import type { ArabicRule } from './ar/types'

/**
 * Arabic for notification and email copy (lane L1). Notifications are stored in English in the
 * demo database (built by `shared/content/notifications.ts`, `services/notifications/copy.ts`
 * and the services that call `notify`); these rules rebuild each stored subject and body in
 * Arabic at render time through `tr()`. English copy is never changed and Arabic is never stored.
 *
 * Dates inside the copy come from `formatQatarDateTime` ("27 Oct 2026, 09:00 Qatar time") and are
 * rewritten with Arabic month names and Latin digits. Titles, names and reasons go through the
 * shared dictionaries (`translate`), so seed text shows in Arabic once a lane has added it.
 */

const MONTHS_AR: Record<string, string> = {
  Jan: 'يناير',
  Feb: 'فبراير',
  Mar: 'مارس',
  Apr: 'أبريل',
  May: 'مايو',
  Jun: 'يونيو',
  Jul: 'يوليو',
  Aug: 'أغسطس',
  Sep: 'سبتمبر',
  Oct: 'أكتوبر',
  Nov: 'نوفمبر',
  Dec: 'ديسمبر',
}

const DATE = String.raw`\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}, \d{2}:\d{2} Qatar time(?: Qatar time)?`
const DATE_PARTS =
  /(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4}), (\d{2}:\d{2}) Qatar time(?: Qatar time)?/g

/** "27 Oct 2026, 09:00 Qatar time" to "27 أكتوبر 2026، 09:00 بتوقيت قطر", wherever it appears. */
export function arabicQatarDates(text: string): string {
  return text.replace(
    DATE_PARTS,
    (_m, day: string, month: string, year: string, time: string) =>
      `${day} ${MONTHS_AR[month] ?? month} ${year}، ${time} بتوقيت قطر`,
  )
}

const FORMAT_AR: Record<string, string> = {
  'In person': 'حضوري',
  'Live online': 'مباشر عبر الإنترنت',
}

type Translate = (text: string) => string

/** The location merge field: "Venue, Room", "Live online, demo meeting room CODE" or "to be confirmed". */
function location(text: string, translate: Translate): string {
  const online = /^Live online, demo meeting room (.+)$/.exec(text)
  if (online) {
    const ref = online[1] === 'to be confirmed' ? 'قيد التأكيد' : online[1]
    return `مباشر عبر الإنترنت، قاعة الاجتماعات التجريبية ${ref}`
  }
  if (text === 'Venue to be confirmed') return 'المكان قيد التأكيد'
  const whole = translate(text)
  if (whole !== text) return whole
  return text
    .split(', ')
    .map((part) => translate(part))
    .join('، ')
}

/** A free-text reason or note: the dictionaries first, then the dates inside it. */
const reasonOf = (text: string, translate: Translate) => arabicQatarDates(translate(text))

/** "Program A" or the programme fallback, as used in approval messages. */
function requestLabel(text: string, translate: Translate): string {
  const programme = /^Program ([A-Z])$/.exec(text)
  if (programme) return `البرنامج ${programme[1]}`
  if (text === 'the programme') return 'البرنامج'
  if (text === 'external certificate') return 'الشهادة الخارجية'
  return translate(text)
}

const VERDICT_AR: Record<string, string> = {
  approved: 'تمت الموافقة عليه',
  'was not approved': 'لم تتم الموافقة عليه',
  'needs more information': 'يحتاج إلى مزيد من المعلومات',
}

const UNIT_AR: Record<string, string> = { hours: 'ساعة', credits: 'نقطة' }
const UNIT_PLURAL_AR: Record<string, string> = { hours: 'ساعات', credits: 'نقاط' }

/** "3 hours": ساعات for 3 to 10, ساعة otherwise (1.5 ساعة، 12 ساعة). */
function unitAr(amount: string, unit: string): string {
  const n = Number(amount)
  const plural = Number.isInteger(n) && n >= 3 && n <= 10
  return (plural ? UNIT_PLURAL_AR[unit] : UNIT_AR[unit]) ?? unit
}

function minutes(n: number): string {
  if (n === 1) return 'دقيقة واحدة'
  if (n === 2) return 'دقيقتين'
  if (n >= 3 && n <= 10) return `${n} دقائق`
  return `${n} دقيقة`
}

function days(n: number): string {
  if (n === 1) return 'يوم واحد'
  if (n === 2) return 'يومين'
  if (n >= 3 && n <= 10) return `${n} أيام`
  return `${n} يومًا`
}

const m = (match: RegExpMatchArray, i: number) => match[i] ?? ''

/** Exact-text copy (no merge fields). */
export const NOTIFICATIONS_AR_COPY: Readonly<Record<string, string>> = {
  // Format and location merge fields, also used by the seed's own notification rules.
  'Live online': 'مباشر عبر الإنترنت',
  'Venue to be confirmed': 'المكان قيد التأكيد',
  'Simulated email: no external email was sent': 'بريد إلكتروني (محاكاة): لم يُرسل أي بريد خارجي',
  'Your assignment has been returned for revision': 'أُعيدت مهمتك للمراجعة',
  'Short retraining path assigned': 'أُسند إليك مسار قصير لإعادة التدريب',
  'Your certificate has been renewed': 'تم تجديد شهادتك',
  'You are invited to the Qatar Tourism Academy': 'أنت مدعو إلى أكاديمية قطر للسياحة',
  'You have one more assessment attempt': 'لديك محاولة تقييم إضافية',
  'External certificate submitted': 'تم تقديم الشهادة الخارجية',
  'External certificate not approved': 'لم تتم الموافقة على الشهادة الخارجية',
  'More information needed for your external certificate':
    'مطلوب مزيد من المعلومات لشهادتك الخارجية',
  'Verify your Qatar Tourism Academy email': 'تحقّق من بريدك الإلكتروني في أكاديمية قطر للسياحة',
  'Reset your Qatar Tourism Academy password':
    'أعد تعيين كلمة المرور لحسابك في أكاديمية قطر للسياحة',
  'Fresh learner: profile wizard, then the Program B baseline':
    'متعلّم جديد: معالج الملف الشخصي، ثم التقييم الأساسي للبرنامج B',
  'B learner, baseline 40, service recovery practice':
    'متعلّم في البرنامج B، التقييم الأساسي 40، تدريب على تدارك الخدمة',
  'A learner, Level 1 complete, ready to book':
    'متعلّم في البرنامج A، أكمل المستوى الأول، جاهز للحجز',
  'A and B, independent progress in each': 'البرنامجان A وB، تقدّم مستقل في كلٍّ منهما',
  'A assignment returned for revision': 'أُعيدت مهمة البرنامج A للمراجعة',
  'B completed, pre 60 and post 100': 'أكمل البرنامج B، التقييم القبلي 60 والبعدي 100',
  'A and B unified record, CRM-0042, expiring credential':
    'سجل موحّد للبرنامجين A وB، CRM-0042، شهادة توشك صلاحيتها على الانتهاء',
  'Academy administrator: Dashboard and reports': 'مسؤول الأكاديمية: لوحة المعلومات والتقارير',
}

const MY_SESSIONS_REVIEW =
  'يُرجى مراجعة حجزك في جلساتي. ويمكنك اختيار جلسة أخرى مؤهلة إذا لم يناسبك الموعد الجديد.'

/** Template sentences. Each pattern is anchored to the whole stored subject or body. */
export const NOTIFICATIONS_AR_RULES: ArabicRule[] = [
  // The online location merge field on its own (locationOf in services/notifications/copy.ts).
  [
    /^Live online, demo meeting room (.+)$/,
    (x, t) => location(`Live online, demo meeting room ${m(x, 1)}`, t),
  ],
  // Brief §11 session templates (shared/content/notifications.ts).
  [/^Your session has been rescheduled — (.+)$/, (x, t) => `تمت إعادة جدولة جلستك — ${t(m(x, 1))}`],
  [
    new RegExp(
      `^Hello (.+?), your session with (.+?) has moved from (${DATE}) to (${DATE})\\. Format: (.+?)\\. Location: (.+?)\\. Reason: (.+)\\. Please review your booking in My sessions\\. You can choose another eligible session if the new time does not work for you\\.$`,
    ),
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، نُقلت جلستك مع ${t(m(x, 2))} من ${arabicQatarDates(m(x, 3))} إلى ${arabicQatarDates(m(x, 4))}. الصيغة: ${FORMAT_AR[m(x, 5)] ?? t(m(x, 5))}. المكان: ${location(m(x, 6), t)}. السبب: ${reasonOf(m(x, 7), t)}. ${MY_SESSIONS_REVIEW}`,
  ],
  [/^Session cancelled — (.+)$/, (x, t) => `أُلغيت الجلسة — ${t(m(x, 1))}`],
  [
    new RegExp(
      `^Hello (.+?), your session scheduled for (${DATE}) has been cancelled\\. Reason: (.+)\\. Your learning progress has been saved\\. Please visit My sessions to choose another available session\\. Contact the Academy through Help if you need support\\.$`,
    ),
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، أُلغيت جلستك المقررة في ${arabicQatarDates(m(x, 2))}. السبب: ${reasonOf(m(x, 3), t)}. تم حفظ تقدّمك التعليمي. يُرجى زيارة جلساتي لاختيار جلسة أخرى متاحة. وتواصل مع الأكاديمية عبر المساعدة إذا احتجت إلى دعم.`,
  ],

  // Waitlist messages (services/notifications/copy.ts).
  [/^Waitlist update: (.+) has moved$/, (x, t) => `تحديث قائمة الانتظار: نُقلت جلسة ${t(m(x, 1))}`],
  [
    new RegExp(
      `^Hello (.+?), a session you are on the waitlist for has moved from (${DATE}) to (${DATE})\\. You are number (\\d+) on the waitlist\\. We will let you know if a seat becomes available\\. You can choose another eligible session in My sessions\\.$`,
    ),
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، نُقلت جلسة أنت على قائمة انتظارها من ${arabicQatarDates(m(x, 2))} إلى ${arabicQatarDates(m(x, 3))}. ترتيبك في قائمة الانتظار ${m(x, 4)}. سنبلغك إذا أصبح مقعد متاحًا. ويمكنك اختيار جلسة أخرى مؤهلة في جلساتي.`,
  ],
  [
    /^Waitlist update: (.+) has been cancelled$/,
    (x, t) => `تحديث قائمة الانتظار: أُلغيت جلسة ${t(m(x, 1))}`,
  ],
  [
    new RegExp(
      `^Hello (.+?), the session you were on the waitlist for, scheduled for (${DATE}), has been cancelled\\. Reason: (.+)\\. Your learning progress has been saved\\. Please visit My sessions to choose another available session\\.$`,
    ),
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، أُلغيت الجلسة التي كنت على قائمة انتظارها والمقررة في ${arabicQatarDates(m(x, 2))}. السبب: ${reasonOf(m(x, 3), t)}. تم حفظ تقدّمك التعليمي. يُرجى زيارة جلساتي لاختيار جلسة أخرى متاحة.`,
  ],
  [/^Your seat is confirmed: (.+)$/, (x, t) => `تم تأكيد مقعدك: ${t(m(x, 1))}`],
  [
    new RegExp(
      `^Hello (.+?), a seat has become available and your booking for (.+) on (${DATE}) is now confirmed\\. Please review it in My sessions\\.$`,
    ),
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، أصبح مقعد متاحًا وتم تأكيد حجزك في ${t(m(x, 2))} بتاريخ ${arabicQatarDates(m(x, 3))}. يُرجى مراجعته في جلساتي.`,
  ],

  // Seat offers (services/rsvps/offers.ts).
  [/^A seat is available: (.+)$/, (x, t) => `يتوفر مقعد: ${t(m(x, 1))}`],
  [
    new RegExp(
      `^Hello (.+?), a seat has opened on (.+) on (${DATE})\\. It is reserved for you until (${DATE})\\. Open My sessions to accept or decline\\. This is a demonstration message\\.$`,
    ),
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، أصبح مقعد متاحًا في ${t(m(x, 2))} بتاريخ ${arabicQatarDates(m(x, 3))}. وهو محجوز لك حتى ${arabicQatarDates(m(x, 4))}. افتح جلساتي للقبول أو الرفض. هذه رسالة تجريبية.`,
  ],
  [
    new RegExp(
      `^Hello (.+?), you accepted the seat offer\\. Your booking for (.+) on (${DATE}) is now confirmed\\.$`,
    ),
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، قبلت عرض المقعد. تم تأكيد حجزك في ${t(m(x, 2))} بتاريخ ${arabicQatarDates(m(x, 3))}.`,
  ],
  [/^Your seat offer expired: (.+)$/, (x, t) => `انتهت صلاحية عرض المقعد: ${t(m(x, 1))}`],
  [
    /^Hello (.+?), the seat offered to you on (.+) was not accepted in time and has gone to the next learner\. You can join the waitlist again if the session is still full\.$/,
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، لم يُقبل المقعد المعروض عليك في ${t(m(x, 2))} في الوقت المحدد، فانتقل إلى المتعلّم التالي. ويمكنك الانضمام إلى قائمة الانتظار مرة أخرى إذا كانت الجلسة لا تزال مكتملة العدد.`,
  ],

  // Late change requests and decisions.
  [
    /^Admin review requested: (\S+) wants to (cancel|reschedule) a booking$/,
    (x) =>
      `مراجعة مطلوبة من المسؤول: يريد ${m(x, 1)} ${x[2] === 'cancel' ? 'إلغاء' : 'إعادة جدولة'} حجز`,
  ],
  [
    new RegExp(
      `^Learner (\\S+) asked to (cancel|reschedule) their booking for (.+) on (${DATE}), inside the 24-hour self-service window\\. Reason: (.+)\\.$`,
    ),
    (x, t) =>
      `طلب المتعلّم ${m(x, 1)} ${x[2] === 'cancel' ? 'إلغاء' : 'إعادة جدولة'} حجزه في ${t(m(x, 3))} بتاريخ ${arabicQatarDates(m(x, 4))}، ضمن مهلة الـ 24 ساعة للخدمة الذاتية. السبب: ${reasonOf(m(x, 5), t)}.`,
  ],
  [
    /^Your change request was approved: (.+)$/,
    (x, t) => `تمت الموافقة على طلب التغيير: ${t(m(x, 1))}`,
  ],
  [/^Your change request was declined: (.+)$/, (x, t) => `تم رفض طلب التغيير: ${t(m(x, 1))}`],
  [
    /^Hello (.+?), the Academy approved your request\. Your place on (.+) has been released( and your learning progress is saved|, so you can choose another eligible session in My sessions)\.(?: Note from the Academy: (.+)\.)?$/,
    (x, t) => {
      const tail = x[3]?.startsWith(' and')
        ? 'وتم حفظ تقدّمك التعليمي'
        : 'لذا يمكنك اختيار جلسة أخرى مؤهلة في جلساتي'
      const note = x[4] ? ` ملاحظة من الأكاديمية: ${reasonOf(x[4], t)}.` : ''
      return `مرحبًا ${t(m(x, 1))}، وافقت الأكاديمية على طلبك. تم تحرير مقعدك في ${t(m(x, 2))}، ${tail}.${note}`
    },
  ],
  [
    /^Hello (.+?), the Academy reviewed your request and your booking for (.+) stays in place\.(?: Note from the Academy: (.+)\.)? Please contact the Academy through Help if you need support\.$/,
    (x, t) => {
      const note = x[3] ? ` ملاحظة من الأكاديمية: ${reasonOf(x[3], t)}.` : ''
      return `مرحبًا ${t(m(x, 1))}، راجعت الأكاديمية طلبك ويبقى حجزك في ${t(m(x, 2))} كما هو.${note} يُرجى التواصل مع الأكاديمية عبر المساعدة إذا احتجت إلى دعم.`
    },
  ],

  // Assignments and marking.
  [/^New submission to mark: (.+)$/, (x, t) => `تسليم جديد بانتظار التصحيح: ${t(m(x, 1))}`],
  [
    /^(.+?) submitted version (\d+) of (.+)\. Open Assignments in your trainer workspace to mark it\.$/,
    (x, t) =>
      `سلّم ${t(m(x, 1))} النسخة ${m(x, 2)} من ${t(m(x, 3))}. افتح المهام في مساحة عمل المدرّب لتصحيحها.`,
  ],
  [
    /^Hello (.+?), your trainer has returned your submission with feedback\. Please review it in Assignments and submit a revised version\.$/,
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، أعاد مدرّبك تسليمك مع ملاحظات. يُرجى مراجعته في المهام وتسليم نسخة معدّلة.`,
  ],
  [/^Your assignment has been approved: (.+)$/, (x, t) => `تمت الموافقة على مهمتك: ${t(m(x, 1))}`],
  [
    /^Hello (.+?), your trainer has approved version (\d+) of (.+) with a mark of ([\d.]+)\/100\. You can read the feedback in Assignments\.$/,
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، وافق مدرّبك على النسخة ${m(x, 2)} من ${t(m(x, 3))} بدرجة ${m(x, 4)}/100. يمكنك قراءة الملاحظات في المهام.`,
  ],
  [/^Your assignment mark has been updated: (.+)$/, (x, t) => `تم تحديث درجة مهمتك: ${t(m(x, 1))}`],
  [
    /^Hello (.+?), your trainer has corrected the mark for version (\d+) of (.+)\. Your mark is now ([\d.]+)\/100\. You can review it in Assignments\.$/,
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، صحّح مدرّبك درجة النسخة ${m(x, 2)} من ${t(m(x, 3))}. درجتك الآن ${m(x, 4)}/100. يمكنك مراجعتها في المهام.`,
  ],

  // Credentials and renewal.
  [
    /^Certificate (\S+) has expired\. Complete the short retraining path, then the refresher and the renewal check\.$/,
    (x) =>
      `انتهت صلاحية الشهادة ${m(x, 1)}. أكمل مسار إعادة التدريب القصير، ثم الدورة التنشيطية واختبار التجديد.`,
  ],
  [
    /^The renewal check for (\S+) was not passed \((\d+)%\)\. Complete the short retraining path, then try again\.$/,
    (x) =>
      `لم تجتز اختبار التجديد للشهادة ${m(x, 1)} (${m(x, 2)}%). أكمل مسار إعادة التدريب القصير، ثم حاول مرة أخرى.`,
  ],
  [
    /^New credential (\S+) was issued\. The earlier credential (\S+) is kept in your record as superseded\.$/,
    (x) =>
      `صدرت الشهادة الجديدة ${m(x, 1)}. وتبقى الشهادة السابقة ${m(x, 2)} في سجلك على أنها مستبدلة.`,
  ],
  [
    /^Renewal due: your (.+) certificate expires in (\d+) days?$/,
    (x, t) => `موعد التجديد: تنتهي شهادة ${t(m(x, 1))} خلال ${days(Number(x[2]))}`,
  ],
  [
    /^Your certificate (\S+) expires soon\. Open My Learning Record and choose Start renewal\. Reminder interval: (\d+) days before expiry \(demo setting\)\.$/,
    (x) =>
      `تنتهي شهادتك ${m(x, 1)} قريبًا. افتح سجلّي التعليمي واختر بدء التجديد. فترة التذكير: ${days(Number(x[2]))} قبل الانتهاء (إعداد تجريبي).`,
  ],
  [/^Your (.+) certificate has expired$/, (x, t) => `انتهت صلاحية شهادة ${t(m(x, 1))}`],
  [
    /^Certificate (\S+) is no longer valid\. It is not extended: start renewal to follow a short retraining path and earn a new credential\.$/,
    (x) =>
      `لم تعد الشهادة ${m(x, 1)} سارية. ولا تُمدّد: ابدأ التجديد لتتبع مسار إعادة تدريب قصيرًا وتحصل على شهادة جديدة.`,
  ],
  [
    /^External certificate approved: ([\d.]+) (hours|credits) CPD recognised$/,
    (x) =>
      `تمت الموافقة على الشهادة الخارجية: احتُسب منها ${m(x, 1)} ${unitAr(m(x, 1), m(x, 2))} CPD`,
  ],
  [
    /^(.+) is pending review \((\S+)\)\. It adds no approved CPD until it is reviewed\.$/,
    (x, t) =>
      `الشهادة ${t(m(x, 1))} بانتظار المراجعة (${m(x, 2)}). ولن تُضاف منها أي ساعات CPD معتمدة قبل مراجعتها.`,
  ],
  [
    /^(.+) is now counted in your CPD ledger\.$/,
    (x, t) => `أصبحت الشهادة ${t(m(x, 1))} محتسبة الآن في سجل CPD الخاص بك.`,
  ],

  // Accounts, approvals and assessments.
  [
    /^Hello (.+?), an Academy administrator has created your account\. Use the link in this demo message to set your password and complete your profile\. This is a demonstration email in the notification log; no external email was sent\.$/,
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، أنشأ أحد مسؤولي الأكاديمية حسابك. استخدم الرابط في هذه الرسالة التجريبية لتعيين كلمة المرور وإكمال ملفك الشخصي. هذا بريد تجريبي محاكى في سجل الإشعارات؛ لم يُرسل أي بريد خارجي.`,
  ],
  [/^New enrolment request (\S+)$/, (x) => `طلب تسجيل جديد ${m(x, 1)}`],
  [
    /^A learner asked to join Program ([A-Z])\. Review it under Enrolments and Approvals\.$/,
    (x) => `طلب متعلّم الانضمام إلى البرنامج ${m(x, 1)}. راجعه في التسجيلات والموافقات.`,
  ],
  [
    /^Your request (\S+) (approved|was not approved|needs more information)$/,
    (x) => `طلبك ${m(x, 1)} ${VERDICT_AR[m(x, 2)] ?? m(x, 2)}`,
  ],
  [
    /^Hello (.+?), your request (\S+) for (.+) (approved|was not approved|needs more information)\.(?: Note from the Academy: (.+?))? This is a demonstration message\.$/,
    (x, t) => {
      const note = x[5] ? ` ملاحظة من الأكاديمية: ${reasonOf(x[5], t)}` : ''
      return `مرحبًا ${t(m(x, 1))}، طلبك ${m(x, 2)} بشأن ${requestLabel(m(x, 3), t)} ${VERDICT_AR[m(x, 4)] ?? m(x, 4)}.${note} هذه رسالة تجريبية.`
    },
  ],
  [
    /^An administrator granted you one extra attempt for the (baseline|final) assessment\. You can start it from Assessments\.$/,
    (x) =>
      `منحك أحد المسؤولين محاولة إضافية في ${x[1] === 'baseline' ? 'التقييم الأساسي' : 'التقييم النهائي'}. يمكنك بدؤها من التقييمات.`,
  ],
  [
    /^Hello (.+?), your demo verification code is (\d+)\. It expires in (\d+) minutes\. This is a simulated email: no external email was sent\.$/,
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، رمز التحقق التجريبي الخاص بك هو ${m(x, 2)}. تنتهي صلاحيته خلال ${minutes(Number(x[3]))}. هذا بريد إلكتروني محاكى: لم يُرسل أي بريد خارجي.`,
  ],
  [
    /^Hello (.+?), use the demo link to choose a new password\. It expires in (\d+) minutes\. This is a simulated email: no external email was sent\.$/,
    (x, t) =>
      `مرحبًا ${t(m(x, 1))}، استخدم الرابط التجريبي لاختيار كلمة مرور جديدة. تنتهي صلاحيته خلال ${minutes(Number(x[2]))}. هذا بريد إلكتروني محاكى: لم يُرسل أي بريد خارجي.`,
  ],

  // Demo result modal after a reschedule or cancellation (rescheduleModalCopy, cancellationModalCopy).
  [
    /^Session (rescheduled|cancelled)\. In-app notifications have been created for (\d+) registered learners\. Demo emails have been generated in the notification log; no external emails were sent\.$/,
    (x) =>
      `${x[1] === 'rescheduled' ? 'تمت إعادة جدولة الجلسة' : 'أُلغيت الجلسة'}. أُنشئت إشعارات داخل التطبيق لعدد ${m(x, 2)} من المتعلّمين المسجّلين. وأُنشئت رسائل بريد تجريبية (محاكاة) في سجل الإشعارات؛ لم يُرسل أي بريد خارجي.`,
  ],
]
