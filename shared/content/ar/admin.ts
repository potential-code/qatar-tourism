import { COPY_AI, RULES_AI } from './admin-ai'
import type { ArabicRule } from './types'

/**
 * Arabic seed and service copy owned by L2 analytics: admin dashboard, reports and AI analytics
 * service copy (report columns, filters, metric names).
 *
 * Keyed by the exact English text, which is never changed. Shown at render time through
 * `tr()` / `localised()` (client/src/i18n/localised.ts); Arabic is never stored in IndexedDB.
 * One English key must map to one Arabic value across every dictionary (unit test
 * client/src/i18n/__tests__/arabic-dictionaries.test.ts). Glossary: docs/ARABIC-GLOSSARY.md.
 *
 * Generic status words (Completed, In progress, Approved…) are not repeated here: report cells
 * fall back to `common:status.*`. AI Analytics answer copy lives in `admin-ai.ts`.
 */

/** Metric names and governed definitions (client/src/services/analytics/registry.ts). */
const METRICS: Record<string, string> = {
  'Unique learners': 'المتعلّمون الفريدون',
  'Distinct learner IDs in the selected cohort.': 'أرقام المتعلّمين دون تكرار في المجموعة المحددة.',
  'Active learners': 'المتعلّمون النشطون',
  'Learners with at least one recorded learning activity in the last 30 days as of the demo reporting date.':
    'المتعلّمون الذين لديهم نشاط تعلّم مسجّل واحد على الأقل خلال آخر 30 يومًا حتى تاريخ التقرير التجريبي.',
  Enrolments: 'التسجيلات',
  'Programme registrations, allowing more than one per learner.':
    'التسجيلات في البرامج، ويمكن أن يكون للمتعلّم أكثر من تسجيل.',
  Completions: 'حالات الإكمال',
  'Enrolments with status Completed under their programme rules.':
    'التسجيلات التي حالتها مكتمل وفق قواعد برنامجها.',
  'Completion rate': 'معدل الإكمال',
  'Completed enrolments divided by eligible enrolments in the same filtered cohort.':
    'التسجيلات المكتملة مقسومة على التسجيلات المؤهلة في المجموعة المصفّاة نفسها.',
  'Pending assessments': 'تقييمات معلّقة',
  'Latest assignment or short-response submissions that are submitted or under review and awaiting a trainer mark.':
    'أحدث المهام أو الإجابات القصيرة المُرسَلة أو قيد المراجعة والتي تنتظر تقييم المدرّب.',
  'Upcoming sessions': 'الجلسات القادمة',
  'Published or full sessions starting after the demo reporting date. Responds to the programme filter only.':
    'الجلسات المنشورة أو الممتلئة التي تبدأ بعد تاريخ التقرير التجريبي. تستجيب لعامل تصفية البرنامج فقط.',
  'A certificates issued': 'شهادات البرنامج A الصادرة',
  'Issued, non-revoked Program A certificates. Programs B and C do not certify.':
    'شهادات البرنامج A الصادرة غير الملغاة. البرنامجان B وC لا يمنحان شهادات.',
  'Attendance rate': 'معدل الحضور',
  'Attended or late records divided by due, non-cancelled session bookings for learners in the cohort.':
    'سجلات الحضور في الموعد أو المتأخر مقسومة على حجوزات الجلسات المستحقة غير الملغاة لمتعلّمي المجموعة.',
  'Learning improvement': 'تحسّن التعلّم',
  'Paired pre and post assessment scores for the same enrolment (latest submitted attempt of each). Gain is post minus pre in percentage points.':
    'درجات التقييم القبلي والبعدي المقترنة للتسجيل نفسه (أحدث محاولة مُرسَلة لكل منهما). التحسّن هو درجة البعدي مطروحًا منها درجة القبلي، بالنقاط المئوية.',
  'Inactive 14 days': 'غير نشط منذ 14 يومًا',
  'Learners with an open enrolment whose last recorded activity is 14 or more days before the demo reporting date. Learners who have not started are excluded.':
    'المتعلّمون الذين لديهم تسجيل مفتوح وكان آخر نشاط مسجّل لهم قبل 14 يومًا أو أكثر من تاريخ التقرير التجريبي. ويُستبعد من لم يبدأ بعد.',
  'Trainer marking backlog': 'تراكم التقييم لدى المدرّبين',
  'Submissions awaiting each marking trainer plus draft session scores. Overdue after 5 days (demo default).':
    'المهام المُرسَلة التي تنتظر كل مدرّب مقيِّم إضافة إلى درجات الجلسات المسودة. تُعدّ متأخرة بعد 5 أيام (إعداد تجريبي افتراضي).',
  'Sessions nearing capacity': 'جلسات تقترب من السعة القصوى',
  'Upcoming sessions with confirmed bookings at 80% of capacity or more.':
    'الجلسات القادمة التي بلغت حجوزاتها المؤكدة 80% من السعة أو أكثر.',
  'Certificates expiring': 'شهادات تقترب من انتهاء الصلاحية',
  'Program A credentials that are not revoked or superseded and expire within the stated number of days after the demo date. Validity is a demo setting, subject to Qatar Tourism confirmation.':
    'شهادات البرنامج A غير الملغاة وغير المستبدلة التي تنتهي صلاحيتها خلال عدد الأيام المحدد بعد التاريخ التجريبي. مدة الصلاحية إعداد تجريبي يخضع لتأكيد قطر للسياحة.',
  'Waitlisted learners': 'متعلّمون في قائمة الانتظار',
  'Distinct learners waiting for a seat, or holding a seat offer, on an upcoming session. A waitlisted learner is never counted as attending.':
    'المتعلّمون الذين ينتظرون مقعدًا أو لديهم عرض مقعد في جلسة قادمة، ويُحتسب كل منهم مرة واحدة. ولا يُحتسب المتعلّم في قائمة الانتظار حاضرًا أبدًا.',
  'Assessment pass rate': 'معدل النجاح في التقييم',
  'Learners whose counted post-assessment score meets the pass mark of its rule, divided by learners with a decided post-assessment, by programme and language of the attempt. The pre-assessment has no pass gate.':
    'المتعلّمون الذين بلغت درجة تقييمهم البعدي المعتمدة درجة النجاح في قاعدتها، مقسومين على المتعلّمين الذين حُسم تقييمهم البعدي، حسب البرنامج ولغة المحاولة. لا يشترط التقييم القبلي درجة نجاح.',
  'Failed CRM events': 'أحداث CRM الفاشلة',
  'Simulated CRM events with status Failed, plus events held as a mapping or identity Conflict, which need an action before they can process. No network call is made.':
    'أحداث CRM المحاكاة بحالة فشل، إضافة إلى الأحداث المعلّقة بسبب تعارض في الربط أو الهوية، وتحتاج إلى إجراء قبل معالجتها. لا يُجرى أي اتصال بالشبكة.',
}

