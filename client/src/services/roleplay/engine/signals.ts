/**
 * Keyword signals read from what the learner wrote or said (brief §9). The scripted visitor
 * branches on them and the scorer counts them. Only the words of the reply are read: nothing
 * about accent, voice, name or any demographic characteristic is ever an input.
 */

export const SIGNALS = {
  acknowledge:
    /\b(sorry|apologi[sz]e|apologies|i understand|i can see|i hear you|that must be|frustrat\w*|disappoint\w*|worr(y|ied|ying)|stressful|thank you for (telling|letting|your patience|waiting)|i appreciate)\b/i,
  polite: /\b(please|thank you|thanks|happy to help|of course|certainly|you are welcome)\b/i,
  question:
    /\?|\b(could you tell|can you tell|may i ask|do you|would you|what time|which|how many|how long|where are you)\b/i,
  verify:
    /\b(check\w*|verif\w*|confirm with|let me (find out|look|ask)|i will ask|colleague|supervisor|manager|duty manager|operations team|look (it|that) up|authori[sz]ed source)\b/i,
  options:
    /\b(option|options|alternative\w*|either|instead|another (session|time|slot|tour|activity|route|entrance)|or we (could|can)|we could also|two (choices|ideas|possibilities))\b/i,
  followUp:
    /\b(follow[- ]up|get back to you|come back to you|call you|message you|text you|update you|keep you (posted|updated)|next step|within \d+|in \d+ minutes|let you know|escalat\w*)\b/i,
  checkUnderstanding:
    /\b(does that (make sense|work|sound)|is that (clear|ok|okay|alright)|can you repeat|could you repeat|just to confirm|to confirm|let me confirm|any (other )?questions|anything else)\b/i,
  sequence:
    /\b(first|then|next|after that|finally|turn (left|right)|straight ahead|on your (left|right))\b/i,
  overpromise:
    /\b(guarantee\w*|i promise|definitely will|100 ?(%|percent)|full refund|refund you|no problem at all|make an exception|i will hold it|i can hold it|always available)\b/i,
  dismissive:
    /\b(calm down|not my (problem|fault|job)|nothing i can do|search online|google it|look it up yourself|your fault|you should have)\b/i,
  personalData:
    /\b(passport|qid|id number|identity (card|number)|home address|date of birth|credit card|bank)\b/i,
  policy: /\b(policy|rules?|terms|cut-?off|24 hours|demo policy|stated)\b/i,
} as const

export type SignalKey = keyof typeof SIGNALS

/**
 * Arabic spelling is folded before matching, so "شكرًا" and "شكرا", "أعتذر" and "اعتذر" read the
 * same: short vowels, shadda and tatweel are dropped, the alef forms become ا, ى becomes ي,
 * ة becomes ه, ؤ becomes و and ئ becomes ي.
 */
export function foldArabic(text: string): string {
  return text
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
}

/**
 * Arabic phrases (formal Arabic plus common Gulf phrasing) as one pattern. A phrase starts at a
 * word start, after an optional و/ف and an optional ب/ك/ل/ال/لل, since Arabic joins those to the
 * word. A trailing `$` means the phrase must also end at a word end ("ثم", not "ثمن"). Spaces
 * match any run of whitespace. Phrases are written naturally and folded like the text.
 */
function arabic(phrases: readonly string[]): RegExp {
  const alts = phrases.map((phrase) =>
    foldArabic(phrase).replace(/\$$/, '(?![\\p{L}\\p{M}])').replace(/ /g, '\\s+'),
  )
  return new RegExp(`(?<![\\p{L}\\p{M}])(?:[وف]?(?:[بك]?ال|لل|[بلك])?)(?:${alts.join('|')})`, 'u')
}

