import type { ArabicRule } from './types'

/**
 * Arabic seed and service copy owned by L3 academy management A: users, approvals, sessions,
 * trainers, programmes, courses, roles, audit and exports service copy.
 *
 * Keyed by the exact English text, which is never changed. Shown at render time through
 * `tr()` / `localised()` (client/src/i18n/localised.ts); Arabic is never stored in IndexedDB.
 * One English key must map to one Arabic value across every dictionary (unit test
 * client/src/i18n/__tests__/arabic-dictionaries.test.ts). Glossary: docs/ARABIC-GLOSSARY.md.
 */
export const COPY: Readonly<Record<string, string>> = {
  'Account registered': 'تم تسجيل الحساب',
  'Admin only, audited': 'للمسؤول فقط، مع تسجيل في سجل التدقيق',
  'Administrative changes': 'التغييرات الإدارية',
  'Administrator accounts cannot be suspended here': 'لا يمكن إيقاف حسابات المسؤولين هنا',
  'Advance or reset the demo clock': 'تقديم الساعة التجريبية أو إعادة ضبطها',
  'All Program A conditions passed': 'تحققت جميع شروط البرنامج A',
  'All Program A conditions verified': 'تم التحقق من جميع شروط البرنامج A',
  'All authorised programmes': 'جميع البرامج المصرّح بها',
  'All sessions': 'جميع الجلسات',
  'An account with this email already exists': 'يوجد حساب بهذا البريد الإلكتروني بالفعل',
  'Approve or reject enrolment and external-certificate requests':
    'الموافقة على طلبات التسجيل والشهادات الخارجية أو رفضها',
  'Assessment not found': 'لم يُعثر على التقييم',
  'Assigned learners; limited fields': 'المتعلّمون المُسنَدون؛ حقول محدودة',
  'Assigned sessions/submissions': 'الجلسات والتسليمات المُسنَدة',
  'Assignment approved': 'تم اعتماد المهمة',
  'Assignment returned for revision': 'أُعيدت المهمة للتعديل',
  'Authorised Academy scope': 'نطاق الأكاديمية المصرّح به',
  'Authorised admin': 'المسؤول المصرّح له',
  'Authorised admin only': 'المسؤول المصرّح له فقط',
  'Authorised admin, audited': 'المسؤول المُصرَّح له، مع تسجيل في سجل التدقيق',
  'Authorised admin, reason recorded': 'المسؤول المُصرَّح له، مع تسجيل السبب',
  'Authorised admin, reason required, audited':
    'المسؤول المُصرَّح له، مع سبب إلزامي وتسجيل في سجل التدقيق',
  'Authorised read-only analytics': 'تحليلات مصرّح بها للقراءة فقط',
  'Authorised reports': 'التقارير المصرّح بها',
  Blocked: 'محظور',
  'Book, cancel and reschedule own sessions': 'حجز جلساته وإلغاؤها وإعادة جدولتها',
  'Certificate issued': 'تم إصدار الشهادة',
  'Certificate revoked': 'تم إلغاء الشهادة',
  'Change paths or certificates': 'تغيير المسارات أو الشهادات',
  'Change security and integration configuration': 'تغيير إعدادات الأمان والتكامل',
  'Choose an organisation from the list': 'اختر جهة من القائمة',
  'Controlled fields; no real identity data in demo':
    'حقول مقيّدة؛ لا بيانات هوية حقيقية في العرض التجريبي',
  'Course not found': 'لم يُعثر على الدورة',
  'Create sessions': 'إنشاء الجلسات',
  'Create the trainer profile in Trainer management before granting the trainer role':
    'أنشئ ملف المدرّب في إدارة المدرّبين قبل منح دور المدرّب',
  'Demo administrator only': 'مسؤول العرض التجريبي فقط',
  'Demo data has been reset to the snapshot. All learner and training data is fictional.':
    'أُعيد ضبط البيانات التجريبية إلى اللقطة. جميع بيانات المتعلّمين والتدريب وهمية.',
  'Demo snapshot restored from the demo controls':
    'استُعيدت اللقطة التجريبية من أدوات العرض التجريبي',
  'Demonstration administrator only': 'مسؤول العرض التجريبي فقط',
  'Edit, reschedule or cancel sessions': 'تعديل الجلسات أو إعادة جدولتها أو إلغاؤها',
  'Explicit choice with demo approval': 'اختيار صريح مع موافقة تجريبية',
  'Export learner personal data': 'تصدير البيانات الشخصية للمتعلّمين',
  'Export marks': 'تصدير الدرجات',
  'Fictional learner added by an administrator': 'متعلّم وهمي أضافه مسؤول',
  'Grant an extra assessment attempt': 'منح محاولة تقييم إضافية',
  'Hidden by default; no QID': 'مخفية افتراضيًا؛ بلا رقم QID',
  'Illustrative sample': 'نموذج توضيحي',
  'Invitation already in the demo log; no duplicate created':
    'الدعوة موجودة بالفعل في السجل التجريبي؛ لم تُنشأ نسخة مكررة',
  'Learners choose Program A explicitly; a demo approval rule confirms the enrolment. Existing accounts keep their other enrolments.':
    'يختار المتعلّمون البرنامج A صراحةً، وتؤكّد قاعدة موافقة تجريبية التسجيل. وتحتفظ الحسابات الحالية بتسجيلاتها الأخرى.',
  'Lock or unlock learner accounts': 'قفل حسابات المتعلّمين أو فتحها',
  'Manage credential rules, renewals and CPD settings':
    'إدارة قواعد الشهادات والتجديدات وإعدادات CPD',
  'Manage permissions': 'إدارة الصلاحيات',
  'Manage the content library and packages': 'إدارة مكتبة المحتوى والحزم',
  'Mark attendance and work': 'تسجيل الحضور وتصحيح الأعمال',
  No: 'لا',
  'No Academy-wide access': 'لا وصول على مستوى الأكاديمية',
  'No change to the approved programmes': 'لا يوجد تغيير في البرامج المعتمدة',
  'Only learner accounts can be locked or unlocked here':
    'يقتصر القفل وإلغاؤه هنا على حسابات المتعلّمين',
  'Only learner accounts can be suspended here': 'يقتصر الإيقاف هنا على حسابات المتعلّمين',
  'Only learner accounts with a profile can be enrolled':
    'يقتصر التسجيل على حسابات المتعلّمين التي لديها ملف شخصي',
  'Only learner profiles can be edited here': 'يقتصر التعديل هنا على ملفات المتعلّمين',
  'Only learners are invited from here': 'تُرسَل الدعوات للمتعلّمين فقط من هنا',
  'Open visitor registration (default)': 'تسجيل مفتوح للزوار (افتراضي)',
  'Optional learner ID and score only': 'رقم المتعلّم والدرجة فقط، اختياريًا',
  'Own assigned sessions; programme reassignment needs an admin':
    'الجلسات المُسنَدة إليه؛ وتتطلب إعادة إسناد البرنامج موافقة مسؤول',
  'Own bookings, within the 24-hour policy': 'حجوزاته، ضمن سياسة الـ24 ساعة',
  'Own only': 'الخاص به فقط',
  'Own permitted fields': 'حقوله المسموح بها',
  'Own permitted programmes': 'برامجه المسموح بها',
  'Own results only': 'نتائجه فقط',
  'Own submissions': 'تسليماته',
  'Permitted report scope': 'نطاق التقارير المسموح به',
  'Programme not found': 'لم يُعثر على البرنامج',
  'Programme rules met; no certificate': 'استُوفيت قواعد البرنامج؛ لا توجد شهادة',
  'Public visitor registration enrols in Program B by default.':
    'يُسجَّل الزوار عبر التسجيل العام في البرنامج B افتراضيًا.',
  'Reset demo data': 'إعادة ضبط البيانات التجريبية',
  'Review and administer': 'المراجعة والإدارة',
  'Revoke or reissue certificates': 'إلغاء الشهادات أو إعادة إصدارها',
  'Role does not allow this export': 'لا يسمح الدور بهذا التصدير',
  'Seeded historical demo activity only. Not an actual Qatar Tourism programme.':
    'نشاط تجريبي سابق مُعدّ مسبقًا فقط. وليس برنامجًا فعليًا لقطر للسياحة.',
  'Submit assignments': 'تسليم المهام',
  'The account already has this role': 'للحساب هذا الدور بالفعل',
  'The account is already active': 'الحساب نشط بالفعل',
  'The account is already locked': 'الحساب مقفل بالفعل',
  'The account is already suspended': 'الحساب موقوف بالفعل',
  'The account is not locked': 'الحساب غير مقفل',
  'The pass mark is unchanged': 'درجة النجاح لم تتغيّر',
  'This account is disabled. Reactivate it before locking or unlocking.':
    'هذا الحساب معطّل. أعد تفعيله قبل قفله أو إلغاء قفله.',
  'Trainer account provisioned by an administrator': 'أنشأ المسؤول حساب المدرّب',
  'Trainer not found': 'لم يُعثر على المدرّب',
  'Use AI Analytics': 'استخدام تحليلات الذكاء الاصطناعي',
  'User not found': 'لم يُعثر على المستخدم',
  'View audit events': 'عرض أحداث التدقيق',
  'View email, phone or identity data': 'عرض البريد الإلكتروني أو الهاتف أو بيانات الهوية',
  'View profile and learning': 'عرض الملف الشخصي والتعلّم',
  'Yes with audit trail': 'نعم، مع سجل تدقيق',
  'You cannot change your own role': 'لا يمكنك تغيير دورك',
  'You cannot suspend your own account': 'لا يمكنك إيقاف حسابك',
  'Your role does not allow this export. Contact the Academy administrator.':
    'لا يسمح دورك بهذا التصدير. تواصل مع مسؤول الأكاديمية.',
}