/** Shared admin labels (shared/schemas/admin-labels.ts) and dashboard metric pieces. */
const LABELS: Record<string, string> = {
  'Program A': 'البرنامج A',
  'Program B': 'البرنامج B',
  'Program C': 'البرنامج C',
  'Awaiting review': 'بانتظار المراجعة',
  'Hotel and accommodation': 'الفنادق والإقامة',
  'Tour operator': 'منظّم رحلات سياحية',
  Transport: 'النقل',
  'Travel trade': 'قطاع السفر',
  'Attraction or venue': 'معلم أو موقع سياحي',
  'Public sector': 'القطاع العام',
  Education: 'التعليم',
  Independent: 'مستقل',
  Other: 'أخرى',
  'Student or trainee': 'طالب أو متدرّب',
  'Entry level': 'مستوى مبتدئ',
  'Experienced professional': 'محترف ذو خبرة',
  Supervisor: 'مشرف',
  Manager: 'مدير',
  'Senior leader': 'قيادي أول',
  'Independent professional': 'محترف مستقل',
  'Guest services': 'خدمات الضيوف',
  'Front office': 'المكتب الأمامي',
  Guiding: 'الإرشاد السياحي',
  'Driver or transport': 'سائق أو نقل',
  Sales: 'المبيعات',
  Operations: 'العمليات',
  Training: 'التدريب',
  Management: 'الإدارة',
  'Less than 1 year': 'أقل من سنة',
  '1 to 3 years': 'من سنة إلى 3 سنوات',
  '4 to 7 years': 'من 4 إلى 7 سنوات',
  '8 years or more': '8 سنوات أو أكثر',
  Storytelling: 'السرد القصصي',
  Leadership: 'القيادة',
  'Registration date': 'تاريخ التسجيل',
  'Last activity date': 'تاريخ آخر نشاط',
  'Completion date': 'تاريخ الإكمال',
  'Inactive 14+ days': 'غير نشط منذ 14 يومًا أو أكثر',
  'Foundation quiz below pass mark': 'الاختبار التأسيسي دون درجة النجاح',
  'Absent from session': 'غائب عن الجلسة',
  'Marking overdue': 'التقييم متأخر',
  Enrolled: 'مسجّل',
  Started: 'بدأ',
  'Level 1 learning complete': 'اكتمل تعلّم المستوى الأول',
  'Session attended and assignment submitted': 'حضر الجلسة وسلّم المهمة',
  'Completed and certified': 'مكتمل وحاصل على الشهادة',
  'Core lessons complete': 'اكتملت الدروس الأساسية',
  'Practice and short response submitted': 'سُلّم التدريب والإجابة القصيرة',
  'Completed (no certificate)': 'مكتمل (دون شهادة)',
  'Sample overview complete': 'اكتملت النظرة العامة النموذجية',
  'Live online': 'مباشر عبر الإنترنت',
}

