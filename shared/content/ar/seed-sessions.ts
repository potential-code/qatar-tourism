import type { ArabicRule } from './types'

/**
 * L5 seed sessions: titles (with the "(Cohort N)" variants), venues and rooms, session notes,
 * reasons, scores feedback, and the seeded session and assignment notifications.
 */

export const SESSIONS_COPY: Readonly<Record<string, string>> = {
  // Session titles (the base titles not already in the curriculum dictionary)
  'Practical visitor communication': 'التواصل العملي مع الزوار',
  'Handling a changed booking': 'التعامل مع حجز تغيّر',
  'Guest service practice': 'التدرّب على خدمة الضيوف',
  'Inclusive visitor conversations': 'محادثات شاملة مع الزوار',
  'Visitor response clinic': 'ورشة تطبيقية للرد على الزوار',
  'Managing group expectations': 'إدارة توقعات المجموعات',
  'Storytelling preview clinic': 'ورشة تطبيقية تمهيدية لسرد القصص',
  'Clear directions practice': 'التدرّب على التوجيهات الواضحة',
  'Professional response workshop': 'ورشة الاستجابة الاحترافية',

  // Venues and rooms
  'Demo Academy': 'الأكاديمية التجريبية',
  'Demo Training Studio': 'استوديو التدريب التجريبي',
  'Demo room': 'قاعة تجريبية',
  'Room 1': 'القاعة 1',
  'Room 2': 'القاعة 2',
  'Room 3': 'القاعة 3',
  'Main studio': 'الاستوديو الرئيسي',
  'Demo Academy Room 1': 'الأكاديمية التجريبية، القاعة 1',
  'Demo Academy Room 2': 'الأكاديمية التجريبية، القاعة 2',
  'Demo Academy Room 3': 'الأكاديمية التجريبية، القاعة 3',
  'Demo Academy, Room 1': 'الأكاديمية التجريبية، القاعة 1',
  'Demo Academy, Room 2': 'الأكاديمية التجريبية، القاعة 2',
  'Demo Academy, Room 3': 'الأكاديمية التجريبية، القاعة 3',
  'Demo Training Studio, Main studio': 'استوديو التدريب التجريبي، الاستوديو الرئيسي',
  'Demo Academy, West Bay training centre': 'الأكاديمية التجريبية، مركز التدريب في الخليج الغربي',
  'Level 2': 'المستوى الثاني',
  'In person': 'حضوري',

  // Session descriptions
  'Practise the greet, ask, listen and next-step pattern from the C01 video in pairs, with live coaching and feedback.':
    'تدرّب في ثنائيات على نمط الترحيب والسؤال والإنصات والخطوة التالية من فيديو C01، مع توجيه مباشر وملاحظات.',
  'A live-online workshop on plain language, checking understanding and handling unclear requests, with scored role-play in breakout pairs.':
    'ورشة مباشرة عبر الإنترنت حول اللغة المبسّطة والتأكد من الفهم والتعامل مع الطلبات غير الواضحة، مع لعب أدوار مُقيَّم في مجموعات ثنائية.',
  'Role-play a visitor whose booking has changed: acknowledge, clarify constraints, offer two feasible options and confirm the follow-up.':
    'تدرّب بلعب الأدوار على موقف زائر تغيّر حجزه: أقرّ بالموقف، ووضّح القيود، واعرض خيارين ممكنين، وأكّد خطوة المتابعة.',
  'Guided guest-service practice in a live-online room: scripted visitors, peer feedback and a scored demonstration.':
    'تدريب موجّه على خدمة الضيوف في قاعة مباشرة عبر الإنترنت: زوار بسيناريوهات معدّة، وملاحظات من الزملاء، وتطبيق عملي مُقيَّم.',
  'Practise asking respectfully about access needs, verifying suitability and offering alternatives when you are not sure.':
    'تدرّب على السؤال باحترام عن احتياجات الوصول، والتحقق من الملاءمة، وتقديم البدائل حين لا تكون متأكدًا.',
  'An optional drop-in clinic to polish your short visitor response with a trainer and peers. Not required for Program B completion.':
    'ورشة تطبيقية اختيارية مفتوحة لتحسين ردّك القصير على الزائر مع مدرّب وزملاء. ليست شرطًا لإكمال البرنامج B.',
  'Practise explaining the stated policy to a group running late and escalating without inventing exceptions.':
    'تدرّب على شرح السياسة المعلنة لمجموعة متأخرة والتصعيد دون اختلاق استثناءات.',
  'A sample clinic for the illustrative Program C: plan a concise destination story with the C07 worksheet.':
    'ورشة تطبيقية نموذجية للبرنامج C التوضيحي: خطّط لقصة موجزة عن الوجهة باستخدام ورقة العمل C07.',
  'An optional practice session on giving clear, verified directions and checking understanding. Not required for Program B completion.':
    'جلسة تدريب اختيارية على إعطاء توجيهات واضحة ومتحقَّق منها والتأكد من الفهم. ليست شرطًا لإكمال البرنامج B.',
  'Develop the C05 checklist into a 300–500 word response plan, with discovery questions, two options, an escalation path and a follow-up message.':
    'طوّر قائمة المراجعة C05 إلى خطة استجابة من 300 إلى 500 كلمة، تتضمن أسئلة استكشافية وخيارين ومسار تصعيد ورسالة متابعة.',

  // Session notes and policies
  'Step-free entrance from the main lobby, lift to level 1, quiet room available on request.':
    'مدخل خالٍ من الدرج من الردهة الرئيسية، ومصعد إلى الطابق الأول، وغرفة هادئة متاحة عند الطلب.',
  'Self-service changes until 24 hours before the session. Later changes request admin review.':
    'يمكنك إجراء التغييرات بنفسك حتى 24 ساعة قبل الجلسة. وبعد ذلك تحتاج التغييرات إلى مراجعة المسؤول.',
  'Simulated online classroom. The join link is a placeholder: no real meeting room is created for this demonstration.':
    'فصل افتراضي محاكى. رابط الانضمام نموذجي: لا تُنشأ قاعة اجتماع حقيقية لهذا العرض التجريبي.',

  // Reasons
  'The trainer was unavailable. Learners were offered alternative sessions.':
    'لم يكن المدرّب متاحًا. عُرضت على المتعلّمين جلسات بديلة.',
  'The room was needed for an Academy briefing, so the session moved two days later.':
    'احتاجت الأكاديمية إلى القاعة لاجتماع إحاطة، فأُجّلت الجلسة يومين.',
  'My shift was moved and I can no longer attend.': 'تغيّرت مناوبتي ولم يعد بإمكاني الحضور.',
  'A client meeting overlaps with this session. I would like another date.':
    'لديّ اجتماع مع عميل يتعارض مع موعد هذه الجلسة. أودّ اختيار موعد آخر.',
  'Session cancelled by the Academy': 'ألغت الأكاديمية الجلسة',
  'Moved to a later session by the learner': 'نقل المتعلّم حجزه إلى جلسة لاحقة',

  // Session score feedback
  'Strong preparation. Slow down when giving directions and confirm the next step.':
    'تحضير قوي. تمهّل عند إعطاء التوجيهات وأكّد الخطوة التالية.',
  'Professional throughout. Use the visitor’s name once more to build rapport.':
    'أداء احترافي طوال الوقت. استخدم اسم الزائر مرة أخرى لبناء الألفة.',
  'Practical and well structured. Add a short closing check on what the visitor will do next.':
    'عملي ومنظّم جيدًا. أضف في الختام تأكيدًا قصيرًا لما سيفعله الزائر بعد ذلك.',
  'Calm, respectful tone throughout. Offer the second option a little earlier.':
    'نبرة هادئة ومحترمة طوال الوقت. اعرض الخيار الثاني في وقت أبكر قليلًا.',
  'Clear greeting and a good follow-up question. Next time, check understanding before moving on.':
    'ترحيب واضح وسؤال متابعة جيد. في المرة القادمة، تأكّد من الفهم قبل الانتقال.',
  'Good use of plain language. Try summarising the agreed action at the end.':
    'استخدام جيد للغة المبسّطة. حاول تلخيص الإجراء المتفق عليه في النهاية.',
  'Excellent empathy. Verify availability before promising an alternative.':
    'تعاطف ممتاز. تحقّق من التوفر قبل أن تعد ببديل.',
  'Confident delivery with specific options. Keep eye contact when listening.':
    'أداء واثق مع خيارات محددة. حافظ على التواصل البصري أثناء الإنصات.',
}

