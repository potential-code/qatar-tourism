import { arabicCount, CPD_UNIT_WORDS, isolate } from './bidi'
import type { ArabicRule } from './types'

/**
 * L5 seed records: credentials and CPD, approvals, audit reasons, enrolment reasons, integration
 * settings, CRM events and mappings, role-play replies and feedback, assignment reviews and the
 * generated written responses.
 */

const CREDENTIALS: Record<string, string> = {
  'Renewal refresher course': 'الدورة التنشيطية للتجديد',
  'Refresher course completed': 'اكتملت الدورة التنشيطية',
  'Complete the short retraining path first': 'أكمل مسار إعادة التدريب القصير أولًا',
  'This certificate has already been decided': 'سبق البت في هذه الشهادة',
  'Program A certificate': 'شهادة البرنامج A',
  'Understanding visitor needs workshop': 'ورشة فهم احتياجات الزائر',
  'Guest Service Excellence (illustrative external course)':
    'التميّز في خدمة الضيوف (دورة خارجية توضيحية)',
  'First Aid for Tourism Venues (illustrative external course)':
    'الإسعافات الأولية في المواقع السياحية (دورة خارجية توضيحية)',
  'Cultural Heritage Interpretation (illustrative external course)':
    'تفسير التراث الثقافي (دورة خارجية توضيحية)',
  'Customer Care Basics (illustrative external course)':
    'أساسيات رعاية العملاء (دورة خارجية توضيحية)',
  'Recognised 3 of 4 hours: one hour repeats Academy content.':
    'اعتُمدت 3 ساعات من 4: ساعة واحدة تكرّر محتوى الأكاديمية.',
  'The reference could not be matched to the evidence. Resubmit a clear copy.':
    'تعذّرت مطابقة الرقم المرجعي مع الإثبات. أعد إرسال نسخة واضحة.',
  'All Program A conditions verified (prior cycle)':
    'تم التحقق من جميع شروط البرنامج A (الدورة السابقة)',
  'Renewal checklist complete; the earlier credential is kept as superseded':
    'اكتملت قائمة التجديد؛ وتُحفظ الشهادة السابقة بوصفها شهادة مُستبدَلة',
  'Issued before an assessment-integrity review; withdrawn (demonstration record)':
    'صدرت قبل مراجعة نزاهة التقييم؛ وسُحبت (سجل تجريبي)',
  'Learner asked the Academy to request a licence review (demonstration).':
    'طلب المتعلّم من الأكاديمية تقديم طلب لمراجعة الترخيص (عرض تجريبي).',
}

const APPROVALS: Record<string, string> = {
  'Guest Service Excellence, 1.5 CPD hours claimed':
    'التميّز في خدمة الضيوف، طلب احتساب 1.5 ساعة CPD',
  'First Aid for Tourism Venues, 3 CPD hours claimed':
    'الإسعافات الأولية في المواقع السياحية، طلب احتساب 3 ساعات CPD',
  'Line manager confirmed the nomination (demonstration note)':
    'أكّد المدير المباشر الترشيح (ملاحظة تجريبية)',
  'Self-nominated; no manager confirmation': 'ترشيح ذاتي؛ دون تأكيد من المدير',
  'A manager confirmation is required. Ask your manager to confirm the nomination, then submit a new request.':
    'يلزم تأكيد من المدير. اطلب من مديرك تأكيد الترشيح، ثم قدّم طلبًا جديدًا.',
  'A manager confirmation is required.': 'يلزم تأكيد من المدير.',
}

const AUDIT: Record<string, string> = {
  'Aisha Rahman also marks the Program B short response':
    'تقيّم عائشة رحمن أيضًا الإجابة القصيرة في البرنامج B',
  'Administrator override: works in hotel guest services, profile was incomplete at enrolment.':
    'تجاوز من المسؤول: يعمل في خدمات الضيوف بالفنادق، وكان الملف الشخصي غير مكتمل عند التسجيل.',
  'Repeated failed sign-in attempts (simulated)': 'محاولات تسجيل دخول فاشلة متكررة (محاكاة)',
  'Initial published version': 'الإصدار المنشور الأول',
}