/** Template sentences built from seed text. Checked after the exact-text dictionaries. */
export const RULES: readonly ArabicRule[] = [
  // approvals.rules.txt
  // Approval decision notifications (services/approvals/decide.ts), stored in English.
  [
    /^Your request (REQ-\d+) (approved|was not approved|needs more information)$/,
    (m) =>
      `طلبك ${m[1]} ${{ approved: 'تمت الموافقة عليه', 'was not approved': 'لم تتم الموافقة عليه', 'needs more information': 'يحتاج إلى معلومات إضافية' }[m[2] as string]}`,
  ],
  [
    /^Hello (.+?), your request (REQ-\d+) for (.+) (approved|was not approved|needs more information)\.(?: Note from the Academy: (.+?))? This is a demonstration message\.$/s,
    (m, translate) => {
      const verdict = {
        approved: 'تمت الموافقة عليه',
        'was not approved': 'لم تتم الموافقة عليه',
        'needs more information': 'يحتاج إلى معلومات إضافية',
      }[m[4] as string]
      const target = (m[3] as string)
        .replace(/^Program ([A-Z])$/, 'البرنامج $1')
        .replace(/^the programme$/, 'البرنامج')
        .replace(/^external certificate$/, 'شهادة خارجية')
      const note = m[5] ? ` ملاحظة من الأكاديمية: ${translate(m[5])}` : ''
      return `مرحبًا ${translate(m[1] as string)}، طلبك ${m[2]} بشأن ${translate(target)} ${verdict}.${note} هذه رسالة تجريبية.`
    },
  ],
  // programmes.rules.txt
  [
    /^Program ([A-C]) does not issue certificates\. Certification stays off\.$/,
    (m) => `البرنامج ${m[1]} لا يصدر شهادات. ويبقى الاعتماد معطّلًا.`,
  ],
  // users.rules.txt
  // User management timeline (services/users/timeline.ts) and enrolment errors.
  [/^Learner ID (\S+)$/, (m) => `رقم المتعلّم ${m[1]}`],
  [/^Enrolled in Program ([ABC])$/, (m) => `التسجيل في البرنامج ${m[1]}`],
  [/^Started Program ([ABC])$/, (m) => `بدء البرنامج ${m[1]}`],
  [/^Completed Program ([ABC])$/, (m) => `إكمال البرنامج ${m[1]}`],
  [
    /^This learner is already enrolled in Program ([ABC])$/,
    (m) => `هذا المتعلّم مسجّل بالفعل في البرنامج ${m[1]}`,
  ],
  [/^Program ([ABC]) is not open for enrolment$/, (m) => `البرنامج ${m[1]} غير مفتوح للتسجيل`],
  [/^(.+) submitted \(Program ([ABC])\)$/, (m, t) => `تسليم ${t(m[1] ?? '')} (البرنامج ${m[2]})`],
  [/^(.+) submitted \(version (\d+)\)$/, (m, t) => `تسليم ${t(m[1] ?? '')} (الإصدار ${m[2]})`],
  [/^Score (\d+) of 100, version (.+)$/, (m) => `الدرجة ${m[1]} من 100، الإصدار ${m[2]}`],
  [/^Score (\d+) of 100$/, (m) => `الدرجة ${m[1]} من 100`],
  [
    /^AI practice completed \((voice|text)\)$/,
    (m) => `اكتمل التدريب بالذكاء الاصطناعي (${m[1] === 'voice' ? 'صوتي' : 'نصي'})`,
  ],
  [/^Scenario (\S+), score (\d+) of 100$/, (m) => `السيناريو ${m[1]}، الدرجة ${m[2]} من 100`],
  [
    /^Booking (confirmed|waitlisted|cancelled|moved|offered): (.+)$/,
    (m, t) =>
      `الحجز ${
        (
          {
            confirmed: 'مؤكد',
            waitlisted: 'في قائمة الانتظار',
            cancelled: 'ملغى',
            moved: 'منقول',
            offered: 'معروض',
          } as Record<string, string>
        )[m[1] ?? ''] ?? m[1]
      }: ${t(m[2] ?? '')}`,
  ],
  [
    /^Attendance recorded: (attended|late|absent|excused)$/,
    (m) =>
      `تسجيل الحضور: ${
        (
          { attended: 'حاضر', late: 'متأخر', absent: 'غائب', excused: 'معذور' } as Record<
            string,
            string
          >
        )[m[1] ?? ''] ?? m[1]
      }`,
  ],
  [/^(SES-[A-Z0-9-]+) with (.+)$/, (m, t) => `${m[1]} مع ${t(m[2] ?? '')}`],
  [/^(SES-[A-Z0-9-]+) (.+)$/, (m, t) => `${m[1]} ${t(m[2] ?? '')}`],
  [
    /^(Demo email|In-app): (simulated|queued|sent|failed)$/,
    (m) =>
      `${m[1] === 'Demo email' ? 'بريد تجريبي' : 'داخل التطبيق'}: ${
        (
          { simulated: 'محاكى', queued: 'في الانتظار', sent: 'مُرسَل', failed: 'فشل' } as Record<
            string,
            string
          >
        )[m[2] ?? ''] ?? m[2]
      }`,
  ],
  [/^Audit: (.+)$/, (m) => `التدقيق: ${m[1]}`],
  [
    /^(.+) \((admin|trainer|learner|system)\)(?:\. ([\s\S]+))?$/,
    (m, t) =>
      `${t(m[1] ?? '')} (${
        (
          { admin: 'مسؤول', trainer: 'مدرّب', learner: 'متعلّم', system: 'النظام' } as Record<
            string,
            string
          >
        )[m[2] ?? ''] ?? m[2]
      })${m[3] ? `. ${t(m[3])}` : ''}`,
  ],
]
