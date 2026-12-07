import type { ArabicRule } from './types'

/**
 * Arabic seed and service copy owned by L4 governance: integrations, CRM, paths, assessments,
 * certificates and content library service copy.
 *
 * Keyed by the exact English text, which is never changed. Shown at render time through
 * `tr()` / `localised()` (client/src/i18n/localised.ts); Arabic is never stored in IndexedDB.
 * One English key must map to one Arabic value across every dictionary (unit test
 * client/src/i18n/__tests__/arabic-dictionaries.test.ts). Glossary: docs/ARABIC-GLOSSARY.md.
 */
// crm.helpers.ts
/** CRM event types, statuses and licence states in Arabic, for the CRM rules below. */
const CRM_EVENT_TYPE_AR: Record<string, string> = {
  enrolment: 'التسجيل',
  completion: 'الإكمال',
  examination: 'الاختبار',
  certification: 'الاعتماد',
  licence: 'الترخيص',
}
const CRM_EVENT_STATUS_AR: Record<string, string> = {
  processed: 'تمت معالجته',
  queued: 'في قائمة الانتظار',
  failed: 'فشل',
  conflict: 'فيه تعارض',
}
const CRM_LICENCE_AR: Record<string, string> = {
  active: 'نشط',
  pending: 'قيد الانتظار',
  suspended: 'معلّق',
  expired: 'منتهي الصلاحية',
}
/** "Unit one; Unit two" with each title translated. */
const crmTitleList = (list: string, translate: (text: string) => string) =>
  list
    .split('; ')
    .map((title) => translate(title))
    .join('؛ ')
/** "Name (LRN-0042)" or "The learner". */
const crmWho = (who: string, translate: (text: string) => string) => {
  if (who === 'The learner') return 'المتعلّم'
  const m = who.match(/^(.+) \((LRN-\d+)\)$/)
  return m ? `${translate(m[1] as string)} (${m[2]})` : translate(who)
}
/** A mapping transformation ("Value map: QT-B to Program B (QT-A has no mapping yet)"). */
const crmTransformAr = (text: string, translate: (text: string) => string): string => {
  const map = text.match(/^Value map: (.*?)(?: \((.+) has no mapping yet\))?$/)
  if (!map)
    return text === 'Copy' ? 'نسخ كما هي' : text === 'Trim' ? 'حذف المسافات' : translate(text)
  const entries = (map[1] as string)
    .split(', ')
    .filter(Boolean)
    .map((entry) => entry.replace(/^(QT-[A-Z]+) to Program ([ABC])$/, '$1 إلى البرنامج $2'))
    .join('، ')
  const note = map[2] ? ` (${map[2]} ليس له ربط بعد)` : ''
  return `ربط القيم: ${entries}${note}`
}

