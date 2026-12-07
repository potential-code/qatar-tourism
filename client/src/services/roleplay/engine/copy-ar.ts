import { ROLEPLAY_SCENARIOS } from '@shared/content/scenarios'
import { AR_PRACTICE } from '@shared/content/scenarios-ar'
import { REACTIONS } from './script'

/**
 * Arabic for the role-play engine's own copy: rubric feedback, the visitor's branch lines and
 * reactions, and the prerecorded demonstration replies. Keyed by the exact English text, which
 * the engine keeps producing and the demo database keeps storing; the learner screens show the
 * Arabic at render time (registered with `registerArabicCopy` in features/roleplay) and
 * `scoreConversation(..., 'ar')` returns it directly. Arabic is never stored.
 */

/** Strength, suggestion and retry lines from scoring.ts. */
export const FEEDBACK_AR: Readonly<Record<string, string>> = {
  // Empathy and professionalism
  'Keep naming the visitor’s feeling before you move to solutions.':
    'واصل التعبير عن تفهّمك لشعور الزائر قبل أن تنتقل إلى الحلول.',
  'Add a courteous phrase such as “thank you for telling me” as the conversation goes on.':
    'أضف عبارة مهذّبة مثل «شكرًا لإخباري» مع تقدّم المحادثة.',
  'Open by acknowledging how the visitor feels before you ask or explain anything.':
    'ابدأ بالإقرار بشعور الزائر قبل أن تسأل أو تشرح أي شيء.',
  'You acknowledged the visitor’s feelings and stayed courteous.':
    'أقررت بمشاعر الزائر وحافظت على لباقتك.',
  // Discovery questions
  'Ask at least one open question about the visitor’s needs before offering anything.':
    'اطرح سؤالًا مفتوحًا واحدًا على الأقل عن احتياجات الزائر قبل أن تعرض أي شيء.',
  'Follow up with one question about timing or constraints before presenting options.':
    'أتبِع ذلك بسؤال عن التوقيت أو القيود قبل أن تعرض الخيارات.',
  'Ask your first question earlier, before you suggest a solution.':
    'اطرح سؤالك الأول في وقت أبكر، قبل أن تقترح حلًا.',
  'You asked useful questions to understand the visitor’s situation.':
    'طرحت أسئلة مفيدة لفهم موقف الزائر.',
  // Clarity
  'Check understanding, for example “Does that work for you?”, before you close.':
    'تأكّد من الفهم، مثلًا: «هل يناسبك ذلك؟»، قبل أن تختم.',
  'Keep each reply short: one idea per sentence, in plain language.':
    'اجعل كل ردّ قصيرًا: فكرة واحدة في كل جملة، وبلغة بسيطة.',
  'Use clear steps such as “first” and “then” when you explain what happens next.':
    'استخدم خطوات واضحة مثل «أولًا» و«ثم» عندما تشرح ما سيحدث بعد ذلك.',
  'You explained things in plain language and checked understanding.':
    'شرحت الأمور بلغة بسيطة وتأكّدت من الفهم.',
  // Accuracy and boundaries
  'Verify availability before promising an alternative, and do not invent exceptions.':
    'تحقّق من التوفر قبل أن تعِد ببديل، ولا تختلق استثناءات.',
  'Only ask for the information you need; avoid identity or personal details.':
    'اطلب المعلومات التي تحتاج إليها فقط، وتجنّب بيانات الهوية والبيانات الشخصية.',
  'Say how you will verify information from an authorised source before confirming.':
    'وضّح كيف ستتحقّق من المعلومات من مصدر معتمد قبل التأكيد.',
  'Keep naming the source or person you will check with, so the visitor can trust it.':
    'واصل ذكر المصدر أو الشخص الذي ستتحقّق منه، حتى يثق الزائر بالمعلومة.',
  'You verified information instead of guessing or overpromising.':
    'تحقّقت من المعلومات بدلًا من التخمين أو الإفراط في الوعود.',
  // Solution and follow-through
  'Offer two feasible options so the visitor can choose.':
    'اعرض خيارين ممكنين ليختار الزائر بينهما.',
  'Close with a clear next step: who will do what, and by when.':
    'اختم بخطوة تالية واضحة: من سيفعل ماذا، ومتى.',
  'Confirm the agreed next step in your final reply.':
    'أكّد الخطوة التالية المتفق عليها في ردّك الأخير.',
  'You offered options and agreed a clear next step.':
    'عرضت خيارات واتفقت مع الزائر على خطوة تالية واضحة.',
  // Fallback strength
  'You completed every turn of the conversation, which gives you a baseline to build on.':
    'أكملت المحادثة حتى نهايتها، وهذا يمنحك نقطة انطلاق تبني عليها.',
  // Retry tips
  'Start with one sentence that names how the visitor feels.':
    'ابدأ بجملة واحدة تعبّر فيها عن تفهّمك لشعور الزائر.',
  'Ask what the visitor can see around them before giving directions.':
    'اسأل الزائر عمّا يراه حوله قبل أن تعطيه الاتجاهات.',
  'Ask one question about timing before presenting options.':
    'اطرح سؤالًا واحدًا عن التوقيت قبل أن تعرض الخيارات.',
  'Give at most three short steps, then ask the visitor to repeat them back.':
    'قدّم ثلاث خطوات قصيرة على الأكثر، ثم اطلب من الزائر أن يعيدها عليك.',
  'Explain the stated demo policy and escalate instead of promising an exception.':
    'اشرح السياسة التجريبية المعلنة وصعّد الأمر بدلًا من الوعد باستثناء.',
  'Check with an authorised source before you confirm anything.':
    'تحقّق من مصدر معتمد قبل أن تؤكّد أي شيء.',
  'End by confirming who will follow up, how, and by when.': 'اختم بتأكيد من سيتابع، وكيف، ومتى.',
}