/** Report titles, descriptions and search hints (services/reports, features/reports/utils/meta). */
const REPORTS: Record<string, string> = {
  'Program A users': 'مستخدمو البرنامج A',
  'Program B users': 'مستخدمو البرنامج B',
  'Program C users': 'مستخدمو البرنامج C',
  'Tourism Service Professional enrolments.': 'التسجيلات في برنامج محترف الخدمة السياحية.',
  'Visitor Service Essentials enrolments.': 'التسجيلات في برنامج أساسيات خدمة الزوار.',
  'Destination Storytelling sample enrolments.': 'تسجيلات نموذجية في برنامج سرد قصة الوجهة.',
  'All learners': 'جميع المتعلّمين',
  'Every enrolment across the three programmes.': 'جميع التسجيلات في البرامج الثلاثة.',
  Trainers: 'المدرّبون',
  'Ten fictional trainers, sessions and marking workload.':
    'عشرة مدرّبين افتراضيين، وجلساتهم، وعبء التقييم لديهم.',
  'Trainer ID, name, expertise, programme': 'رقم المدرّب، الاسم، الخبرة، البرنامج',
  'Sessions and attendance': 'الجلسات والحضور',
  'All sample sessions, bookings and attendance.': 'جميع الجلسات النموذجية والحجوزات والحضور.',
  'Session ID, title, trainer, venue': 'رقم الجلسة، العنوان، المدرّب، المكان',
  'Assessments and improvement': 'التقييمات والتحسّن',
  'Assessment attempts and paired improvement.': 'محاولات التقييم والتحسّن المقترن.',
  'Assessment results': 'نتائج التقييم',
  'Pre and post outcomes per learner: attempts, language, pass or fail and best score.':
    'نتائج التقييم القبلي والبعدي لكل متعلّم: المحاولات، واللغة، والنجاح أو عدمه، وأفضل درجة.',
  'Learner ID, name, assessment, language': 'رقم المتعلّم، الاسم، التقييم، اللغة',
  Assignments: 'المهام',
  'Practical assignments and short responses.': 'المهام العملية والإجابات القصيرة.',
  'Program A credentials with validity, expiry and renewal. B and C are excluded.':
    'شهادات البرنامج A مع الصلاحية وتاريخ الانتهاء والتجديد. يُستبعد البرنامجان B وC.',
  'Certificate ID, learner ID, name': 'رقم الشهادة، رقم المتعلّم، الاسم',
  'Notifications and exports': 'الإشعارات وعمليات التصدير',
  'Notification delivery states and export events.': 'حالات تسليم الإشعارات وأحداث التصدير.',
  'Event, session or report, actor, event ID': 'الحدث، الجلسة أو التقرير، المنفّذ، رقم الحدث',
  Approvals: 'الموافقات',
  'Enrolment and external-certificate requests by status and reviewer.':
    'طلبات التسجيل والشهادات الخارجية حسب الحالة والمراجِع.',
  'Request ID, type, learner ID, name': 'رقم الطلب، النوع، رقم المتعلّم، الاسم',
  'External certificate review': 'مراجعة الشهادات الخارجية',
  'External certificates, claimed and recognised CPD, and review status.':
    'الشهادات الخارجية، وساعات CPD المطالب بها والمعترف بها، وحالة المراجعة.',
  'Learner ID, name, certificate, issuer, reference':
    'رقم المتعلّم، الاسم، الشهادة، جهة الإصدار، المرجع',
  Waitlist: 'قائمة الانتظار',
  'Learners waiting for a seat or holding an offer on upcoming sessions.':
    'المتعلّمون الذين ينتظرون مقعدًا أو لديهم عرض مقعد في الجلسات القادمة.',
  'Session, learner ID, name': 'الجلسة، رقم المتعلّم، الاسم',
  'Locked accounts': 'الحسابات المقفلة',
  'Locked and disabled learner accounts with reason and who changed them.':
    'حسابات المتعلّمين المقفلة والمعطّلة مع السبب ومن غيّرها.',
  'Learner ID, name, reason': 'رقم المتعلّم، الاسم، السبب',
  'CPD progress': 'التقدّم في CPD',
  'Earned, pending and remaining CPD per learner against the demo target.':
    'ساعات CPD المكتسبة والمعلّقة والمتبقية لكل متعلّم مقارنة بالهدف التجريبي.',
  'Learner ID, name': 'رقم المتعلّم، الاسم',
  'Content by language and format': 'المحتوى حسب اللغة والصيغة',
  'English and Arabic SCORM and xAPI packages with launches and completions.':
    'حزم SCORM وxAPI باللغتين الإنجليزية والعربية مع مرات التشغيل والإكمال.',
  'Package ID, title, format, language': 'رقم الحزمة، العنوان، الصيغة، اللغة',
  'CRM sync status': 'حالة المزامنة مع CRM',
  'Simulated CRM events by direction, status, attempts and error.':
    'أحداث CRM المحاكاة حسب الاتجاه والحالة والمحاولات والخطأ.',
  'Event ID, entity, direction, learner ID, error':
    'رقم الحدث، الكيان، الاتجاه، رقم المتعلّم، الخطأ',
  'Learners requiring attention': 'متعلّمون بحاجة إلى متابعة',
  'Open enrolments with an issue to act on.': 'تسجيلات مفتوحة فيها مشكلة تستدعي إجراءً.',
  'One row per Program A enrolment.': 'صف واحد لكل تسجيل في البرنامج A.',
  'One row per Program B enrolment.': 'صف واحد لكل تسجيل في البرنامج B.',
  'One row per Program C enrolment.': 'صف واحد لكل تسجيل في البرنامج C.',
  'One row per enrolment. A learner enrolled in two programmes appears once per programme.':
    'صف واحد لكل تسجيل. يظهر المتعلّم المسجّل في برنامجين مرة في كل برنامج.',
  'All ten fictional trainers, their sessions and their marking workload.':
    'جميع المدرّبين الافتراضيين العشرة، وجلساتهم، وعبء التقييم لديهم.',
  'All 30 sample sessions with bookings, waitlists and recorded attendance.':
    'جميع الجلسات النموذجية الثلاثين مع الحجوزات وقوائم الانتظار والحضور المسجّل.',
  'Every submitted assessment attempt, with the paired improvement on post attempts.':
    'كل محاولة تقييم مُرسَلة، مع التحسّن المقترن في محاولات التقييم البعدي.',
  'Pre and post assessment outcomes per learner: attempts used, language, pass or fail and the score that counts. Demo settings, subject to Qatar Tourism confirmation.':
    'نتائج التقييم القبلي والبعدي لكل متعلّم: المحاولات المستخدمة، واللغة، والنجاح أو عدمه، والدرجة المعتمدة. إعدادات تجريبية تخضع لتأكيد قطر للسياحة.',
  'Every submitted version of the A practical assignment and the B short response.':
    'كل نسخة مُرسَلة من المهمة العملية للبرنامج A والإجابة القصيرة للبرنامج B.',
  'Program A credentials with validity, expiry and renewal. Programs B and C do not issue certificates. State follows the demo clock; validity and CPD are demo settings, subject to Qatar Tourism confirmation.':
    'شهادات البرنامج A مع الصلاحية وتاريخ الانتهاء والتجديد. لا يصدر البرنامجان B وC شهادات. تتبع الحالة الساعة التجريبية، والصلاحية وCPD إعدادات تجريبية تخضع لتأكيد قطر للسياحة.',
  'Notification events by delivery state, and every report export, allowed or denied.':
    'أحداث الإشعارات حسب حالة التسليم، وكل عملية تصدير للتقارير، مسموح بها أو مرفوضة.',
  'Open enrolments with an inactivity, prerequisite, attendance, revision or marking issue.':
    'تسجيلات مفتوحة فيها مشكلة في النشاط أو المتطلبات السابقة أو الحضور أو المراجعة أو التقييم.',
  'Enrolment and external-certificate requests with reviewer and status. The dashboard Pending approvals count is the Pending review filter of this table.':
    'طلبات التسجيل والشهادات الخارجية مع المراجِع والحالة. عدد الموافقات المعلّقة في لوحة المعلومات هو عامل التصفية «قيد المراجعة» في هذا الجدول.',
  'External certificates submitted by learners, with claimed and recognised CPD. Only verified certificates add approved CPD; they stay separate from Academy-issued credentials.':
    'الشهادات الخارجية التي أرسلها المتعلّمون، مع ساعات CPD المطالب بها والمعترف بها. لا تضيف ساعات CPD معتمدة إلا الشهادات الموثّقة، وتبقى منفصلة عن الشهادات التي تصدرها الأكاديمية.',
  'Learners waiting for a seat or holding an offer on upcoming sessions. A waitlisted learner is never recorded as attending. The dashboard count is the number of distinct learners in this table.':
    'المتعلّمون الذين ينتظرون مقعدًا أو لديهم عرض مقعد في الجلسات القادمة. لا يُسجَّل المتعلّم في قائمة الانتظار حاضرًا أبدًا. العدد في لوحة المعلومات هو عدد المتعلّمين دون تكرار في هذا الجدول.',
  'Learner accounts that are locked or disabled. Locking blocks sign-in but keeps history, results and credentials. Account status is separate from approval, certificate validity and licence status.':
    'حسابات المتعلّمين المقفلة أو المعطّلة. يمنع القفل تسجيل الدخول لكنه يحتفظ بالسجل والنتائج والشهادات. حالة الحساب منفصلة عن الموافقة وصلاحية الشهادة وحالة الترخيص.',
  'Earned, pending and remaining CPD per learner for the demo cycle. Demo settings, subject to Qatar Tourism confirmation. Hours and credits are only combined through the configured conversion.':
    'ساعات CPD المكتسبة والمعلّقة والمتبقية لكل متعلّم في فترة CPD التجريبية. إعدادات تجريبية تخضع لتأكيد قطر للسياحة. لا تُجمع الساعات والنقاط إلا عبر معامل التحويل المُعدّ.',
  'Each English and Arabic package of the Content Library with its format, version, learner launches and completions. xAPI events come from the simulated learning record store.':
    'كل حزمة إنجليزية وعربية في مكتبة المحتوى مع صيغتها وإصدارها ومرات تشغيل المتعلّمين والإكمال. تأتي أحداث xAPI من مخزن سجلات التعلّم المحاكى.',
  'Every simulated CRM event with direction, status, attempts and readable error. The dashboard CRM card pending count is the Queued filter; failed is Failed plus Conflict. No network call is made.':
    'كل حدث CRM محاكى مع الاتجاه والحالة والمحاولات ورسالة خطأ مقروءة. عدد الأحداث المعلّقة في بطاقة CRM بلوحة المعلومات هو عامل التصفية «في قائمة الإرسال»، والفاشلة هي «فشل» إضافة إلى «تعارض». لا يُجرى أي اتصال بالشبكة.',
}

