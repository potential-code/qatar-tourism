import type { ArabicRule } from './types'

/**
 * Arabic seed and service copy owned by L6 learner and public: learner, public, SCORM/xAPI player
 * and role-play service copy.
 *
 * Keyed by the exact English text, which is never changed. Shown at render time through
 * `tr()` / `localised()` (client/src/i18n/localised.ts); Arabic is never stored in IndexedDB.
 * One English key must map to one Arabic value across every dictionary (unit test
 * client/src/i18n/__tests__/arabic-dictionaries.test.ts). Glossary: docs/ARABIC-GLOSSARY.md.
 */
export const COPY: Readonly<Record<string, string>> = {
  // Stage and level names (services/progress/rules.ts, session levels).
  'Level 1': 'المستوى الأول',
  // Assignment upload checks (shared/schemas/assignment-marking.ts uploadProblem).
  'Upload a PDF or DOCX document, or an MP4 video.': 'ارفع مستند PDF أو DOCX، أو فيديو MP4.',
  'This file is empty. Choose another file.': 'هذا الملف فارغ. اختر ملفًا آخر.',
  // Learning item kinds (features/learning/utils/itemLink.ts KIND_LABEL).
  Quiz: 'اختبار قصير',
  'Trainer-led session': 'جلسة مع المدرّب',
  Step: 'خطوة',
  // Generic service messages and fallbacks the learner screens show.
  'Academy trainer': 'مدرّب الأكاديمية',
  'Invalid request': 'طلب غير صالح',
  // Photo descriptions (features/learning/utils/imagery.ts).
  'A family arriving at the National Museum of Qatar': 'عائلة تصل إلى متحف قطر الوطني',
  'A bright hotel lobby in West Bay, Doha': 'ردهة فندق مشرقة في الخليج الغربي، الدوحة',
  'The Pearl-Qatar from above': 'جزيرة اللؤلؤة-قطر من الأعلى',
  'Qatar National Library reading hall': 'قاعة القراءة في مكتبة قطر الوطنية',
  'Katara Towers above the Lusail waterfront': 'أبراج كتارا فوق واجهة لوسيل البحرية',
  'The Doha skyline at sunset': 'أفق الدوحة عند الغروب',
  'West Bay skyline at night': 'أفق الخليج الغربي ليلًا',
  'Sunset over The Pearl-Qatar marina': 'الغروب فوق مرسى اللؤلؤة-قطر',
}

/** Template sentences built from seed text. Checked after the exact-text dictionaries. */
export const RULES: readonly ArabicRule[] = [
  [
    /^Parallel post-assessment with competency comparison\. At least (\d+) percent\.$/,
    (m) => `تقييم بعدي موازٍ مع مقارنة الكفايات. ${m[1]} بالمئة على الأقل.`,
  ],
  [
    /^This video is ([\d.]+) MB\. MP4 videos can be up to (\d+) MB\.$/,
    (m) => `حجم هذا الفيديو ${m[1]} ميغابايت. يمكن أن يصل حجم فيديو MP4 إلى ${m[2]} ميغابايت.`,
  ],
  [
    /^This document is ([\d.]+) MB\. PDF and DOCX files can be up to (\d+) MB\.$/,
    (m) =>
      `حجم هذا المستند ${m[1]} ميغابايت. يمكن أن يصل حجم ملفات PDF وDOCX إلى ${m[2]} ميغابايت.`,
  ],
  [/^Practical assignment, version (\d+)$/, (m) => `المهمة العملية، النسخة ${m[1]}`],
  [/^Short response, version (\d+)$/, (m) => `الإجابة القصيرة، النسخة ${m[1]}`],
  [/^Program ([A-C]): (.+)$/, (m, t) => `البرنامج ${m[1]}: ${t(m[2] ?? '')}`],
]