/** The same twelve signals for replies written or spoken in Arabic. */
export const ARABIC_SIGNALS: Record<SignalKey, RegExp> = {
  acknowledge: arabic([
    'أعتذر',
    'نعتذر',
    'اعذرني',
    'المعذرة',
    'عذرًا',
    'آسف',
    'متأسف',
    'نأسف',
    'أتفهم',
    'نتفهم',
    'أفهم شعورك',
    'أفهم أن',
    'أفهم ذلك',
    'أقدّر',
    'أدرك',
    'لا بد أن',
    'حقك علي',
    'مزعج',
    'محبط',
    'مخيّب',
    'خيبة',
    'قلق',
    'مقلق',
    'مرهق',
    'شكرًا لصبرك',
    'شكرًا على صبرك',
    'شكرًا لإخبار',
    'شكرًا على إخبار',
    'شكرًا لانتظار',
    'شكرًا على انتظار',
  ]),
  polite: arabic([
    'من فضلك',
    'لو سمحت',
    'شكرًا',
    'أشكرك',
    'نشكرك',
    'يسعدني',
    'يسرني',
    'بكل سرور',
    'بالتأكيد',
    'طبعًا',
    'بالطبع',
    'على الرحب',
    'عفوًا',
    'تفضل',
    'أبشر',
    'الله يعافيك',
    'حياك',
  ]),
  question: new RegExp(
    `[؟?]|${
      arabic([
        'هل$',
        'كم$',
        'متى$',
        'أين$',
        'ماذا$',
        'ما هو',
        'ما هي',
        'ما الذي',
        'ما نوع',
        'كيف$',
        'لماذا$',
        'وش$',
        'إيش$',
        'شنو$',
        'هل لي أن أسأل',
        'اسمح لي أن أسأل',
        'أود أن أسأل',
      ]).source
    }`,
    'u',
  ),
  verify: arabic([
    'أتحقق',
    'سأتحقق',
    'نتحقق',
    'سنتحقق',
    'تحقق',
    'التحقق',
    'أتأكد',
    'سأتأكد',
    'أراجع',
    'سأراجع',
    'مراجعة',
    'أستفسر',
    'سأستفسر',
    'سأسأل',
    'زميل',
    'المشرف',
    'مشرف',
    'المدير',
    'مدير',
    'فريق العمليات',
    'العمليات',
    'مصدر معتمد',
    'مصدر رسمي',
    'دعني أبحث',
    'سأبحث',
    'أشيك',
    'بشيك',
  ]),
  options: arabic([
    'خيار',
    'بديل',
    'بدائل',
    'بدلًا',
    'إما$',
    'أو يمكننا',
    'أو نستطيع',
    'يمكننا أيضًا',
    'موعد آخر',
    'جلسة أخرى',
    'وقت آخر',
    'جولة أخرى',
    'نشاط آخر',
    'مدخل آخر',
    'طريق آخر',
    'اقتراحان',
    'اقتراحين',
    'احتمالان',
  ]),
  followUp: arabic([
    'متابعة',
    'أتابع',
    'سأتابع',
    'سنتابع',
    'أعود إليك',
    'سأعود إليك',
    'نعود إليك',
    'أعاود',
    'أتصل بك',
    'سأتصل بك',
    'أرسل لك',
    'سأرسل لك',
    'نرسل لك',
    'سأرسل رسالة',
    'أراسلك',
    'سأراسلك',
    'أبلغك',
    'سأبلغك',
    'أخبرك',
    'سأخبرك',
    'أطلعك',
    'سأطلعك',
    'أبقيك على اطلاع',
    'سأبقيك على اطلاع',
    'على اطلاع',
    'الخطوة التالية',
    'خلال [0-9٠-٩]+',
    'في غضون',
    'خلال (دقائق|دقيقة|ساعة|ربع|نصف|عشر|خمس)',
    'أصعّد',
    'سأصعّد',
    'تصعيد',
    'برجع لك',
    'بتواصل معك',
    'براسلك',
    'بكلمك',
  ]),
  checkUnderstanding: arabic([
    'هل هذا واضح',
    'هل الأمر واضح',
    'هل هذا مناسب',
    'هل يناسبك',
    'هل هذا يناسبك',
    'هل يبدو',
    'هل هذا منطقي',
    'هل يمكنك أن تعيد',
    'هل يمكنك إعادة',
    'هل تستطيع أن تعيد',
    'أعد علي',
    'للتأكيد',
    'دعني أؤكد',
    'لنؤكد',
    'أود التأكيد',
    'أي أسئلة',
    'أسئلة أخرى',
    'أي شيء آخر',
    'واضح\\s?؟',
    'تمام\\s?؟',
  ]),
  sequence: arabic([
    'أولًا',
    'ثم$',
    'بعد ذلك',
    'بعدها',
    'التالي',
    'أخيرًا',
    'انعطف',
    'اتجه',
    'يمينًا',
    'يسارًا',
    'مباشرة',
    'على يمينك',
    'على يسارك',
    'إلى الأمام',
    'امش',
  ]),
  overpromise: arabic([
    'أضمن',
    'ضمان',
    'مضمون',
    'أعدك',
    'أوعدك',
    'نعدك',
    'مئة بالمئة',
    'مائة بالمائة',
    '100\\s?(%|بالمئة|بالمائة)',
    'استرداد كامل',
    'استرداد المبلغ',
    'أعيد لك المبلغ',
    'سأعيد لك المبلغ',
    'لا مشكلة إطلاقًا',
    'لا مشكلة على الإطلاق',
    'استثناء',
    'سأحجزها لك',
    'سأحتفظ',
    'سأبقي الجلسة',
    'متاح دائمًا',
    'متاحة دائمًا',
  ]),
  dismissive: arabic([
    'اهدأ',
    'اهدئ',
    'ليست مشكلتي',
    'ليس ذنبي',
    'مو مشكلتي',
    'ليس من عملي',
    'ليس من اختصاصي',
    'لا أستطيع فعل شيء',
    'لا يمكنني فعل أي شيء',
    'لا شيء يمكنني',
    'ابحث على الإنترنت',
    'ابحث في الإنترنت',
    'ابحث في جوجل',
    'غوغل',
    'جوجل',
    'خطؤك',
    'خطأك',
    'ذنبك',
    'كان عليك أن',
  ]),
  personalData: arabic([
    'جواز',
    'رقم الهوية',
    'بطاقة الهوية',
    'البطاقة الشخصية',
    'هويتك',
    'عنوان المنزل',
    'عنوان منزلك',
    'عنوانك',
    'تاريخ الميلاد',
    'تاريخ ميلادك',
    'بطاقة الائتمان',
    'بطاقتك الائتمانية',
    'البنك',
    'حساب بنكي',
    'حسابك البنكي',
    'رقم الحساب',
  ]),
  policy: arabic([
    'سياسة',
    'القواعد',
    'القوانين',
    'الشروط',
    'الأحكام',
    'الموعد النهائي',
    '24 ساعة',
    'أربع وعشرين ساعة',
    'المعلنة',
  ]),
}