/** Report column headers and summary labels (services/reports/definitions). */
const COLUMNS: Record<string, string> = {
  'Learner ID': 'رقم المتعلّم',
  Name: 'الاسم',
  Email: 'البريد الإلكتروني',
  Programme: 'البرنامج',
  Organisation: 'الجهة',
  'Organisation type': 'نوع الجهة',
  'Job title': 'المسمى الوظيفي',
  Seniority: 'المستوى الوظيفي',
  Path: 'المسار',
  'Enrolment date': 'تاريخ التسجيل في البرنامج',
  Status: 'الحالة',
  'Current stage': 'المرحلة الحالية',
  Progress: 'التقدّم',
  'Pre score': 'الدرجة القبلية',
  'Post score': 'الدرجة البعدية',
  'Improvement (pp)': 'التحسّن (نقطة مئوية)',
  'Last activity': 'آخر نشاط',
  'Trainer ID': 'رقم المدرّب',
  Expertise: 'الخبرة',
  'Assigned programmes': 'البرامج المسندة',
  Format: 'الصيغة',
  Languages: 'اللغات',
  'Attendance records': 'سجلات الحضور',
  'Pending marking': 'بانتظار التقييم',
  'Oldest wait (days)': 'أطول انتظار (بالأيام)',
  Rows: 'الصفوف',
  'Session ID': 'رقم الجلسة',
  Title: 'العنوان',
  Trainer: 'المدرّب',
  'Date and time (Qatar time)': 'التاريخ والوقت (بتوقيت قطر)',
  Venue: 'المكان',
  Capacity: 'السعة',
  RSVPs: 'تأكيدات الحضور',
  Attendance: 'الحضور',
  Sessions: 'الجلسات',
  'Confirmed RSVPs': 'تأكيدات الحضور المؤكدة',
  'Sessions with attendance': 'جلسات سُجّل فيها الحضور',
  Learner: 'المتعلّم',
  Version: 'الإصدار',
  Attempt: 'المحاولة',
  Language: 'اللغة',
  Score: 'الدرجة',
  'Submission date': 'تاريخ التسليم',
  Marker: 'المقيِّم',
  Feedback: 'الملاحظات',
  'Below pass mark': 'دون درجة النجاح',
  'Baseline recorded': 'سُجّل التقييم الأساسي',
  Attempts: 'المحاولات',
  'Paired pre/post': 'أزواج القبلي والبعدي',
  'Average gain': 'متوسط التحسّن',
  Allowed: 'المسموح بها',
  'Attempts left': 'المحاولات المتبقية',
  Result: 'النتيجة',
  'Best score': 'أفضل درجة',
  'Counted score': 'الدرجة المعتمدة',
  'Latest score': 'أحدث درجة',
  'Pass mark': 'درجة النجاح',
  'Rule version': 'إصدار القاعدة',
  'Last submitted': 'آخر تسليم',
  'Attempt limit reached': 'بلغ الحد الأقصى للمحاولات',
  'Learner assessments': 'تقييمات المتعلّمين',
  'Pass rate (post)': 'معدل النجاح (البعدي)',
  'Taken in Arabic': 'أُجري بالعربية',
  Assignment: 'المهمة',
  'Days waiting': 'أيام الانتظار',
  'Under review': 'قيد المراجعة',
  'Returned for revision': 'أُعيدت للتعديل',
  'Certificate ID': 'رقم الشهادة',
  'A learner': 'متعلّم البرنامج A',
  'Issue date': 'تاريخ الإصدار',
  'Expiry date': 'تاريخ انتهاء الصلاحية',
  'Days to expiry': 'الأيام حتى انتهاء الصلاحية',
  Validity: 'الصلاحية',
  Renewal: 'التجديد',
  'CPD hours': 'ساعات CPD',
  'Eligibility evidence': 'أدلة الأهلية',
  Renews: 'تجدّد',
  'Renewed by': 'جُدّدت بموجب',
  'Revocation reason': 'سبب الإلغاء',
  Revoked: 'ملغاة',
  Superseded: 'مستبدلة',
  Credentials: 'الشهادات',
  'Renewal due or started': 'التجديد مستحق أو بدأ',
  Event: 'الحدث',
  'Affected session or report': 'الجلسة أو التقرير المعني',
  Recipients: 'المستلمون',
  'In-app': 'داخل التطبيق',
  State: 'الحالة',
  'Timestamp (Qatar time)': 'الطابع الزمني (بتوقيت قطر)',
  Actor: 'المنفّذ',
  'Event ID': 'رقم الحدث',
  Detail: 'التفاصيل',
  'Export allowed': 'تصدير مسموح به',
  'Export denied': 'تصدير مرفوض',
  'Notification events': 'أحداث الإشعارات',
  'Recipients notified': 'المستلمون الذين أُشعروا',
  'Exports logged': 'عمليات التصدير المسجّلة',
  'Needs attention': 'بحاجة إلى متابعة',
  'Days inactive': 'أيام عدم النشاط',
  'Enrolments needing attention': 'تسجيلات بحاجة إلى متابعة',
  Learners: 'المتعلّمون',
  'Request ID': 'رقم الطلب',
  Type: 'النوع',
  'Programme or credential': 'البرنامج أو الشهادة',
  Reviewer: 'المراجِع',
  Decided: 'تاريخ القرار',
  Session: 'الجلسة',
  Reason: 'السبب',
  Evidence: 'الأدلة',
  'Information requested': 'طُلبت معلومات',
  Requests: 'الطلبات',
  Certificate: 'الشهادة',
  Issuer: 'جهة الإصدار',
  'Claimed CPD': 'ساعات CPD المطالب بها',
  Unit: 'الوحدة',
  'Recognised CPD': 'ساعات CPD المعترف بها',
  Reviewed: 'تاريخ المراجعة',
  'External reference': 'المرجع الخارجي',
  'Evidence file': 'ملف الأدلة',
  Verified: 'موثّقة',
  Certificates: 'الشهادات',
  Starts: 'موعد البدء',
  Position: 'الترتيب',
  'Offer expires': 'انتهاء العرض',
  'Offer pending': 'عرض بانتظار الرد',
  'Waitlist entries': 'إدخالات قائمة الانتظار',
  'Learners waiting': 'المتعلّمون المنتظرون',
  'Offers pending': 'عروض بانتظار الرد',
  'Account status': 'حالة الحساب',
  'Locked by': 'أقفله',
  'Earned and approved': 'المكتسب والمعتمد',
  Target: 'الهدف',
  Remaining: 'المتبقي',
  'Target met': 'تحقق الهدف',
  'Learners with CPD': 'متعلّمون لديهم ساعات CPD',
  'Package ID': 'رقم الحزمة',
  'Learners launched': 'المتعلّمون الذين شغّلوا الحزمة',
  'xAPI statements': 'عبارات xAPI',
  'Access group': 'مجموعة الوصول',
  'Course identity': 'هوية الدورة',
  Packages: 'الحزم',
  Entity: 'الكيان',
  Direction: 'الاتجاه',
  Occurred: 'تاريخ الحدوث',
  Error: 'الخطأ',
  'CRM learner ID': 'رقم المتعلّم في CRM',
  'Linked record': 'السجل المرتبط',
  Processed: 'تمت المعالجة',
  Conflict: 'تعارض',
  Events: 'الأحداث',
  'Failed or conflict': 'فشل أو تعارض',
}

