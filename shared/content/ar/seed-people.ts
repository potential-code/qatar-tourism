import type { ArabicRule } from './types'

/**
 * L5 seed people and places: person names (in Arabic script, Aliya 7 Dec), trainers, job titles,
 * organisations, cities, countries and languages. Emails, codes and IDs stay Latin.
 *
 * The 1,200 learners are generated from FIRST_NAMES x LAST_NAMES in
 * client/src/mocks/seed/learners.ts, so names are translated part by part (`NAME_PARTS` and
 * `arabicPersonName`) rather than listed one by one. "Al X" family names are one part and join the
 * article: Al Nouri is النوري. Al Thani keeps the family form آل ثاني.
 */

/** Given names: the generator's FIRST_NAMES plus the personas and trainers. */
export const FIRST_NAMES_AR: Readonly<Record<string, string>> = {
  Fatima: 'فاطمة',
  Yousef: 'يوسف',
  Mariam: 'مريم',
  Hamad: 'حمد',
  Noor: 'نور',
  Abdullah: 'عبدالله',
  Aisha: 'عائشة',
  Ibrahim: 'إبراهيم',
  Reem: 'ريم',
  Tariq: 'طارق',
  Hind: 'هند',
  Salem: 'سالم',
  Dana: 'دانة',
  Jassim: 'جاسم',
  Lina: 'لينا',
  Rashid: 'راشد',
  Mona: 'منى',
  Faisal: 'فيصل',
  Huda: 'هدى',
  Nasser: 'ناصر',
  Priya: 'بريا',
  Arjun: 'أرجون',
  Anika: 'أنيكا',
  Rohan: 'روهان',
  Divya: 'ديفيا',
  Vikram: 'فيكرام',
  Sunita: 'سونيتا',
  Imran: 'عمران',
  Zainab: 'زينب',
  Bilal: 'بلال',
  Maria: 'ماريا',
  Jose: 'خوسيه',
  Angela: 'أنجيلا',
  Miguel: 'ميغيل',
  Grace: 'غريس',
  Paolo: 'باولو',
  Rosa: 'روزا',
  Daniel: 'دانيال',
  Elena: 'إيلينا',
  Marco: 'ماركو',
  Sofia: 'صوفيا',
  Lucas: 'لوكاس',
  Emma: 'إيما',
  James: 'جيمس',
  Olivia: 'أوليفيا',
  Thomas: 'توماس',
  Claire: 'كلير',
  Henry: 'هنري',
  Nadia: 'نادية',
  Karim: 'كريم',
  Amira: 'أميرة',
  Sami: 'سامي',
  Rania: 'رانيا',
  Walid: 'وليد',
  Yasmin: 'ياسمين',
  Khaled: 'خالد',
  Layla: 'ليلى',
  Hassan: 'حسن',
  Samira: 'سميرة',
  Adel: 'عادل',
  Ayesha: 'عائشة',
  Farhan: 'فرحان',
  Meera: 'ميرا',
  Sanjay: 'سانجاي',
  Joy: 'جوي',
  Ramon: 'رامون',
  Chloe: 'كلوي',
  Nikhil: 'نيخيل',
  Tamara: 'تمارا',
  Ali: 'علي',
  // Personas and trainers
  Maha: 'مها',
  Omar: 'عمر',
  Leila: 'ليلى',
  Sara: 'سارة',
  Amal: 'أمل',
  Khalid: 'خالد',
  Rafael: 'رافاييل',
  Noura: 'نورة',
  Youssef: 'يوسف',
}