export const COPY: Readonly<Record<string, string>> = {
  'A multiple-choice question has at least two correct options':
    'يتضمن سؤال الاختيار المتعدد خيارين صحيحين على الأقل',
  'A path can only be copied within the same programme':
    'لا يمكن نسخ المسار إلا داخل البرنامج نفسه',
  'A path needs at least one item': 'يحتاج المسار إلى عنصر واحد على الأقل',
  'A path with no published version keeps its first draft':
    'يحتفظ المسار الذي لا إصدار منشورًا له بمسودته الأولى',
  'A rule cannot move to another programme': 'لا يمكن نقل قاعدة إلى برنامج آخر',
  'A value map needs entries like "QT-B to Program B".':
    'يحتاج ربط القيم إلى إدخالات مثل «QT-B to Program B».',
  'AI and voice processing': 'معالجة الذكاء الاصطناعي والصوت',
  'API connection test': 'اختبار الاتصال عبر API',
  'Access denied: this content is not part of the trainer’s assigned programmes.':
    'رُفض الوصول: هذا المحتوى ليس ضمن البرامج المسندة إلى المدرّب.',
  'Access denied: this learner is not assigned to this content. Nothing was opened.':
    'رُفض الوصول: هذا المتعلّم غير مسند إلى هذا المحتوى. لم يُفتح أي شيء.',
  'Add at least one condition, or make this the default rule':
    'أضف شرطًا واحدًا على الأقل، أو اجعل هذه القاعدة الافتراضية',
  'Add at least two options': 'أضف خيارين على الأقل',
  'Add feedback for the learner': 'أضف ملاحظات للمتعلّم',
  'Answer options are shuffled for every new attempt.':
    'تُرتَّب خيارات الإجابة عشوائيًا في كل محاولة جديدة.',
  'Answer options keep their authored order.': 'تحتفظ خيارات الإجابة بترتيبها الأصلي.',
  'Assessment not found': 'لم يُعثر على التقييم',
  'Assessment passes': 'النجاح في التقييم',
  'Assigned through an active enrolment.': 'مسند عبر تسجيل نشط.',
  'Attempt not found': 'لم يُعثر على المحاولة',
  'Authenticated content launch (preview)': 'تشغيل المحتوى بعد التحقق (معاينة)',
  'Authenticated launch off': 'التشغيل بعد التحقق معطّل',
  'Authenticated launch on': 'التشغيل بعد التحقق مفعّل',
  'Authorised: the assigned lesson opens through an authenticated launch.':
    'مصرّح به: يُفتح الدرس المسند عبر تشغيل بعد التحقق من الهوية.',
  Backups: 'النسخ الاحتياطية',
  'Blocked for trainers.': 'محظور على المدرّبين.',
  'Bookmark and resume on a long course': 'العلامة المرجعية والاستئناف في دورة طويلة',
  'C01, C02, C03 and C05; complaint role-play.': 'C01 وC02 وC03 وC05؛ لعب أدوار للتعامل مع شكوى.',
  'C01, C03, C02 transport scenario and C05; directions role-play.':
    'C01 وC03 وC02 بسيناريو النقل وC05؛ لعب أدوار لإرشاد الاتجاهات.',
  'C07 preview and story-planning worksheet.': 'معاينة C07 وورقة عمل لتخطيط القصة.',
  'CRM connection test': 'اختبار الاتصال بـ CRM',
  'CRM registration and synchronisation': 'التسجيل والمزامنة مع CRM',
  'CRM returns a licence-status decision': 'يعيد CRM قرارًا بشأن حالة الترخيص',
  'CRM sends Program A enrolment': 'يرسل CRM تسجيلًا في البرنامج A',
  'CRM to LMS': 'من CRM إلى LMS',
  'CRM to LMS, simulated': 'من CRM إلى LMS، محاكى',
  'CRM unreachable (simulated outage). The event is kept in the queue and will be retried.':
    'تعذّر الوصول إلى CRM (انقطاع محاكى). يبقى الحدث في قائمة الانتظار وستُعاد محاولته.',
  'Certification gates are checked and the certificate is issued':
    'تُفحص شروط الاعتماد وتُصدر الشهادة',
  'Check suspend data size and resume after closing, and across an English to Arabic switch.':
    'التحقق من حجم بيانات التعليق والاستئناف بعد الإغلاق، وعند التبديل من الإنجليزية إلى العربية.',
  'Check that the export’s chosen reporting (completed or incomplete, passed or failed) maps to completion and success.':
    'التحقق من أن الإبلاغ المختار في التصدير (مكتمل أو غير مكتمل، ناجح أو راسب) يطابق حالتي الإكمال والنجاح.',
  'Check the verbs, activity ids and results that an Articulate xAPI export sends to the learning record store.':
    'التحقق من الأفعال ومعرّفات الأنشطة والنتائج التي يرسلها تصدير xAPI من Articulate إلى مخزن سجلات التعلّم.',
  'Choose SAML or OpenID Connect.': 'اختر SAML أو OpenID Connect.',
  'Choose a connection type.': 'اختر نوع الاتصال.',
  'Choose a direction.': 'اختر الاتجاه.',
  'Choose a programme.': 'اختر برنامجًا.',
  'Choose a status from the list.': 'اختر حالة من القائمة.',
  'Choose a sync direction.': 'اختر اتجاه المزامنة.',
  'Choose a trigger mode.': 'اختر طريقة التشغيل.',
  'Choose at least one permitted event category.': 'اختر فئة أحداث مسموحًا بها واحدة على الأقل.',
  'Choose exactly one correct option': 'اختر خيارًا صحيحًا واحدًا فقط',
  'Choose scopes from the lists.': 'اختر النطاقات من القوائم.',
  'Choose the CRM decision first. Completing training does not grant a licence; only the CRM decides.':
    'اختر قرار CRM أولًا. إكمال التدريب لا يمنح ترخيصًا؛ نظام CRM وحده يقرّر.',
  'Choose the authoritative system.': 'اختر النظام المرجعي.',
  'Choose who may download packages.': 'اختر من يحق له تنزيل الحزم.',
  Communication: 'التواصل',
  'Completion, exam and certificate events appear in the CRM':
    'تظهر أحداث الإكمال والاختبار والشهادة في CRM',
  'Configuration saved': 'حُفظت الإعدادات',
  'Confirmations, reschedules, cancellations and invitations.':
    'التأكيدات وإعادة الجدولة والإلغاءات والدعوات.',
  'Content access denied (preview)': 'رفض الوصول إلى المحتوى (معاينة)',
  'Content is authorised for assigned cohorts.': 'المحتوى مصرّح به للدفعات المسندة.',
  'Customisable two-way integration. Data and events can flow from CRM to LMS and from LMS to CRM. Fields, triggers, direction, approvals and source-of-truth rules can be configured to match your workflows. This demonstration uses simulated data.':
    'تكامل ثنائي الاتجاه قابل للتخصيص. يمكن أن تنتقل البيانات والأحداث من CRM إلى LMS ومن LMS إلى CRM. ويمكن ضبط الحقول والمشغّلات والاتجاه والموافقات وقواعد مصدر الحقيقة بما يناسب سير عملكم. يستخدم هذا العرض بيانات محاكاة.',
  'Demo Identity Provider (illustrative)': 'مزوّد هوية تجريبي (توضيحي)',
  'Demo configuration saved (illustrative; nothing is connected).':
    'حُفظت الإعدادات التجريبية (توضيحية، ولا يوجد أي اتصال فعلي).',
  'Describe the transformation (2 to 200 characters).': 'صِف التحويل (من 2 إلى 200 حرف).',
  'Direction is CRM to LMS but the LMS is authoritative: the LMS value would replace the CRM value on its next update.':
    'الاتجاه من CRM إلى LMS لكن LMS هو النظام المرجعي: ستحلّ قيمة LMS محل قيمة CRM عند تحديثه التالي.',
  'Direction is LMS to CRM but the CRM is authoritative: the CRM value would replace the LMS value on its next update.':
    'الاتجاه من LMS إلى CRM لكن CRM هو النظام المرجعي: ستحلّ قيمة CRM محل قيمة LMS عند تحديثه التالي.',
  'Draft not found': 'المسودة غير موجودة',
  'Each programme already has one default rule. Edit it instead.':
    'لكل برنامج قاعدة افتراضية واحدة بالفعل. عدّلها بدلًا من ذلك.',
  'Enable at least one event category.': 'فعّل فئة أحداث واحدة على الأقل.',
  'Enter a CRM name.': 'أدخل اسم نظام CRM.',
  'Enter a proposed region and provider, or leave "To be confirmed".':
    'أدخل المنطقة والمزوّد المقترحين، أو اترك «بانتظار التأكيد».',
  'Enter a provider display name.': 'أدخل اسم العرض للمزوّد.',
  'Enter a valid https address ending in .invalid.': 'أدخل عنوان https صالحًا ينتهي بـ .invalid.',
  'Enter an authentication method.': 'أدخل طريقة المصادقة.',
  'Enter an environment, for example Sandbox.': 'أدخل البيئة، مثل Sandbox.',
  'Enter the LMS field.': 'أدخل حقل LMS.',
  'Enter the group that maps to the learner role.': 'أدخل المجموعة المرتبطة بدور المتعلّم.',
  'Enter the group that maps to the trainer role.': 'أدخل المجموعة المرتبطة بدور المدرّب.',
  'Event already processed. Nothing was changed.': 'عولج الحدث مسبقًا. لم يتغيّر شيء.',
  'Event already recorded. Nothing was added.': 'سُجّل الحدث مسبقًا. لم يُضَف شيء.',
  'Event not found': 'لم يُعثر على الحدث',
  'Event processed.': 'عولج الحدث.',
  'Event processed. An enrolment request was created for approval; approval does not bypass capacity.':
    'عولج الحدث. أُنشئ طلب تسجيل بانتظار الموافقة؛ الموافقة لا تتجاوز السعة.',
  'Event processed. Existing enrolment updated; no duplicate record created.':
    'عولج الحدث. حُدّث التسجيل الحالي؛ لم يُنشأ سجل مكرر.',
  'Extra attempts apply to the pre and post assessments':
    'تنطبق المحاولات الإضافية على التقييمين القبلي والبعدي',
  'Feedback is released after the attempt is submitted.': 'تظهر الملاحظات بعد تسليم المحاولة.',
  'Feedback is released as soon as the attempt is submitted.': 'تظهر الملاحظات فور تسليم المحاولة.',
  'Feedback is released only once the learner has passed.': 'تظهر الملاحظات فقط بعد نجاح المتعلّم.',
  'Foundation units, practice, trainer session, assignment and post-assessment.':
    'وحدات التأسيس والتدريب وجلسة المدرّب والمهمة والتقييم البعدي.',
  'Gate not met. No certificate is issued while any gate is unmet: required learning, attendance, assignment and a post-assessment pass. Continue with simulated evidence (demo only) or complete the gates.':
    'الشرط غير مستوفى. لا تُصدر أي شهادة ما دام أي شرط غير مستوفى: التعلّم الإلزامي والحضور والمهمة والنجاح في التقييم البعدي. تابع بأدلة محاكاة (للعرض فقط) أو استوفِ الشروط.',
  'General C01–C03 and C05; chosen practice scenario.':
    'C01–C03 العامة وC05؛ سيناريو تدريب يختاره المتعلّم.',
  'Give a reason of at least 5 characters.': 'اكتب سببًا لا يقل عن 5 أحرف.',
  'Give a short reason for this version': 'اذكر سببًا موجزًا لهذا الإصدار',
  'Identity confirmed (simulated).': 'تأكّدت الهوية (محاكاة).',
  'Illustrative sample. It was not sent anywhere and the credential shown is a placeholder.':
    'نموذج توضيحي. لم يُرسَل إلى أي جهة، وبيانات الاعتماد المعروضة قيمة صورية.',
  'Import an Articulate export': 'استيراد تصدير من Articulate',
  'Keep all six data residency rows.': 'أبقِ صفوف موطن البيانات الستة كلها.',
  'LMS applies approval and capacity rules': 'يطبّق LMS قواعد الموافقة والسعة',
  'LMS records': 'سجلات نظام إدارة التعلّم',
  'LMS to CRM': 'من LMS إلى CRM',
  'LMS to CRM, simulated': 'من LMS إلى CRM، محاكى',
  'Launch the export in the preview frame': 'تشغيل التصدير في إطار المعاينة',
  'Launched with an authenticated session.': 'شُغّل بجلسة دخول موثّقة.',
  'Learner completes required learning': 'يُكمل المتعلّم التعلّم الإلزامي',
  'Learner not found': 'لم يُعثر على المتعلّم',
  'Learning path not found': 'مسار التعلّم غير موجود',
  'Learning record store': 'مخزن سجلات التعلّم (LRS)',
  'Let staff sign in with their organisation identity.': 'يتيح للموظفين تسجيل الدخول بهوية جهتهم.',
  'Limited fields, assigned sessions only.': 'حقول محدودة، للجلسات المسندة فقط.',
  'Link Academy registrations to the customer CRM.': 'ربط تسجيلات الأكاديمية بنظام CRM لدى العميل.',
  Logs: 'سجلات النظام',
  'Lower-case': 'أحرف صغيرة',
  'Mapping conflict: the CRM licence status is older than the status already held in the LMS. Review and reconcile.':
    'تعارض في الربط: حالة الترخيص في CRM أقدم من الحالة المسجّلة في LMS. راجعها وأجرِ التسوية.',
  'Mapping row not found': 'لم يُعثر على صف الربط',
  'Mark the correct answer': 'حدّد الإجابة الصحيحة',
  'Marks for assigned sessions (learner ID and score only)':
    'درجات الجلسات المسندة (رقم المتعلّم والدرجة فقط)',
  'Maryam Al Nuaimi': 'مريم النعيمي',
  'Match on stable id': 'المطابقة بالمعرّف الثابت',
  'Meeting rooms and join links for live online sessions.':
    'قاعات الاجتماعات وروابط الانضمام للجلسات المباشرة عبر الإنترنت.',
  'New draft': 'مسودة جديدة',
  'New path': 'مسار جديد',
  'No Academy learner account matches the identity returned by the provider; no account was created.':
    'لا يطابق أي حساب متعلّم في الأكاديمية الهوية التي أعادها المزوّد، ولم يُنشأ أي حساب.',
  'No Academy-wide access.': 'لا وصول على مستوى الأكاديمية.',
  'No assessment rule is published': 'لا توجد قاعدة تقييم منشورة',
  'No assigned session uses this content.': 'لا تستخدم أي جلسة مسندة هذا المحتوى.',
  'No enrolment assigns this content to the learner.':
    'لا يوجد تسجيل يسند هذا المحتوى إلى المتعلّم.',
  'No external email is sent from this demonstration.':
    'لا يُرسَل أي بريد إلكتروني خارجي من هذا العرض التجريبي.',
  'No identity provider is connected, so no identity is authenticated by Qatar Tourism.':
    'لا يوجد مزوّد هوية متصل، لذلك لا تتحقق قطر للسياحة من أي هوية.',
  'No live CRM endpoint or credentials are configured in this environment.':
    'لا توجد نقطة اتصال CRM فعلية ولا بيانات اعتماد مهيّأة في هذه البيئة.',
  'No meeting is created on an external platform.': 'لا يُنشأ أي اجتماع على منصة خارجية.',
  'No pass mark: the attempt is recorded as a baseline and nothing is gated.':
    'لا توجد درجة نجاح: تُسجَّل المحاولة تقييمًا أساسيًا ولا يُقفل أي شيء.',
  'No session found. The visitor is asked to sign in.':
    'لم يُعثر على جلسة دخول. يُطلب من الزائر تسجيل الدخول.',
  'No time limit.': 'لا توجد مدة محددة.',
  'No value would be written.': 'لن تُكتب أي قيمة.',
  'On IT approval, scheduling a session would create the meeting and share the join link.':
    'عند موافقة إدارة تقنية المعلومات، تؤدي جدولة الجلسة إلى إنشاء الاجتماع ومشاركة رابط الانضمام.',
  'On approval, a test-email service would report queued, sent or failed per message.':
    'عند الموافقة، تُبلغ خدمة بريد تجريبية عن حالة كل رسالة: في قائمة الانتظار أو مُرسَلة أو فاشلة.',
  'On approval, new registrations would create or match a CRM contact and sync programme status.':
    'عند الموافقة، تُنشئ التسجيلات الجديدة جهة اتصال في CRM أو تطابقها، وتُزامن حالة البرنامج.',
  'On approval, sign-in would redirect to the approved identity provider and map roles.':
    'عند الموافقة، يُعاد توجيه تسجيل الدخول إلى مزوّد الهوية المعتمد وتُربط الأدوار.',
  'Online classroom (Teams or Zoom)': 'الفصل الافتراضي (Teams أو Zoom)',
  'Only conflict events can be reconciled.': 'لا تمكن تسوية إلا الأحداث المتعارضة.',
  'Open the export’s own entry file and confirm it finds the LMS API (SCORM) or receives the launch parameters (xAPI).':
    'فتح ملف الدخول الخاص بالتصدير والتأكد من أنه يجد واجهة API لنظام إدارة التعلّم (SCORM) أو يستقبل معاملات التشغيل (xAPI).',
  'Option keys must be unique': 'يجب أن تكون رموز الخيارات فريدة',
  'Outbound email': 'البريد الإلكتروني الصادر',
  'Percent, rounded': 'نسبة مئوية مقرّبة',
  'Permissions: assigned sessions only.': 'الصلاحيات: الجلسات المسندة فقط.',
  'Personal data export': 'تصدير البيانات الشخصية',
  'Post-assessment (80 percent to pass)': 'التقييم البعدي (80 بالمئة للنجاح)',
  'Practical application': 'التطبيق العملي',
  Preparation: 'التحضير',
  Professionalism: 'المهنية',
  'Program A has no enrolment for this learner.': 'لا يوجد تسجيل لهذا المتعلّم في البرنامج A.',
  'Publish an Arabic course with Articulate’s right-to-left setting and check layout, navigation, controls and mixed numbers.':
    'نشر دورة عربية بإعداد الاتجاه من اليمين إلى اليسار في Articulate والتحقق من التخطيط والتنقل وعناصر التحكم والأرقام المختلطة.',
  'Publish the path before assigning it': 'انشر المسار قبل إسناده',
  'Publish this path before making it the default': 'انشر هذا المسار قبل تعيينه افتراضيًا',
  'Question not found': 'لم يُعثر على السؤال',
  'Question order is random for every new attempt. Reloading the page resumes the same attempt.':
    'ترتيب الأسئلة عشوائي في كل محاولة جديدة. وإعادة تحميل الصفحة تستأنف المحاولة نفسها.',
  'Questions appear in the order of the draw rules.': 'تظهر الأسئلة بترتيب قواعد السحب.',
  'Record the reason (at least 5 characters)': 'سجّل السبب (5 أحرف على الأقل)',
  'Reporting options': 'خيارات الإبلاغ',
  'Required learning': 'التعلّم الإلزامي',
  'Resolve this in the identity review queue.': 'عالج هذا في قائمة مراجعة الهويات.',
  'Review item not found': 'لم يُعثر على عنصر المراجعة',
  'Right-to-left rendering of an Arabic course': 'عرض دورة عربية من اليمين إلى اليسار',
  'Rosters of other trainers': 'قوائم المدرّبين الآخرين',
  'Rule not found': 'القاعدة غير موجودة',
  'SAMPLE — NOT VALID': 'نموذج — غير صالح',
  'SSO test sign in': 'اختبار تسجيل الدخول عبر SSO',
  'Same email address': 'البريد الإلكتروني نفسه',
  'Scenario step not found': 'لم يُعثر على خطوة السيناريو',
  'Search result': 'نتيجة البحث',
  'Sign in failed. Retry the test sign in.': 'تعذّر تسجيل الدخول. أعد اختبار تسجيل الدخول.',
  'Sign in to continue. Protected content does not open for a signed-out visitor.':
    'سجّل الدخول للمتابعة. لا يُفتح المحتوى المحمي لزائر غير مسجّل الدخول.',
  'Signed in as a learner.': 'سُجّل الدخول بصفة متعلّم.',
  'Signed in as a trainer.': 'سُجّل الدخول بصفة مدرّب.',
  'Signed in.': 'سُجّل الدخول.',
  'Signed-out visitor': 'زائر غير مسجّل الدخول',
  'Similar surname': 'اسم عائلة مشابه',
  'Simulated outage': 'انقطاع محاكى',
  'Simulated preview — no Articulate export available':
    'معاينة محاكاة — لا يتوفر تصدير من Articulate',
  'Simulated test passed. No request was sent.': 'نجح الاختبار المحاكى. لم يُرسَل أي طلب.',
  'Single sign-on for internal tools': 'الدخول الموحّد (SSO) للأدوات الداخلية',
  'Stale CRM event: it is older than the licence status already held in the LMS, so it was not applied. Review and reconcile.':
    'حدث CRM قديم: هو أقدم من حالة الترخيص المسجّلة في LMS، لذا لم يُطبَّق. راجعه وأجرِ التسوية.',
  'Sync is paused. Resume sync before running a demo sync.':
    'المزامنة متوقفة مؤقتًا. استأنف المزامنة قبل تشغيل مزامنة تجريبية.',
  'Sync is paused. The event is kept in the queue until sync is resumed.':
    'المزامنة متوقفة مؤقتًا. يبقى الحدث في قائمة الانتظار حتى تُستأنف المزامنة.',
  'Sync paused': 'المزامنة متوقفة مؤقتًا',
  'Sync paused: CRM programme code QT-A does not have an LMS mapping. Select Program A, preview the change and retry.':
    'المزامنة متوقفة: رمز البرنامج QT-A في CRM ليس له ربط في LMS. اختر البرنامج A وعاين التغيير ثم أعد المحاولة.',
  'Test failed': 'فشل الاختبار',
  'Test failed: the demo CRM did not respond (simulated outage). No network call was made.':
    'فشل الاختبار: لم يستجب نظام CRM التجريبي (انقطاع محاكى). لم يُجرَ أي اتصال بالشبكة.',
  'Test passed: the demo CRM responded (simulated). No network call was made.':
    'نجح الاختبار: استجاب نظام CRM التجريبي (محاكى). لم يُجرَ أي اتصال بالشبكة.',
  'The CRM Integration tab runs a simulated two-way flow on demo data in this browser; nothing leaves it.':
    'يشغّل تبويب التكامل مع CRM محاكاةً لتدفق ثنائي الاتجاه على بيانات تجريبية في هذا المتصفح، ولا يغادره أي شيء.',
  'The bank does not have enough published questions for this draw':
    'لا يحتوي البنك على عدد كافٍ من الأسئلة المنشورة لعملية السحب هذه',
  'The best score counts.': 'تُحتسب أفضل درجة.',
  'The change could not be saved.': 'تعذّر حفظ التغيير.',
  'The correct answer must be one of the options': 'يجب أن تكون الإجابة الصحيحة أحد الخيارات',
  'The data type is number but the value is not numeric.':
    'نوع البيانات رقم لكن القيمة ليست رقمية.',
  'The default rule has no conditions: it applies when nothing else matches':
    'لا شروط للقاعدة الافتراضية: تُطبَّق عندما لا يتطابق شيء آخر',
  'The default rule must stay published': 'يجب أن تبقى القاعدة الافتراضية منشورة',
  'The default rule stays the default. Set a default path instead.':
    'تبقى القاعدة الافتراضية افتراضية. عيّن مسارًا افتراضيًا بدلًا من ذلك.',
  'The identity provider declined the sign in (simulated failure).':
    'رفض مزوّد الهوية تسجيل الدخول (إخفاق محاكى).',
  'The latest score counts.': 'تُحتسب آخر درجة.',
  'The learner has already passed': 'نجح المتعلّم بالفعل',
  'The learner is already on this path': 'المتعلّم على هذا المسار بالفعل',
  'The learner still has an attempt available': 'لا تزال لدى المتعلّم محاولة متاحة',
  'The licence status in the event is not one the LMS recognises.':
    'حالة الترخيص الواردة في الحدث ليست من الحالات التي يعرفها LMS.',
  'The new path must belong to the same programme': 'يجب أن ينتمي المسار الجديد إلى البرنامج نفسه',
  'The pre-assessment is a baseline and has no pass mark':
    'التقييم القبلي تقييم أساسي وليست له درجة نجاح',
  'The programme code mapping row was not found': 'لم يُعثر على صف ربط رمز البرنامج',
  'The programme needs a published default rule': 'يحتاج البرنامج إلى قاعدة افتراضية منشورة',
  'The rule must point at a path in the same programme':
    'يجب أن تشير القاعدة إلى مسار في البرنامج نفسه',
  'The scenario learner LRN-0042 was not found': 'لم يُعثر على متعلّم السيناريو LRN-0042',
  'The scenario learner was not found': 'لم يُعثر على متعلّم السيناريو',
  'The sign-in screen offers a simulated SSO option, and the SSO tab runs a mock identity-provider test.':
    'تعرض شاشة تسجيل الدخول خيارًا محاكًى لتسجيل الدخول عبر SSO، ويشغّل تبويب SSO اختبارًا لمزوّد هوية تجريبي.',
  'The trainer sees only assigned cohorts and authorised content, with restricted exports.':
    'يرى المدرّب الدفعات المسندة إليه والمحتوى المصرّح به فقط، مع تصدير مقيّد.',
  'There is no draft to discard': 'لا توجد مسودة لتجاهلها',
  'There is no draft to edit. Start a draft first.': 'لا توجد مسودة لتعديلها. ابدأ مسودة أولًا.',
  'There is no draft to publish': 'لا توجد مسودة لنشرها',
  'This CRM record is waiting in the identity review queue.':
    'ينتظر سجل CRM هذا في قائمة مراجعة الهويات.',
  'This event does not need a programme mapping.': 'لا يحتاج هذا الحدث إلى ربط برنامج.',
  'This path has no versions': 'لا إصدارات لهذا المسار',
  'This version is already published': 'هذا الإصدار منشور بالفعل',
  'Tourism Service Professional certificate': 'شهادة محترف الخدمة السياحية',
  'Trim and match by name': 'حذف المسافات والمطابقة بالاسم',
  'Two-way, simulated': 'ثنائي الاتجاه، محاكى',
  'Unassigned learner': 'متعلّم غير مسند',
  'Unknown course in the path': 'دورة غير معروفة في المسار',
  'Unknown path': 'مسار غير معروف',
  'Unsaved rule': 'قاعدة غير محفوظة',
  'Upload a Rise 360 or Storyline SCORM 2004 or xAPI zip and read its imsmanifest.xml or tincan.xml.':
    'رفع ملف zip بصيغة SCORM 2004 أو xAPI من Rise 360 أو Storyline وقراءة imsmanifest.xml أو tincan.xml.',
  'Uploaded content': 'المحتوى المرفوع',
  'Upper-case': 'أحرف كبيرة',
  'Use a demo address ending in .invalid, for example https://idp.demo.invalid/metadata. Real endpoints cannot be saved in this demonstration.':
    'استخدم عنوانًا تجريبيًا ينتهي بـ .invalid، مثل https://idp.demo.invalid/metadata. لا يمكن حفظ نقاط اتصال فعلية في هذا العرض التجريبي.',
  'Use a demo endpoint such as https://crm.demo.invalid/api. A real CRM endpoint cannot be saved in this demonstration.':
    'استخدم نقطة اتصال تجريبية مثل https://crm.demo.invalid/api. لا يمكن حفظ نقطة اتصال CRM حقيقية في هذا العرض.',
  'Write the question (at least 10 characters)': 'اكتب السؤال (10 أحرف على الأقل)',
  'xAPI statements from the export': 'عبارات xAPI من التصدير',
}