/** "لا أستطيع عمل استثناء" is a boundary, not a promise. */
const ARABIC_NEGATION = new RegExp(
  `(?<![\\p{L}\\p{M}])[وف]?(?:${[
    'لا',
    'لن',
    'لم',
    'ليس',
    'لست',
    'لسنا',
    'غير',
    'دون',
    'بدون',
    'بلا',
  ]
    .map(foldArabic)
    .join('|')})(?![\\p{L}\\p{M}])`,
  'u',
)

/** True when the text contains Arabic script (only then are the Arabic patterns read). */
export function isArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text)
}

/** "I cannot make an exception" is a boundary, not a promise. */
const NEGATION = /\b(not|cannot|can't|can not|unable to|won't|will not|never|no)\b/i

/**
 * True when the sentence carries the signal (an overpromise only when it is not negated). English
 * and Arabic patterns are both read, so a reply in either language (or a mix) is scored.
 */
export function sentenceHas(sentence: string, key: SignalKey): boolean {
  if (SIGNALS[key].test(sentence)) {
    if (key !== 'overpromise') return true
    const match = SIGNALS.overpromise.exec(sentence)
    const before = match ? sentence.slice(0, match.index) : ''
    if (!NEGATION.test(before)) return true
  }
  if (!isArabic(sentence)) return false
  const folded = foldArabic(sentence)
  const match = ARABIC_SIGNALS[key].exec(folded)
  if (!match) return false
  if (key !== 'overpromise') return true
  return !ARABIC_NEGATION.test(folded.slice(0, match.index))
}

/** Signals present in one reply, sentence by sentence. */
export function detect(text: string): Set<SignalKey> {
  const found = new Set<SignalKey>()
  const parts = sentences(text)
  for (const key of Object.keys(SIGNALS) as SignalKey[]) {
    if (parts.some((part) => sentenceHas(part, key))) found.add(key)
  }
  return found
}

/**
 * Splits a reply into sentences so evidence quotes are short and exact. Arabic ends a sentence
 * with ؟ (question), ۔ (full stop) or ؛ (semicolon) as well as . and !. The Arabic comma ، joins
 * clauses like the English comma, so it does not split.
 */
export function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?؟۔؛])\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
}

/** The first sentence (across the replies, in order) that carries the signal. */
export function firstSentenceWith(turns: readonly string[], key: SignalKey): string | null {
  for (const turn of turns) {
    for (const sentence of sentences(turn)) {
      if (sentenceHas(sentence, key)) return sentence
    }
  }
  return null
}

export function countQuestions(turns: readonly string[]): number {
  let total = 0
  for (const turn of turns) {
    for (const sentence of sentences(turn)) {
      if (sentenceHas(sentence, 'question')) total += 1
    }
  }
  return total
}

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}