/** Family names: the generator's LAST_NAMES plus the personas and trainers. */
export const LAST_NAMES_AR: Readonly<Record<string, string>> = {
  'Al Marri': 'المري',
  'Al Thani': 'آل ثاني',
  'Al Kuwari': 'الكواري',
  'Al Naimi': 'النعيمي',
  'Al Sulaiti': 'السليطي',
  'Al Mohannadi': 'المهندي',
  'Al Hajri': 'الهاجري',
  'Al Dosari': 'الدوسري',
  'Al Ansari': 'الأنصاري',
  'Al Kaabi': 'الكعبي',
  Haddad: 'حداد',
  Khoury: 'خوري',
  Nasser: 'ناصر',
  Saleh: 'صالح',
  Farah: 'فرح',
  Mahmoud: 'محمود',
  Hussein: 'حسين',
  Aziz: 'عزيز',
  Darwish: 'درويش',
  Jaber: 'جابر',
  Sharma: 'شارما',
  Patel: 'باتيل',
  Nair: 'ناير',
  Reddy: 'ريدي',
  Khan: 'خان',
  Siddiqui: 'صديقي',
  Ahmed: 'أحمد',
  Chowdhury: 'تشودري',
  Menon: 'مينون',
  Iyer: 'أيير',
  Santos: 'سانتوس',
  Fernandes: 'فرنانديز',
  Garcia: 'غارسيا',
  Reyes: 'رييس',
  Cruz: 'كروز',
  Lopez: 'لوبيز',
  Silva: 'سيلفا',
  Pereira: 'بيريرا',
  Rossi: 'روسي',
  Novak: 'نوفاك',
  Bennett: 'بينيت',
  Walker: 'ووكر',
  Hughes: 'هيوز',
  Moreau: 'مورو',
  Dubois: 'دوبوا',
  Okafor: 'أوكافور',
  Mensah: 'منساه',
  Abebe: 'أبيبي',
  Hamdan: 'حمدان',
  Zahran: 'زهران',
  Sabbagh: 'صباغ',
  Tahir: 'طاهر',
  Yilmaz: 'يلماز',
  Demir: 'دمير',
  'Costa Lima': 'كوستا ليما',
  Almeida: 'ألميدا',
  Dias: 'دياس',
  Basu: 'باسو',
  Kapoor: 'كابور',
  Gill: 'غيل',
  Ortiz: 'أورتيز',
  Mendoza: 'ميندوزا',
  Bautista: 'باوتيستا',
  Tan: 'تان',
  Lim: 'ليم',
  Rahimi: 'رحيمي',
  Karimi: 'كريمي',
  Barakat: 'بركات',
  Issa: 'عيسى',
  Khalil: 'خليل',
  // Personas and trainers
  'Al Nouri': 'النوري',
  'Al Safi': 'الصافي',
  Rahman: 'رحمن',
  Costa: 'كوستا',
  Mansour: 'منصور',
  'Al Nuaimi': 'النعيمي',
  Sousa: 'سوزا',
  'Al Saleh': 'الصالح',
  Karim: 'كريم',
  Martins: 'مارتينز',
  Farouk: 'فاروق',
}

/** Every name part; a part that is both a given and a family name has one Arabic spelling. */
export const NAME_PARTS: Readonly<Record<string, string>> = { ...FIRST_NAMES_AR, ...LAST_NAMES_AR }

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const alternation = (keys: readonly string[]) =>
  [...keys]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join('|')
const FIRST_ALT = alternation(Object.keys(FIRST_NAMES_AR))
const PART_ALT = alternation(Object.keys(NAME_PARTS))

/** "First Last", "First Middle Last" or "First Al Family", built only from known name parts. */
export const PERSON_NAME = new RegExp(`^(?:${FIRST_ALT})(?: (?:${PART_ALT}))+$`)
const SINGLE_FIRST_NAME = new RegExp(`^(?:${FIRST_ALT})$`)
const PART = new RegExp(`(${PART_ALT})(?= |$)`, 'y')

/** A seeded person name in Arabic script, or null when a part is unknown. */
export function arabicPersonName(name: string): string | null {
  if (!PERSON_NAME.test(name) && !SINGLE_FIRST_NAME.test(name)) return null
  const out: string[] = []
  let at = 0
  while (at < name.length) {
    PART.lastIndex = at
    const m = PART.exec(name)
    if (!m) return null
    out.push(NAME_PARTS[m[1] as string] as string)
    at = PART.lastIndex + 1
  }
  return out.join(' ')
}

export const PEOPLE_RULES: readonly ArabicRule[] = [
  [PERSON_NAME, (m) => arabicPersonName(m[0]) ?? m[0]],
  [SINGLE_FIRST_NAME, (m) => arabicPersonName(m[0]) ?? m[0]],
]