const INTEGRATIONS: Record<string, string> = {
  'SCORM 2004 package': 'حزمة SCORM 2004',
  'xAPI activity (simulated learning record store)': 'نشاط xAPI (مخزن سجلات تعلّم محاكى)',
  'Value map: QT-B to Program B, QT-C to Program C (QT-A has no mapping yet)':
    'ربط القيم: QT-B إلى البرنامج B، وQT-C إلى البرنامج C (لا ربط لـQT-A بعد)',
  Copy: 'نسخ',
  'OAuth 2.0 client credentials (simulated)': 'بيانات اعتماد عميل OAuth 2.0 (محاكاة)',
  'REST with webhooks': 'REST مع خطافات الويب (webhooks)',
  Sandbox: 'بيئة الاختبار',
  'Demo CRM (illustrative)': 'نظام CRM تجريبي (توضيحي)',
  'To be confirmed': 'سيتم التأكيد لاحقًا',
  'Not configured': 'غير مهيّأ',
  'Connected demo': 'اتصال تجريبي',
  'Souq Waqif evening walk': 'جولة مسائية في سوق واقف',
}

/** Role-play learner replies and feedback phrases (client/src/mocks/seed/roleplay-text.ts). */
const ROLEPLAY: Record<string, string> = {
  'I am sorry about this, I can see why that is frustrating. Let me help you find a good alternative.':
    'أعتذر عن ذلك، وأتفهّم سبب انزعاجك. دعني أساعدك في إيجاد بديل مناسب.',
  'Could you tell me how much time you have this afternoon, and who is travelling with you?':
    'هل يمكنك إخباري بالوقت المتاح لديك بعد ظهر اليوم، ومن يرافقك في الرحلة؟',
  'I can offer two options that I have checked: a later guided visit today, or the same experience tomorrow morning.':
    'يمكنني أن أعرض خيارين تحققت منهما: زيارة بصحبة مرشد في وقت لاحق اليوم، أو التجربة نفسها صباح الغد.',
  'If neither works, I will pass your request to my supervisor so you get an answer before the end of the day.':
    'إذا لم يناسبك أي منهما، فسأحيل طلبك إلى مشرفي لتحصل على رد قبل نهاية اليوم.',
  'To confirm: I will check availability for the later visit and message you within the hour.':
    'للتأكيد: سأتحقق من توفر الزيارة اللاحقة وأراسلك خلال ساعة.',
  'Do not worry, we will find the meeting point together. Can you tell me what you can see around you?':
    'لا تقلق، سنجد نقطة الالتقاء معًا. هل يمكنك أن تخبرني بما تراه حولك؟',
  'Walk past the coffee shop, then turn left at the second crossing. The meeting point is on your right.':
    'امشِ متجاوزًا المقهى، ثم انعطف يسارًا عند التقاطع الثاني. نقطة الالتقاء على يمينك.',
  'I will check the route on the official map so I give you the right directions.':
    'سأتحقق من المسار على الخريطة الرسمية لأعطيك التوجيهات الصحيحة.',
  'Could you repeat the steps back to me, so I know I explained them clearly?':
    'هل يمكنك أن تعيد عليّ الخطوات، لأتأكد أنني شرحتها بوضوح؟',
  'If you are still unsure, call the Academy desk and we will meet you halfway.':
    'إذا كنت لا تزال غير متأكد، فاتصل بمكتب الأكاديمية وسنلاقيك في منتصف الطريق.',
  'Thank you for telling me. Could you share what kind of step-free access your group member needs?':
    'شكرًا لإخباري. هل يمكنك توضيح نوع المسار الخالي من الدرج الذي يحتاجه أحد أفراد مجموعتك؟',
  'I will confirm the route and entrances with the venue before I promise anything.':
    'سأتأكد من المسار والمداخل مع إدارة الموقع قبل أن أعد بأي شيء.',
  'Having checked, the main route is step-free. The side path is uneven, so I suggest the main route.':
    'بعد التحقق، المسار الرئيسي خالٍ من الدرج. أما المسار الجانبي فغير مستوٍ، لذا أقترح المسار الرئيسي.',
  'If the main route cannot be confirmed, I can offer an alternative visit with full step-free access.':
    'إذا تعذّر تأكيد المسار الرئيسي، يمكنني أن أعرض زيارة بديلة يمكن الوصول إليها بالكامل دون درج.',
  'I will call you back by this afternoon with a verified answer.':
    'سأعاود الاتصال بك بإجابة مؤكدة بعد ظهر اليوم على أبعد تقدير.',
  'Thank you for letting us know. How long do you expect the rest of your group to be?':
    'شكرًا لإبلاغنا. كم من الوقت تتوقع أن يتأخر باقي أفراد مجموعتك؟',
  'The stated policy is that late arrivals may join if space remains, and I cannot promise more than that.':
    'تنص السياسة المعلنة على أن المتأخرين يمكنهم الانضمام إذا بقيت أماكن متاحة، ولا يمكنني أن أعد بأكثر من ذلك.',
  'I cannot make an exception myself, but I will ask my supervisor to review your situation now.':
    'لا يمكنني أن أمنح استثناءً بنفسي، لكنني سأطلب من مشرفي مراجعة وضعك الآن.',
  'I will message you as soon as I have a decision, and keep your place as far as the policy allows.':
    'سأراسلك فور صدور القرار، وسأحتفظ بمكانك بالقدر الذي تسمح به السياسة.',
  'To confirm: wait at the entrance, and I will update you within fifteen minutes.':
    'للتأكيد: انتظر عند المدخل، وسأوافيك بالمستجدات خلال خمس عشرة دقيقة.',

  'You acknowledged the visitor’s frustration.': 'أقررت بانزعاج الزائر.',
  'You stayed calm and respectful throughout.': 'حافظت على هدوئك واحترامك طوال الوقت.',
  'You asked a useful question before offering options.': 'طرحت سؤالًا مفيدًا قبل عرض الخيارات.',
  'You gave clear steps in plain language.': 'قدّمت خطوات واضحة بلغة مبسّطة.',
  'Verify availability before promising an alternative.': 'تحقّق من التوفر قبل أن تعد ببديل.',
  'Check understanding before ending the conversation.': 'تأكّد من الفهم قبل إنهاء المحادثة.',
  'Offer a second option earlier in the conversation.': 'اعرض خيارًا ثانيًا في وقت أبكر من المحادثة.',
  'Ask one question about timing before presenting options.':
    'اطرح سؤالًا واحدًا عن التوقيت قبل عرض الخيارات.',
  'Acknowledge the visitor’s feelings first, in one short sentence.':
    'أقرّ بمشاعر الزائر أولًا، في جملة واحدة قصيرة.',
  'Keep this warm, steady tone through the whole conversation.':
    'حافظ على هذه النبرة الدافئة والثابتة طوال المحادثة.',
  'Ask one question about timing or interests before suggesting anything.':
    'اطرح سؤالًا واحدًا عن التوقيت أو الاهتمامات قبل اقتراح أي شيء.',
  'Your questions were well targeted. Keep them to one at a time.':
    'كانت أسئلتك موجّهة جيدًا. اطرحها سؤالًا واحدًا في كل مرة.',
  'Use shorter sentences and plain words, then check understanding.':
    'استخدم جملًا أقصر وكلمات بسيطة، ثم تأكّد من الفهم.',
  'Clear and easy to follow. Summarise the next step once more at the end.':
    'واضح وسهل المتابعة. لخّص الخطوة التالية مرة أخرى في النهاية.',
  'Verify from an authorised source before you promise anything.':
    'تحقّق من مصدر معتمد قبل أن تعد بأي شيء.',
  'You kept to what you could verify. Keep naming the limits of your authority.':
    'التزمت بما يمكنك التحقق منه. استمر في توضيح حدود صلاحياتك.',
  'Offer two feasible options and say exactly what happens next.':
    'اعرض خيارين ممكنين ووضّح بدقة ما سيحدث بعد ذلك.',
  'A practical solution with a clear follow-up. Add a time for the follow-up.':
    'حل عملي مع متابعة واضحة. أضف موعدًا للمتابعة.',
}