/** The visitor's branch lines (script.ts) and the short reactions before a scripted line. */
export const VISITOR_AR: Readonly<Record<string, string>> = {
  'That is not very helpful. I came to you because I need someone to help me sort this out.':
    'هذا ليس مفيدًا كثيرًا. جئت إليك لأنني أحتاج إلى من يساعدني في حل هذه المشكلة.',
  'Why would you need that? I would rather not share it. I just need some help.':
    'لماذا تحتاج إلى ذلك؟ أفضّل ألا أشاركه. أحتاج إلى بعض المساعدة فقط.',
  'Can you really promise that? I do not want to be let down twice today.':
    'هل يمكنك حقًا أن تعدني بذلك؟ لا أريد أن أُخذل مرتين اليوم.',
  'Before we go on, do you understand how stressful this is for us?':
    'قبل أن نكمل، هل تدرك كم هذا مرهق لنا؟',
  'You have not asked anything about our situation yet.': 'لم تسألنا عن أي شيء يخص وضعنا حتى الآن.',
  'So what can we actually do? I still do not know what my choices are.':
    'إذن ماذا يمكننا أن نفعل فعلًا؟ ما زلت لا أعرف ما الخيارات المتاحة لي.',
  'Before we go on, do you understand how disappointing this is? We planned our day around it.':
    'قبل أن نكمل، هل تدرك كم هذا مخيّب للآمال؟ لقد خططنا يومنا كله على أساسه.',
  'You have not asked what would actually work for us.': 'لم تسألنا عمّا يناسبنا فعلًا.',
  'Do you really need that? I would rather not share it. I just need to find the meeting point.':
    'هل تحتاج إلى ذلك حقًا؟ أفضّل ألا أشاركه. أريد فقط أن أجد نقطة اللقاء.',
  'Are you sure? I really cannot afford to get this wrong.':
    'هل أنت متأكد؟ لا أحتمل أي خطأ في هذا الأمر.',
  'I am really anxious about this. I do not want to miss it.':
    'أنا قلق جدًا بشأن هذا. لا أريد أن يفوتني الموعد.',
  'But you do not know where I am yet. Should you not ask me first?':
    'لكنك لا تعرف أين أنا بعد. ألا يجب أن تسألني أولًا؟',
  'I already tried that and it did not help. Please, can you just guide me?':
    'جرّبت ذلك من قبل ولم يُفِد. أرجوك، هل يمكنك أن ترشدني أنت؟',
  'Why do you need her medical details? I have told you what she needs.':
    'لماذا تحتاج إلى تفاصيلها الطبية؟ لقد أخبرتك بما تحتاج إليه.',
  'Are you certain? Last time we were told it was fine and it was not.':
    'هل أنت متأكد؟ في المرة الماضية قيل لنا إن كل شيء على ما يرام ولم يكن كذلك.',
  'Do you not want to know what she needs first?': 'ألا تريد أن تعرف ما تحتاج إليه أولًا؟',
  'Really? I want to be sure that is actually allowed before I tell the others.':
    'حقًا؟ أريد أن أتأكد أن ذلك مسموح فعلًا قبل أن أخبر الآخرين.',
  'This is stressful. We planned this for weeks and half of us are stuck in traffic.':
    'هذا مرهق. خططنا لهذا منذ أسابيع، ونصفنا عالق في الزحام.',
  'Do you not want to know how far away they are?': 'ألا تريد أن تعرف كم يبعدون عنا؟',
  // Reactions
  'Thank you, I appreciate that.': 'شكرًا لك، أقدّر ذلك.',
  'Okay, that helps.': 'حسنًا، هذا مفيد.',
  'Thank you for checking.': 'شكرًا لأنك تحققت.',
  'Yes, that is clear.': 'نعم، هذا واضح.',
}