/** Staff labels that are not generated names. */
const STAFF: Record<string, string> = {
  'Academy Admin': 'مسؤول الأكاديمية',
  'Certification check': 'فحص الاعتماد',
}

/** Trainer headlines (agree with each trainer's gender), bios, expertise and partner names. */
const TRAINERS: Record<string, string> = {
  'Visitor service coach': 'مدرّبة خدمة الزوار',
  'Tour guiding facilitator': 'ميسّر الإرشاد السياحي',
  'Service recovery trainer': 'مدرّبة تدارك الخدمة',
  'Hospitality trainer': 'مدرّب الضيافة',
  'Inclusive communication coach': 'مدرّبة التواصل الشامل',
  'Front office learning facilitator': 'ميسّرة التعلّم للمكتب الأمامي',
  'Group experience trainer': 'مدرّب تجارب المجموعات',
  'Destination storytelling coach': 'مدرّبة سرد قصص الوجهات',
  'Transport service facilitator': 'ميسّر خدمات النقل',
  'Assessment and feedback coach': 'مدرّبة التقييم والملاحظات',

  'Amal coaches front-line teams on warm, confident visitor welcomes. She has designed greeting practice labs for fictional hotel and attraction teams.':
    'تدرّب أمل فرق الخطوط الأمامية على استقبال الزوار بدفء وثقة. وقد صمّمت مختبرات عملية للتدرّب على الترحيب لفرق فنادق ومعالم سياحية خيالية.',
  'Khalid facilitates guiding practice for fictional tour operators, with a focus on clear spoken communication on the move.':
    'يُيسّر خالد التدريب العملي على الإرشاد لشركات جولات سياحية خيالية، مع التركيز على التواصل الشفهي الواضح أثناء التنقّل.',
  'Leila trains teams to turn a difficult service moment into a calm, constructive conversation. Her scenarios are fictional and drawn from common visitor-service situations.':
    'تدرّب ليلى الفرق على تحويل موقف الخدمة الصعب إلى حوار هادئ وبنّاء. سيناريوهاتها خيالية ومستمدة من مواقف شائعة في خدمة الزوار.',
  'Rafael has a background in fictional boutique hotels and now trains guest-facing teams in practical, friendly service routines.':
    'يتمتع رافاييل بخبرة في فنادق بوتيكية خيالية، ويدرّب اليوم الفرق التي تتعامل مع الضيوف على ممارسات خدمة عملية وودودة.',
  'Noura coaches inclusive, respectful visitor conversations, including how to ask about access needs without assumptions.':
    'تدرّب نورة على محادثات شاملة ومحترمة مع الزوار، بما في ذلك كيفية السؤال عن احتياجات الوصول دون افتراضات مسبقة.',
  'Priya facilitates short, practical clinics for front office teams. Her sessions are optional drop-ins for Program B learners.':
    'تُيسّر بريا ورشًا تطبيقية قصيرة لفرق المكتب الأمامي. جلساتها اختيارية ومفتوحة لمتعلّمي البرنامج B.',
  'Youssef trains teams who look after groups, from arrival through the last goodbye, with a focus on managing expectations kindly and clearly.':
    'يدرّب يوسف الفرق التي ترعى المجموعات من لحظة الوصول حتى الوداع الأخير، مع التركيز على إدارة التوقعات بلطف ووضوح.',
  'Sofia coaches short, vivid destination stories. Her sessions support the illustrative Program C sample.':
    'تدرّب صوفيا على سرد قصص قصيرة وحيّة عن الوجهات. تدعم جلساتها النموذج التوضيحي للبرنامج C.',
  'Hassan works with fictional transport teams on giving clear directions and keeping visitors oriented. His sessions are optional for Program B learners.':
    'يعمل حسن مع فرق نقل خيالية على إعطاء توجيهات واضحة ومساعدة الزوار على معرفة طريقهم. جلساته اختيارية لمتعلّمي البرنامج B.',
  'Aisha coaches learners on writing a professional response plan and marks practical assignments with specific, usable feedback.':
    'تدرّب عائشة المتعلّمين على كتابة خطة استجابة احترافية، وتقيّم المهام العملية بملاحظات محددة وقابلة للتطبيق.',

  'Visitor welcome': 'الترحيب بالزوار',
  'Service coaching': 'التدريب على الخدمة',
  'Greeting practice': 'التدرّب على الترحيب',
  'Tour guiding': 'الإرشاد السياحي',
  'Spoken communication': 'التواصل الشفهي',
  'Group management': 'إدارة المجموعات',
  'Service recovery': 'تدارك الخدمة',
  'Complaint handling': 'التعامل مع الشكاوى',
  Escalation: 'التصعيد',
  'Hospitality service': 'خدمة الضيافة',
  'Guest relations': 'علاقات الضيوف',
  'Front office practice': 'ممارسات المكتب الأمامي',
  'Inclusive communication': 'التواصل الشامل',
  'Accessibility awareness': 'الوعي بإمكانية الوصول',
  'Plain language': 'اللغة المبسّطة',
  'Front office': 'المكتب الأمامي',
  'Visitor response writing': 'كتابة الردود على الزوار',
  'Feedback clinics': 'ورش الملاحظات',
  'Group experiences': 'تجارب المجموعات',
  'Expectation setting': 'تحديد التوقعات',
  'Time management': 'إدارة الوقت',
  'Destination storytelling': 'سرد قصص الوجهات',
  'Story planning': 'تخطيط القصة',
  Presentation: 'العرض والتقديم',
  'Transport service': 'خدمة النقل',
  'Clear directions': 'التوجيهات الواضحة',
  Wayfinding: 'إرشاد الطريق',
  Assessment: 'التقييم',
  'Written feedback': 'الملاحظات المكتوبة',
  'Response planning': 'تخطيط الاستجابة',

  'Demo Training Partners (fictional)': 'شركاء التدريب التجريبيون (جهة خيالية)',
  'Demo Academy Faculty': 'هيئة تدريس الأكاديمية التجريبية',
}