/** Template sentences built from seed text. Checked after the exact-text dictionaries. */
export const RULES: readonly ArabicRule[] = [
  // assess.rules.ts
  [
    /^Draws (\d+) questions? from the published bank: (.*)\.$/,
    (m, translate) => {
      const level: Record<string, string> = {
        easy: 'بمستوى سهل',
        medium: 'بمستوى متوسط',
        hard: 'بمستوى صعب',
        'any-difficulty': 'بأي مستوى صعوبة',
      }
      const draws = (m[2] ?? '')
        .split('; ')
        .map((part) => {
          const d = part.match(/^(\d+) (easy|medium|hard|any-difficulty) from (.+)$/)
          return d ? `${d[1]} ${level[d[2] ?? ''] ?? d[2]} من ${translate(d[3] ?? '')}` : part
        })
        .join('؛ ')
      return `عدد الأسئلة المسحوبة من البنك المنشور: ${m[1]} (${draws}).`
    },
  ],
  [
    /^Pass mark (\d+) percent of the available points\.$/,
    (m) => `درجة النجاح ${m[1]} بالمئة من النقاط المتاحة.`,
  ],
  [
    /^(\d+) attempts? allowed; after that the learner sees "Attempt limit reached — request support" until an authorised administrator grants one extra attempt\.$/,
    (m) =>
      `عدد المحاولات المسموح بها: ${m[1]}. بعدها تظهر للمتعلّم رسالة «بلغت الحد الأقصى للمحاولات — اطلب الدعم» حتى يمنحه مسؤول مخوّل محاولة إضافية واحدة.`,
  ],
  [
    /^(\d+) minute time limit; when it ends the answers saved so far are submitted automatically\.$/,
    (m) =>
      `المدة المحددة بالدقائق: ${m[1]}، وعند انتهائها تُسلَّم الإجابات المحفوظة حتى ذلك الحين تلقائيًا.`,
  ],
  [
    /^A (Arabic|English) variant of this question already exists$/,
    (m) => `توجد نسخة ${m[1] === 'Arabic' ? 'عربية' : 'إنجليزية'} من هذا السؤال بالفعل`,
  ],
  // crm.rules.ts
  [
    /^Sync paused: CRM programme code (\S+) does not have an LMS mapping\. Select the matching programme, preview the change and retry\.$/,
    (m) =>
      `المزامنة متوقفة: رمز البرنامج ${m[1]} في CRM ليس له ربط في LMS. اختر البرنامج المطابق وعاين التغيير ثم أعد المحاولة.`,
  ],
  [
    /^CRM id (\S+) is already linked to a different learner\. Review the match\.$/,
    (m) => `المعرّف ${m[1]} في CRM مرتبط مسبقًا بمتعلّم آخر. راجع المطابقة.`,
  ],
  [
    /^No LMS learner matches CRM id (\S+)\. Review the match; no account is created\.$/,
    (m) => `لا يوجد متعلّم في LMS يطابق المعرّف ${m[1]} في CRM. راجع المطابقة؛ لا يُنشأ أي حساب.`,
  ],
  [
    /^(enrolment|completion|examination|certification|licence) events do not flow from (CRM to LMS|LMS to CRM) in this configuration\.$/,
    (m) =>
      `أحداث ${CRM_EVENT_TYPE_AR[m[1] as string]} لا تنتقل ${m[2] === 'CRM to LMS' ? 'من CRM إلى LMS' : 'من LMS إلى CRM'} في هذه الإعدادات.`,
  ],
  [
    /^The (enrolment|completion|examination|certification|licence) event category is not enabled for this connection\.$/,
    (m) => `فئة أحداث ${CRM_EVENT_TYPE_AR[m[1] as string]} غير مفعّلة لهذا الاتصال.`,
  ],
  [
    /^(Required learning|Post-assessment \(80 percent to pass\)): every required item is complete in the LMS \((\d+) checked\)\.$/,
    (m, translate) =>
      `${translate(m[1] as string)}: كل العناصر الإلزامية مكتملة في LMS (عدد العناصر المفحوصة: ${m[2]}).`,
  ],
  [
    /^(Required learning|Post-assessment \(80 percent to pass\)): (\d+) required items? (?:is|are) not complete in the LMS \((.+)\)\. Continuing with simulated evidence; no LMS record was changed\.$/,
    (m, translate) =>
      `${translate(m[1] as string)}: ${m[2]} من العناصر الإلزامية غير مكتملة في LMS (${crmTitleList(m[3] as string, translate)}). تستمر المتابعة بأدلة محاكاة؛ لم يتغيّر أي سجل في LMS.`,
  ],
  [
    /^Gate not met\. (Required learning|Post-assessment \(80 percent to pass\)) is not complete: (.+)\. Finish it in the learner portal or trainer workspace and press Advance again, or continue with simulated evidence \(demo only\)\.$/,
    (m, translate) =>
      `الشرط غير مستوفى. ${translate(m[1] as string)} غير مكتمل: ${crmTitleList(m[2] as string, translate)}. أكمله في بوابة المتعلّم أو مساحة عمل المدرّب ثم اضغط الانتقال مجددًا، أو تابع بأدلة محاكاة (للعرض فقط).`,
  ],
  [
    /^Approval is required first(?: \((\S+) is pending\))?\. Approve it in Enrolments and Approvals; approval does not bypass capacity\.$/,
    (m) =>
      `الموافقة مطلوبة أولًا${m[1] ? ` (${m[1]} قيد الانتظار)` : ''}. وافق على الطلب في صفحة التسجيلات والموافقات؛ الموافقة لا تتجاوز السعة.`,
  ],
  [
    /^Enrolment (approved|waitlisted): the learner is approved for Program A\. (?:No session is attached to this enrolment\.|(\S+) has (\d+) of (\d+) seats taken( and the learner holds a confirmed seat)?\.) Acknowledgement (\S+) is (processed|queued|failed|conflict)\.$/,
    (m) => {
      const capacity = m[2]
        ? `المقاعد المحجوزة في ${m[2]}: ${m[3]} من ${m[4]}${m[5] ? '، وللمتعلّم مقعد مؤكد' : ''}.`
        : 'لا توجد جلسة مرتبطة بهذا التسجيل.'
      return `التسجيل ${m[1] === 'approved' ? 'مقبول' : 'في قائمة الانتظار'}: تمت الموافقة على المتعلّم في البرنامج A. ${capacity} الإشعار بالاستلام ${m[6]} ${CRM_EVENT_STATUS_AR[m[7] as string]}.`
    },
  ],
  [
    /^Every certification gate is met and credential (\S+) is issued in the LMS\.$/,
    (m) => `كل شروط الاعتماد مستوفاة، والشهادة ${m[1]} صادرة في LMS.`,
  ],
  [
    /^Certification gates are not all met in the LMS\. With simulated evidence the run continues using (\S+); no certificate record was created\.$/,
    (m) =>
      `ليست كل شروط الاعتماد مستوفاة في LMS. مع أدلة المحاكاة يستمر التشغيل باستخدام ${m[1]}؛ لم يُنشأ أي سجل شهادة.`,
  ],
  [
    /^Completion, examination and certification events were delivered to the CRM \((.+)\)\.$/,
    (m) =>
      `سُلّمت أحداث الإكمال والاختبار والاعتماد إلى CRM (${(m[1] as string).replace(/, /g, '، ')}).`,
  ],
  [
    /^(\d+) of 3 events are queued for retry \(CRM unreachable \(simulated outage\) or sync paused\)\. They are kept and will be delivered on the next sync\.$/,
    (m) =>
      `${m[1]} من 3 أحداث في قائمة الانتظار لإعادة المحاولة (تعذّر الوصول إلى CRM بسبب انقطاع محاكى أو توقف المزامنة). ستبقى محفوظة وتُسلَّم في المزامنة التالية.`,
  ],
  [
    /^CRM decision received: licence (active|pending|suspended|expired)\. It is shown on the learner profile as the CRM's decision; training results did not grant it\.$/,
    (m) =>
      `استُلم قرار CRM: الترخيص ${CRM_LICENCE_AR[m[1] as string]}. يظهر في ملف المتعلّم بوصفه قرار CRM؛ نتائج التدريب لم تمنحه.`,
  ],
  [
    /^Review request for "(active|pending|suspended|expired)" is pending until the CRM acknowledges it\.$/,
    (m) =>
      `طلب المراجعة إلى «${CRM_LICENCE_AR[m[1] as string]}» قيد الانتظار حتى يؤكد CRM استلامه.`,
  ],
  [
    /^(.+) already has a Program ([ABC]) enrolment: it would be updated; no duplicate record is created\.$/,
    (m, translate) =>
      `لدى ${crmWho(m[1] as string, translate)} تسجيل في البرنامج ${m[2]}: سيُحدَّث؛ لا يُنشأ سجل مكرر.`,
  ],
  [
    /^(.+) already has a pending Program ([ABC]) request: it would be updated; no duplicate record is created\.$/,
    (m, translate) =>
      `لدى ${crmWho(m[1] as string, translate)} طلب قيد الانتظار في البرنامج ${m[2]}: سيُحدَّث؛ لا يُنشأ سجل مكرر.`,
  ],
  [
    /^(.+) has no Program ([ABC]) record: an enrolment request would be created for approval\.$/,
    (m, translate) =>
      `ليس لدى ${crmWho(m[1] as string, translate)} سجل في البرنامج ${m[2]}: سيُنشأ طلب تسجيل بانتظار الموافقة.`,
  ],
  [
    /^(.+) is required but the record has no value\.$/,
    (m) => `${m[1] === 'This field' ? 'هذا الحقل' : m[1]} إلزامي لكن السجل لا يحتوي على قيمة.`,
  ],
  [
    /^No mapping for value (.+)\. Add it to the value map before syncing\.$/,
    (m) => `لا يوجد ربط للقيمة ${m[1]}. أضفها إلى ربط القيم قبل المزامنة.`,
  ],
  [
    /^The value "(.*)" cannot be converted with "(.+)"\.$/,
    (m, translate) =>
      `لا يمكن تحويل القيمة «${m[1]}» باستخدام «${crmTransformAr(m[2] as string, translate)}».`,
  ],
  [
    /^(.+) would be written to (\S+) \((both ways|from CRM to LMS|from LMS to CRM)\)\. (CRM|LMS) wins any disagreement\.$/,
    (m) =>
      `ستُكتب القيمة ${m[1]} في ${m[2]} (${{ 'both ways': 'في الاتجاهين', 'from CRM to LMS': 'من CRM إلى LMS', 'from LMS to CRM': 'من LMS إلى CRM' }[m[3] as string]}). يُعتمد ${m[4]} عند أي اختلاف.`,
  ],
  [/^Value map: .*$/, (m, translate) => crmTransformAr(m[0], translate)],
  [/^Program ([ABC?]) enrolment$/, (m) => `تسجيل البرنامج ${m[1]}`],
  [/^Request (REQ-\d+)$/, (m) => `الطلب ${m[1]}`],
  [/^Attempt (\d+)$/, (m) => `المحاولة ${m[1]}`],
  [/^Credential ([A-Z][A-Z0-9]*-[A-Z0-9-]+)$/, (m) => `الشهادة ${m[1]}`],
  [
    /^(LRN-\d+) is already linked to (\S+)\. No duplicate profile is created; resolve the duplicate in the CRM\.$/,
    (m) => `${m[1]} مرتبط مسبقًا بـ ${m[2]}. لا يُنشأ ملف مكرر؛ عالج التكرار في CRM.`,
  ],
  // integ.rules.ts
  [
    /^([\d,]+) demo emails are in the notification log as simulated\.$/,
    (m) => `رسائل البريد الإلكتروني التجريبية المسجّلة كمحاكاة في سجل الإشعارات: ${m[1]}.`,
  ],
  [
    /^(\d+) confirmed sent by a provider, (\d+) queued, (\d+) failed\.$/,
    (m) => `أكّد المزوّد إرسالها: ${m[1]}، في قائمة الانتظار: ${m[2]}، فاشلة: ${m[3]}.`,
  ],
  [
    /^(\d+) live online sessions use demo meeting-room references\.$/,
    (m) => `الجلسات المباشرة عبر الإنترنت التي تستخدم مراجع قاعات اجتماعات تجريبية: ${m[1]}.`,
  ],
  [
    /^(\d+) in-person sessions use fictional venues\.$/,
    (m) => `الجلسات الحضورية التي تستخدم أماكن خيالية: ${m[1]}.`,
  ],
  [
    /^Matched the existing Academy account (LRN-[\w-]+); no profile was created\.$/,
    (m) => `طُوبق حساب الأكاديمية الحالي ${m[1]}، ولم يُنشأ أي ملف شخصي.`,
  ],
  [
    /^Signed back in to the same Academy account \((LRN-[\w-]+)\)\. One account spans (.+); no duplicate profile was created\.$/,
    (m) =>
      `أُعيد تسجيل الدخول إلى حساب الأكاديمية نفسه (${m[1]}). حساب واحد يشمل ${
        m[2] === 'all programmes'
          ? 'جميع البرامج'
          : (m[2] as string)
              .split(' and ')
              .map((p) => p.replace(/^Program /, 'البرنامج '))
              .join(' و')
      }، ولم يُنشأ أي ملف شخصي مكرّر.`,
  ],
  [/^(.+) \(trainer\)$/, (m, translate) => `${translate(m[1] as string)} (مدرّب)`],
  [/^(.+) \((LRN-[\w-]+)\)$/, (m, translate) => `${translate(m[1] as string)} (${m[2]})`],
  // paths.rules.ts
  [/^Copied from (.+)$/, (m) => `منسوخ من ${m[1]}`],
  [/^Draft from v(\d+)$/, (m) => `مسودة من الإصدار ${m[1]}`],
  [/^"(.+)" needs a course$/, (m, t) => `يحتاج «${t(m[1] as string)}» إلى دورة`],
  [/^No learner with ID (.+)$/, (m) => `لا يوجد متعلّم بالرقم ${m[1]}`],
  [/^Administrator override: (.+)$/, (m, t) => `تجاوز من المسؤول: ${t(m[1] as string)}`],
  [/^AI practice: (.+)$/, (m, t) => `التدريب بالذكاء الاصطناعي: ${t(m[1] as string)}`],
]