const MONTHS: Record<string, string> = {
  Jan: 'يناير',
  Feb: 'فبراير',
  Mar: 'مارس',
  Apr: 'أبريل',
  May: 'مايو',
  Jun: 'يونيو',
  Jul: 'يوليو',
  Aug: 'أغسطس',
  Sep: 'سبتمبر',
  Sept: 'سبتمبر',
  Oct: 'أكتوبر',
  Nov: 'نوفمبر',
  Dec: 'ديسمبر',
}

const QATAR_TIME =
  /^(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec) (\d{4}), (\d{1,2}:\d{2}) Qatar time$/

/** "29 Nov 2026, 10:00 Qatar time" in Arabic; other text is returned unchanged. */
export function arabicQatarTime(text: string): string {
  const m = text.match(QATAR_TIME)
  if (!m) return text
  return `${m[1]} ${MONTHS[m[2] as string]} ${m[3]}، ${m[4]} بتوقيت قطر`
}

/** A reason that ended a sentence: the template adds its own full stop after it. */
const reason = (text: string, translate: (s: string) => string) => {
  const withStop = `${text}.`
  const arabic = translate(withStop)
  if (arabic !== withStop) return arabic
  return `${translate(text)}.`
}

export const SESSIONS_RULES: readonly ArabicRule[] = [
  [/^(.+) \(Cohort (\d+)\)$/, (m, translate) => `${translate(m[1] as string)} (الدفعة ${m[2]})`],
  [
    /^(Demo Academy|Demo Training Studio), (.+)$/,
    (m, translate) => `${translate(m[1] as string)}، ${translate(m[2] as string)}`,
  ],
  [QATAR_TIME, (m) => arabicQatarTime(m[0])],
  [/^Session cancelled — (.+)$/, (m, translate) => `أُلغيت الجلسة — ${translate(m[1] as string)}`],
  [
    /^Your session has been rescheduled — (.+)$/,
    (m, translate) => `أُعيدت جدولة جلستك — ${translate(m[1] as string)}`,
  ],
  [
    /^Hello (.+?), your session scheduled for (.+?) has been cancelled\. Reason: (.+?)\.?\. Your learning progress has been saved\. Please visit My sessions to choose another available session\. Contact the Academy through Help if you need support\.$/,
    (m, translate) =>
      `مرحبًا ${translate(m[1] as string)}، أُلغيت جلستك المقررة في ${arabicQatarTime(m[2] as string)}. السبب: ${reason(m[3] as string, translate)} حُفظ تقدّمك في التعلّم. يُرجى زيارة جلساتي لاختيار جلسة أخرى متاحة. تواصل مع الأكاديمية عبر المساعدة إذا احتجت إلى دعم.`,
  ],
  [
    /^Hello (.+?), your session with (.+?) has moved from (.+?) to (.+?)\. Format: (.+?)\. Location: (.+?)\. Reason: (.+?)\.?\. Please review your booking in My sessions\. You can choose another eligible session if the new time does not work for you\.$/,
    (m, translate) =>
      `مرحبًا ${translate(m[1] as string)}، نُقلت جلستك مع ${translate(m[2] as string)} من ${arabicQatarTime(m[3] as string)} إلى ${arabicQatarTime(m[4] as string)}. الصيغة: ${translate(m[5] as string)}. المكان: ${translate(m[6] as string)}. السبب: ${reason(m[7] as string, translate)} يُرجى مراجعة حجزك في جلساتي. يمكنك اختيار جلسة مؤهلة أخرى إذا لم يناسبك الموعد الجديد.`,
  ],
  [
    /^Hello (.+?), your trainer has returned your submission with feedback\. Please review it in Assignments and submit a revised version\.$/,
    (m, translate) =>
      `مرحبًا ${translate(m[1] as string)}، أعاد المدرّب تسليمك مع ملاحظات. يُرجى مراجعته في المهام وتسليم نسخة معدّلة.`,
  ],
]