/** Job titles: the generator's role nouns and every function x seniority form, plus personas. */
const JOB_TITLES: Record<string, string> = {
  // Role nouns
  'Guest Services Agent': 'موظف خدمات الضيوف',
  'Guest Relations Officer': 'مسؤول علاقات الضيوف',
  Concierge: 'كونسيرج',
  'Guest Experience Associate': 'مساعد تجربة الضيوف',
  'Front Office Agent': 'موظف المكتب الأمامي',
  Receptionist: 'موظف استقبال',
  'Reservations Agent': 'موظف الحجوزات',
  'Night Auditor': 'مدقق الحسابات الليلي',
  'Tour Guide': 'مرشد سياحي',
  'Desert Safari Guide': 'مرشد رحلات السفاري الصحراوية',
  'Cultural Guide': 'مرشد ثقافي',
  'Heritage Interpreter': 'مرشد تفسير التراث',
  Driver: 'سائق',
  'Customer Service Agent': 'موظف خدمة العملاء',
  'Dispatch Coordinator': 'منسق تسيير المركبات',
  'Station Host': 'مضيف المحطة',
  'Sales Executive': 'مسؤول مبيعات',
  'Travel Consultant': 'مستشار سفر',
  'Booking Specialist': 'أخصائي حجوزات',
  'Account Coordinator': 'منسق حسابات العملاء',
  'Operations Coordinator': 'منسق العمليات',
  'Guest Operations Associate': 'مساعد عمليات الضيوف',
  'Logistics Coordinator': 'منسق الخدمات اللوجستية',
  'Duty Officer': 'المسؤول المناوب',
  'Learning Coordinator': 'منسق التعلّم',
  'Service Trainer': 'مدرّب الخدمة',
  'Onboarding Specialist': 'أخصائي تهيئة الموظفين الجدد',
  'Training Assistant': 'مساعد تدريب',
  'Operations Executive': 'مسؤول عمليات',
  'Business Analyst': 'محلل أعمال',
  'Project Coordinator': 'منسق مشاريع',
  'Quality Officer': 'مسؤول الجودة',
  'Visitor Support Officer': 'مسؤول دعم الزوار',
  'Events Assistant': 'مساعد فعاليات',
  'Community Liaison': 'مسؤول التواصل المجتمعي',
  'Information Desk Agent': 'موظف مكتب الاستعلامات',
  // Personas
  'Visitor Experience Supervisor': 'مشرف تجربة الزوار',
  // Trainee
  'Guest Services Trainee': 'متدرّب في خدمات الضيوف',
  'Front Office Trainee': 'متدرّب في المكتب الأمامي',
  'Guiding Trainee': 'متدرّب في الإرشاد السياحي',
  'Transport Trainee': 'متدرّب في النقل',
  'Sales Trainee': 'متدرّب في المبيعات',
  'Operations Trainee': 'متدرّب في العمليات',
  'Training Trainee': 'متدرّب في التدريب',
  'Management Trainee': 'متدرّب في الإدارة',
  'Visitor Support Trainee': 'متدرّب في دعم الزوار',
  // Supervisor
  'Guest Services Supervisor': 'مشرف خدمات الضيوف',
  'Front Office Supervisor': 'مشرف المكتب الأمامي',
  'Guiding Supervisor': 'مشرف الإرشاد السياحي',
  'Transport Supervisor': 'مشرف النقل',
  'Sales Supervisor': 'مشرف المبيعات',
  'Operations Supervisor': 'مشرف العمليات',
  'Training Supervisor': 'مشرف التدريب',
  'Management Supervisor': 'مشرف إداري',
  'Visitor Support Supervisor': 'مشرف دعم الزوار',
  // Manager
  'Guest Services Manager': 'مدير خدمات الضيوف',
  'Front Office Manager': 'مدير المكتب الأمامي',
  'Guiding Manager': 'مدير الإرشاد السياحي',
  'Transport Manager': 'مدير النقل',
  'Sales Manager': 'مدير المبيعات',
  'Operations Manager': 'مدير العمليات',
  'Training Manager': 'مدير التدريب',
  'Management Manager': 'مدير إداري',
  'Visitor Support Manager': 'مدير دعم الزوار',
  // Director of
  'Director of Guest Services': 'مدير إدارة خدمات الضيوف',
  'Director of Front Office': 'مدير إدارة المكتب الأمامي',
  'Director of Guiding': 'مدير إدارة الإرشاد السياحي',
  'Director of Transport': 'مدير إدارة النقل',
  'Director of Sales': 'مدير إدارة المبيعات',
  'Director of Operations': 'مدير إدارة العمليات',
  'Director of Training': 'مدير إدارة التدريب',
  'Director of Management': 'مدير الشؤون الإدارية',
  'Director of Visitor Support': 'مدير إدارة دعم الزوار',
}