/** Values the report definitions build (enumerations, not seed text). */
const VALUES: Record<string, string> = {
  'Not yet due': 'لم يحن موعده بعد',
  'Demo meeting room (simulated)': 'قاعة اجتماع تجريبية (محاكاة)',
  'Pre-assessment': 'التقييم القبلي',
  'Post-assessment': 'التقييم البعدي',
  'Automatic scoring': 'تقييم آلي',
  'Scored automatically against the five competencies.': 'قُيّمت آليًا وفق الكفايات الخمس.',
  'Seeded history': 'سجل سابق مُعدّ مسبقًا',
  Unassigned: 'غير مسند',
  System: 'النظام',
  'Not due': 'غير مستحق',
  'Renewal due': 'التجديد مستحق',
  'Renewal in progress': 'التجديد قيد التنفيذ',
  'Retraining required': 'إعادة التدريب مطلوبة',
  Renewed: 'مجدّدة',
  'Revoked, not renewable': 'ملغاة، غير قابلة للتجديد',
  'Session rescheduled': 'أُعيدت جدولة الجلسة',
  'Session cancelled': 'أُلغيت الجلسة',
  'Assignment returned': 'أُعيدت المهمة',
  'Learner invited': 'دُعي متعلّم',
  'Report export (CSV)': 'تصدير تقرير (CSV)',
  'Not applicable': 'لا ينطبق',
  Denied: 'مرفوض',
  Enrolment: 'التسجيل',
  'External certificate': 'شهادة خارجية',
  Examination: 'الاختبار',
  Licence: 'الترخيص',
  'CRM to LMS': 'من CRM إلى LMS',
  'LMS to CRM': 'من LMS إلى CRM',
  hours: 'ساعات',
  // Notifications report: event codes with no English label, and the exported report's key.
  'certificate.expired': 'انتهاء صلاحية الشهادة',
  'certificate.reminder': 'تذكير بتجديد الشهادة',
  learners: 'تقرير المتعلّمين',
  'sessions-attendance': 'تقرير الجلسات والحضور',
}