/** Trainer feedback on assignment submissions. */
const REVIEWS: Record<string, string> = {
  'Good structure, but the escalation path is missing. Add who you would involve and when.':
    'بنية جيدة، لكن مسار التصعيد غير موجود. أضف من ستُشرك ومتى.',
  'Your two options are clear. Please add a follow-up message and say when it will be sent.':
    'خياراك واضحان. يُرجى إضافة رسالة متابعة وتحديد موعد إرسالها.',
  'Discovery questions need to come before the options. Revise the order and resubmit.':
    'يجب أن تسبق الأسئلةُ الاستكشافية الخيارات. عدّل الترتيب وأعد التسليم.',
  'Add detail on how you would verify availability before promising an alternative.':
    'أضف تفاصيل عن كيفية التحقق من التوفر قبل أن تعد ببديل.',
  'Clear, practical and well organised. The follow-up message is especially strong.':
    'واضح وعملي ومنظّم جيدًا. رسالة المتابعة قوية بشكل خاص.',
  'Good discovery questions and two feasible options. Tighten the escalation path next time.':
    'أسئلة استكشافية جيدة وخياران ممكنان. أحكِم صياغة مسار التصعيد في المرة القادمة.',
  'Professional tone and a realistic plan. Approved.': 'نبرة احترافية وخطة واقعية. تمت الموافقة.',
  'Specific and respectful. A great example of verifying before promising.':
    'محدد ومحترم. مثال رائع على التحقق قبل الوعد.',
  'Good discovery questions and a clear first option. Your escalation path is missing: say who you would involve and when. Please add a follow-up message and resubmit.':
    'أسئلة استكشافية جيدة وخيار أول واضح. مسار التصعيد غير موجود: وضّح من ستُشرك ومتى. يُرجى إضافة رسالة متابعة وإعادة التسليم.',
}