/** Seeded and registration organisations; "Demo" is kept as تجريبي/تجريبية. */
const ORGANISATIONS: Record<string, string> = {
  'Demo Pearl Hospitality': 'ضيافة اللؤلؤ التجريبية',
  'Demo Gulf Palm Hotels': 'فنادق نخلة الخليج التجريبية',
  'Demo Lusail Grand Suites': 'أجنحة لوسيل الكبرى التجريبية',
  'Demo Corniche Residences': 'مساكن الكورنيش التجريبية',
  'Demo Souq Boutique Hotels': 'فنادق السوق البوتيكية التجريبية',
  'Demo Desert Rose Resorts': 'منتجعات وردة الصحراء التجريبية',
  'Demo Marina Bay Hospitality': 'ضيافة خليج المارينا التجريبية',
  'Demo Al Wakrah Stay': 'إقامة الوكرة التجريبية',
  'Demo Horizon Tours': 'جولات الأفق التجريبية',
  'Demo Dune and Dhow Expeditions': 'رحلات الكثبان والمحامل التجريبية',
  'Demo Heritage Trails': 'مسارات التراث التجريبية',
  'Demo Falcon Adventures': 'مغامرات الصقر التجريبية',
  'Demo Oasis Journeys': 'رحلات الواحة التجريبية',
  'Demo City Mobility': 'تنقّل المدينة التجريبي',
  'Demo Gulf Coaches': 'حافلات الخليج التجريبية',
  'Demo Metro Link Shuttles': 'حافلات وصلة المترو التجريبية',
  'Demo Harbour Ferries': 'عبّارات الميناء التجريبية',
  'Demo Coastal Travel': 'سفريات الساحل التجريبية',
  'Demo Silk Route Travel Agency': 'وكالة طريق الحرير للسفر التجريبية',
  'Demo Meridian Destination Services': 'خدمات ميريديان للوجهات التجريبية',
  'Demo Heritage Venue': 'موقع التراث التجريبي',
  'Demo Pearl Aquarium': 'أكواريوم اللؤلؤ التجريبي',
  'Demo Skyline Observatory': 'مرصد سكايلاين التجريبي',
  'Demo Visitor Services Authority': 'هيئة خدمات الزوار التجريبية',
  'Demo Municipal Tourism Office': 'مكتب السياحة البلدي التجريبي',
  'Demo Hospitality Institute': 'معهد الضيافة التجريبي',
  'Demo Tourism College': 'كلية السياحة التجريبية',
  'Demo Community Events': 'فعاليات المجتمع التجريبية',
  'Demo Cultural Foundation': 'المؤسسة الثقافية التجريبية',
  // External certificate issuers
  'Demo Safety Council': 'مجلس السلامة التجريبي',
  'Demo Heritage Academy': 'أكاديمية التراث التجريبية',
  'Demo Skills Provider': 'مزوّد المهارات التجريبي',
}