/**
 * The prerecorded demonstration replies (script.ts) in Arabic. They carry the same signals as
 * the English, so the demonstration and the presenter's sample reply work in Arabic mode.
 */
export const DEMONSTRATION_AR: Readonly<Record<string, string>> = {
  // Changed booking
  'I am sorry, that is really disappointing when you planned your day around it. May I ask how much time you have today and how many people are in your group?':
    'أعتذر، هذا مخيّب للآمال فعلًا بعد أن خططتم يومكم على أساسه. هل لي أن أسأل كم من الوقت لديكم اليوم، وكم عدد أفراد مجموعتكم؟',
  'Thank you. Let me check what is available this afternoon for four people. I can see two options: a guided heritage walk at 3pm, or the same experience tomorrow morning.':
    'شكرًا لك. دعني أتحقق مما هو متاح بعد الظهر لأربعة أشخاص. أرى خيارين: جولة تراثية بصحبة مرشد في الساعة 3 مساءً، أو التجربة نفسها صباح الغد.',
  'If you want to keep today free, the heritage walk is a good fit. I will verify the seats with my colleague before I confirm anything.':
    'إذا أردتم إبقاء يومكم متاحًا، فالجولة التراثية مناسبة. سأتحقق من المقاعد مع زميلي قبل أن أؤكد أي شيء.',
  'If it falls through, I will escalate to the duty manager and offer the tomorrow morning slot instead. I will not promise anything I cannot confirm.':
    'إذا لم يتحقق ذلك، فسأصعّد الأمر إلى مدير المناوبة وأعرض عليكم موعد صباح الغد بدلًا منه. لن أعدكم بشيء لا أستطيع تأكيده.',
  'To confirm: I will check the 3pm walk now and message you within 15 minutes with the booking details. Does that work for you?':
    'للتأكيد: سأتحقق من جولة الساعة 3 الآن، وسأرسل لك تفاصيل الحجز خلال 15 دقيقة. هل يناسبك ذلك؟',
  // Unclear directions
  'I understand, that is worrying. Could you tell me what you can see around you right now?':
    'أتفهم ذلك، هذا أمر مقلق. هل يمكنك أن تخبرني بما تراه حولك الآن؟',
  'Thank you. First, walk past the coffee shop with the fountain behind you. Then turn left at the bookshop. The meeting point is the blue sign straight ahead.':
    'شكرًا لك. أولًا، امشِ بجانب المقهى والنافورة خلفك. ثم انعطف يسارًا عند متجر الكتب. نقطة اللقاء هي اللافتة الزرقاء أمامك مباشرة.',
  'Of course. First the coffee shop, then left at the bookshop, then straight ahead to the blue sign. Could you repeat that back to me?':
    'بالتأكيد. أولًا المقهى، ثم يسارًا عند متجر الكتب، ثم إلى الأمام مباشرة حتى اللافتة الزرقاء. هل يمكنك أن تعيد ذلك عليّ؟',
  'That is right. I have also checked with the guide, and they will wait at the sign. If you would rather not walk, another option is the shuttle stop on your left.':
    'هذا صحيح. وقد تحققت أيضًا مع المرشد، وسينتظرك عند اللافتة. وإذا كنت تفضّل ألا تمشي، فهناك خيار آخر هو موقف الحافلة المكوكية على يسارك.',
  'You are welcome. I will message the guide now to let them know you are on your way. Does that make sense?':
    'على الرحب والسعة. سأرسل رسالة إلى المرشد الآن لأبلغه أنك في طريقك. هل هذا واضح؟',
  // Accessibility preference
  'Thank you for telling us, we want everyone to enjoy it. May I ask what kind of access she needs, so I can check properly?':
    'شكرًا لإخبارنا، نريد أن يستمتع الجميع بالتجربة. هل لي أن أسأل ما نوع تسهيلات الوصول التي تحتاج إليها، حتى أتحقق بشكل صحيح؟',
  'Thank you. I will verify the route with the operations team before I confirm, because I do not want to guess.':
    'شكرًا لك. سأتحقق من المسار مع فريق العمليات قبل أن أؤكد، لأنني لا أريد أن أخمّن.',
  'I am not certain the full route is step-free, so let me check. If it is not suitable, an alternative is the accessible gallery tour, or a later session on the level route.':
    'لست متأكدًا من أن المسار كله خالٍ من الدرج، لذا دعني أتحقق. وإذا لم يكن مناسبًا، فهناك بديل هو جولة المعرض الميسّرة، أو جلسة لاحقة على المسار المستوي.',
  'Yes. I will check with the team and come back to you within 20 minutes with a clear answer. Is this the best way to reach you through the booking?':
    'نعم. سأتحقق مع الفريق وأعود إليكم خلال 20 دقيقة بإجابة واضحة. هل بيانات التواصل في الحجز هي أفضل طريقة للوصول إليكم؟',
  'Thank you for your patience. I will follow up as promised.':
    'شكرًا لصبركم. سأتابع معكم كما وعدت.',
  // Group running late
  'I understand, that is stressful. How far away is the rest of the group, and how many people are still on the way?':
    'أتفهم ذلك، إنه موقف مرهق. كم تبعد بقية المجموعة، وكم عدد الأشخاص الذين ما زالوا في الطريق؟',
  'Thank you. Under the stated demo policy, changes within 24 hours need an admin review, so I cannot hold the session myself.':
    'شكرًا لك. وفق السياسة التجريبية المعلنة، تحتاج التغييرات خلال 24 ساعة إلى مراجعة من المسؤول، لذا لا أستطيع الاحتفاظ بالجلسة بقرار مني.',
  'I am not able to make an exception, but I can escalate it to the duty manager right now and ask whether the late arrivals can join.':
    'لا أستطيع منح استثناء، لكن يمكنني تصعيد الأمر إلى مدير المناوبة الآن وسؤاله إن كان بإمكان المتأخرين الانضمام.',
  'The duty manager decides. I will message you within 10 minutes with their answer. In the meantime, the people who are here can start.':
    'مدير المناوبة هو من يقرر. سأرسل لك رسالة خلال 10 دقائق بإجابته. وفي الأثناء، يمكن للحاضرين أن يبدؤوا.',
  'You are welcome. I will keep you updated as soon as I hear back.':
    'على الرحب والسعة. سأبقيك على اطلاع فور أن يصلني الرد.',
}