/** The sentence bank behind seeded written responses (roleplay-text.ts `SENTENCES`). */
const RESPONSE_SENTENCES: Record<string, string> = {
  'Thank you for letting me know that your plans have changed, and I am sorry for the disappointment.':
    'شكرًا لإبلاغي بتغيّر خططك، وأنا آسف لخيبة أملك.',
  'Could you tell me what matters most to you today, and how much time you have?':
    'هل يمكنك إخباري بما يهمك أكثر اليوم، وكم من الوقت لديك؟',
  'I can offer two options that I have checked with the venue, so you do not need to search yourself.':
    'يمكنني أن أعرض خيارين تحققت منهما مع إدارة الموقع، فلا داعي لأن تبحث بنفسك.',
  'The first option keeps the same experience on another day, and the second is a similar activity this afternoon.':
    'الخيار الأول يحافظ على التجربة نفسها في يوم آخر، والثاني نشاط مشابه بعد ظهر اليوم.',
  'If neither option suits you, I will pass your request to my supervisor and explain the next step.':
    'إذا لم يناسبك أي من الخيارين، فسأحيل طلبك إلى مشرفي وأوضح لك الخطوة التالية.',
  'I will send you a short message by the end of the day to confirm what we agreed.':
    'سأرسل إليك رسالة قصيرة قبل نهاية اليوم لتأكيد ما اتفقنا عليه.',
  'Please let me know if you need step-free access or any other support so I can arrange it.':
    'يُرجى إعلامي إذا كنت تحتاج إلى مسار خالٍ من الدرج أو أي دعم آخر حتى أرتّبه لك.',
  'I will check availability from the official source before I confirm anything.':
    'سأتحقق من التوفر من المصدر الرسمي قبل أن أؤكد أي شيء.',
  'To make sure I explained this clearly, would you like me to repeat the steps?':
    'لأتأكد من أنني شرحت ذلك بوضوح، هل تريد أن أعيد الخطوات؟',
  'Thank you for your patience, and I will follow up with you personally.':
    'شكرًا لصبرك، وسأتابع معك شخصيًا.',
}

const SENTENCE_LIST = Object.keys(RESPONSE_SENTENCES)
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * A seeded written response: whole sentences from the bank, cut at a word count, so the last
 * sentence can be cut short ("I will send you a short."). A cut sentence shows the same share of
 * its Arabic words, ending with "…".
 */
export function arabicResponseText(text: string): string | null {
  const out: string[] = []
  let rest = text
  while (rest.length > 0) {
    const whole = SENTENCE_LIST.find((s) => rest === s || rest.startsWith(`${s} `))
    if (whole) {
      out.push(RESPONSE_SENTENCES[whole] as string)
      rest = rest.slice(whole.length + 1)
      continue
    }
    // The generator adds "." to a cut text, also after a "?" ("…have?.").
    const doubled = SENTENCE_LIST.find((s) => rest === `${s}.`)
    if (doubled) {
      out.push(RESPONSE_SENTENCES[doubled] as string)
      break
    }
    const cut = rest.replace(/\.$/, '')
    const source = SENTENCE_LIST.find((s) => s.startsWith(`${cut} `))
    if (!source) return null
    const words = (RESPONSE_SENTENCES[source] as string).split(' ')
    const share = cut.split(' ').length / source.split(' ').length
    const keep = Math.max(1, Math.round(words.length * share))
    out.push(
      `${words
        .slice(0, keep)
        .join(' ')
        .replace(/[،.؟]$/, '')}…`,
    )
    break
  }
  return out.join(' ')
}