/** Cities, areas, countries and languages. */
const PLACES: Record<string, string> = {
  Doha: 'الدوحة',
  Lusail: 'لوسيل',
  Sealine: 'سيلين',
  'The Pearl': 'اللؤلؤة',
  'Al Wakrah': 'الوكرة',
  'Al Zubarah': 'الزبارة',
  'Al Khor': 'الخور',
  'West Bay': 'الخليج الغربي',
  'Al Rayyan': 'الريان',
  'Education City': 'المدينة التعليمية',
  Manila: 'مانيلا',
  Kochi: 'كوتشي',
  Amman: 'عمّان',
  Manchester: 'مانشستر',
  Beirut: 'بيروت',
  Cairo: 'القاهرة',
  Lahore: 'لاهور',
  Porto: 'بورتو',
  Qatar: 'قطر',
  Philippines: 'الفلبين',
  India: 'الهند',
  Jordan: 'الأردن',
  'United Kingdom': 'المملكة المتحدة',
  Lebanon: 'لبنان',
  Egypt: 'مصر',
  Pakistan: 'باكستان',
  Portugal: 'البرتغال',
  English: 'الإنجليزية',
  Arabic: 'العربية',
  French: 'الفرنسية',
  Urdu: 'الأردية',
  Hindi: 'الهندية',
  Tagalog: 'التاغالوغية',
  Portuguese: 'البرتغالية',
}

/** Profile accessibility notes. */
const PROFILE_NOTES: Record<string, string> = {
  'Uses a screen reader.': 'يستخدم قارئ الشاشة.',
  'Prefers high-contrast display.': 'يفضّل العرض عالي التباين.',
  'Needs extra time on timed activities.': 'يحتاج إلى وقت إضافي في الأنشطة المحددة بوقت.',
  'Prefers transcripts for all video.': 'يفضّل النصوص المكتوبة لجميع مقاطع الفيديو.',
}

/** Whole persona and trainer names, so an exact lookup never depends on the name rule. */
const NAMED_PEOPLE: Record<string, string> = Object.fromEntries(
  [
    'Maha Al Nouri',
    'Omar Al Safi',
    'Leila Rahman',
    'Daniel Costa',
    'Sara Mansour',
    'Mariam Al Nuaimi',
    'Noor Haddad',
    'Amal Al Nouri',
    'Khalid Mansour',
    'Leila Haddad',
    'Rafael Sousa',
    'Noura Al Saleh',
    'Priya Menon',
    'Youssef Karim',
    'Sofia Martins',
    'Hassan Farouk',
    'Aisha Rahman',
  ].map((name) => [name, arabicPersonName(name) as string]),
)

export const PEOPLE_COPY: Readonly<Record<string, string>> = {
  ...NAMED_PEOPLE,
  ...STAFF,
  ...TRAINERS,
  ...JOB_TITLES,
  ...ORGANISATIONS,
  ...PLACES,
  ...PROFILE_NOTES,
}