/** Same short-opener rule as `withReaction` in conversation.ts, with Arabic punctuation. */
const OPENER = /^([^.!?؟]{1,12}[.!?؟])\s+(.+)$/

/**
 * A reaction before a scripted line ("Thank you, I appreciate that. We only have…") is one
 * stored visitor turn. Every reaction-plus-line the engine can produce gets its Arabic here,
 * dropping the line's Arabic opener whenever the English dropped its echo.
 */
function reactionLines(): Record<string, string> {
  const out: Record<string, string> = {}
  const lines = ROLEPLAY_SCENARIOS.flatMap((scenario) => scenario.visitorFollowUps)
  for (const reaction of Object.values(REACTIONS)) {
    const arReaction = VISITOR_AR[reaction]
    if (!arReaction) continue
    for (const line of lines) {
      const arLine = AR_PRACTICE[line]
      if (!arLine) continue
      const full = `${reaction} ${line}`
      out[full] = `${arReaction} ${arLine}`
      const opener = /^([^.!?]{1,12}[.!?])\s+(.+)$/.exec(line)
      const firstWord = (text: string) => text.split(/[\s,.!?]+/)[0]?.toLowerCase()
      if (opener?.[2] && firstWord(opener[1] ?? '') === firstWord(reaction)) {
        const arRest = OPENER.exec(arLine)?.[2] ?? arLine
        out[`${reaction} ${opener[2]}`] = `${arReaction} ${arRest}`
      }
    }
  }
  return out
}

/** Every English role-play string the engine produces, with its Arabic. */
export const ROLEPLAY_AR: Readonly<Record<string, string>> = {
  ...FEEDBACK_AR,
  ...VISITOR_AR,
  ...DEMONSTRATION_AR,
  ...reactionLines(),
}

/** Engine copy in the language: Arabic when `lang` is 'ar' and a variant exists. */
export function roleplayCopy(text: string, lang: string | undefined): string {
  return lang === 'ar' ? (ROLEPLAY_AR[text] ?? text) : text
}