const RESPONSE_START = new RegExp(
  `^(?:${SENTENCE_LIST.map(escapeRegExp).join('|')}) (?:${SENTENCE_LIST.map((s) => escapeRegExp(s.split(' ').slice(0, 2).join(' '))).join('|')})`,
)

/** Suffixes the enrolment services append to a recorded path reason ("<reason>; <suffix>"). */
const REASON_SUFFIX: Readonly<Record<string, string>> = {
  'overridden by an administrator': 'مع تجاوز من المسؤول',
  'profile completed before the learner started': 'اكتمل الملف الشخصي قبل أن يبدأ المتعلّم',
  'accepted by the learner after a profile update': 'وافق عليه المتعلّم بعد تحديث الملف الشخصي',
}

/** The base reason from `resolvePathRule` (shared/content/paths.ts), in Arabic, or null. */
function pathReason(text: string, translate: (text: string) => string): string | null {
  const rule = text.match(/^Rule match \(priority (\d+)\): (.+)$/)
  if (rule) return `مطابقة القاعدة (الأولوية ${rule[1]}): ${translate(rule[2] as string)}`
  const fallback = text.match(/^Default path( \(profile incomplete\))?: (.+)$/)
  if (fallback) {
    return `المسار الافتراضي${fallback[1] ? ' (الملف الشخصي غير مكتمل)' : ''}: ${translate(
      fallback[2] as string,
    )}`
  }
  return null
}

const ENROLMENT_RULES: ArabicRule[] = [
  [
    /^((?:Rule match \(priority \d+\)|Default path(?: \(profile incomplete\))?): .+?)((?:; [^;]+)*)$/,
    (m, translate) => {
      const base = pathReason(m[1] as string, translate) ?? (m[1] as string)
      const suffixes = (m[2] ?? '')
        .split('; ')
        .filter(Boolean)
        .map((suffix) => REASON_SUFFIX[suffix] ?? translate(suffix))
      return [base, ...suffixes].join('؛ ')
    },
  ],
]

export const RECORDS_COPY: Readonly<Record<string, string>> = {
  ...CREDENTIALS,
  ...APPROVALS,
  ...AUDIT,
  ...INTEGRATIONS,
  ...ROLEPLAY,
  ...REVIEWS,
  ...RESPONSE_SENTENCES,
}

/** A title isolated when it is still Latin (a learner-typed course name has no Arabic). */
const titleText = (text: string) => (/[A-Za-z]/.test(text) ? isolate(text) : text)
const unitWords = (unit: string) =>
  unit.startsWith('credit') ? CPD_UNIT_WORDS.credit : CPD_UNIT_WORDS.hour

/** Notes and errors from client/src/services/external-certificates.service.ts. */
const EXTERNAL_RULES: ArabicRule[] = [
  [
    /^(.+), (\d+(?:\.\d+)?) (?:CPD )?(hours?|credits?) claimed$/,
    (m, translate) =>
      `${titleText(translate(m[1] as string))}، طلب احتساب ${arabicCount(
        m[2] as string,
        unitWords(m[3] as string),
        { genitive: true },
      )}${/CPD/.test(m[0]) ? ' CPD' : ''}`,
  ],
  [
    /^The recognised amount must be above zero and no more than the (\d+(?:\.\d+)?) (hours?|credits?) claimed$/,
    (m) =>
      `يجب أن يكون المقدار المعتمد أكبر من صفر وألا يتجاوز المقدار المطلوب (${arabicCount(
        m[1] as string,
        unitWords(m[2] as string),
      )})`,
  ],
]

export const RECORDS_RULES: readonly ArabicRule[] = [
  ...ENROLMENT_RULES,
  ...EXTERNAL_RULES,
  [RESPONSE_START, (m) => arabicResponseText(m.input as string) ?? (m.input as string)],
]