const STATE_WORD: Record<string, string> = {
  sent: 'مُرسَل',
  simulated: 'محاكى',
  queued: 'في قائمة الإرسال',
  failed: 'فشل',
}

const ROLE_WORD: Record<string, string> = {
  trainer: 'مدرّب',
  admin: 'مسؤول',
  learner: 'متعلّم',
}

export const COPY: Readonly<Record<string, string>> = {
  ...METRICS,
  ...LABELS,
  ...REPORTS,
  ...COLUMNS,
  ...VALUES,
  ...COPY_AI,
}

/** Template sentences built from seed text. Checked after the exact-text dictionaries. */
export const RULES: readonly ArabicRule[] = [
  // "20 of 22" (attendance) and "+38.8 pp" (average gain).
  [/^(\d+) of (\d+)$/, (m) => `${m[1]} من ${m[2]}`],
  [/^([+-]?\d+(?:\.\d+)?) pp$/, (m) => `${m[1]} نقطة مئوية`],
  [
    /^Pre (\d+), post (\d+): ([+-]?\d+) percentage points\.$/,
    (m) => `القبلي ${m[1]}، البعدي ${m[2]}: ${m[3]} نقطة مئوية.`,
  ],
  // Notification delivery counts: "18 sent", "12 simulated".
  [
    /^(\d+) (sent|simulated|queued|failed)$/,
    (m) => `${STATE_WORD[m[2] as string] ?? m[2]}: ${m[1]}`,
  ],
  [/^(\d+) rows exported$/, (m) => `الصفوف المُصدَّرة: ${m[1]}`],
  // Certificate eligibility evidence pieces.
  [/^Foundation quiz (\d+)\+$/, (m) => `الاختبار التأسيسي ${m[1]}+`],
  [/^session (\d+)\+$/, (m) => `الجلسة ${m[1]}+`],
  [/^assignment (\d+)\+$/, (m) => `المهمة ${m[1]}+`],
  [/^final assessment (\d+)$/, (m) => `التقييم النهائي ${m[1]}`],
  // "Amal Al Nouri (T01)", "Noura Al Saleh (trainer)", "A Professional pathway (v1)".
  [/^(.+) \((T\d{2})\)$/, (m, translate) => `${translate(m[1] as string)} (${m[2]})`],
  [
    /^(.+) \((trainer|admin|learner)\)$/,
    (m, translate) => `${translate(m[1] as string)} (${ROLE_WORD[m[2] as string]})`,
  ],
  [/^(.+) \(v(\d+)\)$/, (m, translate) => `${translate(m[1] as string)} (v${m[2]})`],
  // "SES-T05-3 Inclusive visitor conversations (Cohort 3)": the session code stays Latin.
  // "SES-… with <trainer>" is the user timeline's, in mgmt.ts.
  [/^(SES-[A-Z0-9-]+) (?!with )(.+)$/, (m, translate) => `${m[1]} ${translate(m[2] as string)}`],
  // External-certificate evidence: "<note> (<file>.pdf)"; the file name stays Latin.
  [/^(.+) \(([\w.-]+\.pdf)\)$/, (m, translate) => `${translate(m[1] as string)} (${m[2]})`],
  ...RULES_AI,
]
