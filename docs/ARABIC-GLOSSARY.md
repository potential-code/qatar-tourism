# Arabic glossary and lane rules

Every screen, dialog, chart, report, AI answer and notification shows in Arabic, right to left, when
Arabic is chosen. This file sets the words to use and how the work is split. Read it before you
translate anything.

The terms below come from the Arabic copy already in `client/src/i18n/locales/ar/*.json` and
`shared/content/*-ar.ts` (checked 7 Dec 2026). When a term is already used one way, keep using it.

## Terms

| English                               | Arabic                        | Notes                                                                                                                       |
| ------------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Qatar Tourism                         | قطر للسياحة                   | Brand name. Never "هيئة قطر للسياحة" in UI copy.                                                                            |
| Qatar Tourism Academy                 | أكاديمية قطر للسياحة          | "the Academy" is الأكاديمية.                                                                                                 |
| programme / Program A                 | البرنامج / البرنامج A         | Plural البرامج; "My programmes" is برامجي. The letter stays Latin.                                                          |
| course                                | الدورة                        | Plural الدورات; "refresher course" is الدورة التنشيطية.                                                                     |
| unit                                  | الوحدة                        | Plural الوحدات. "module" in seed text is also الوحدة.                                                                       |
| learning path                         | مسار التعلّم                   | "path" on its own is المسار. "certification track" is مسار الاعتماد.                                                         |
| level 1 / level 2                     | المستوى الأول / المستوى الثاني | "stage" is المرحلة.                                                                                                         |
| assessment                            | التقييم                       | Plural التقييمات.                                                                                                           |
| pre-assessment                        | التقييم القبلي                |                                                                                                                             |
| baseline                              | التقييم الأساسي                | Adjective form: أساسي.                                                                                                      |
| post-assessment                       | التقييم البعدي                | Program B's closing assessment. "Post" alone is البعدي. Never النهائي (settled 7 Dec review).                               |
| final assessment                      | التقييم النهائي               | Program A's closing assessment. Follow the English: "final" is النهائي, "post" is البعدي.                                   |
| pass mark                             | درجة النجاح                   |                                                                                                                             |
| score                                 | الدرجة                        | "Session score" is درجة الجلسة.                                                                                             |
| rubric                                | معايير التقييم                |                                                                                                                             |
| competency                            | الكفاية                       | Plural الكفايات. Never الكفاءة for a competency (settled 7 Dec review).                                                     |
| skill gap                             | فجوة المهارات                 |                                                                                                                             |
| assignment                            | المهمة                        | Plural المهام. Not التكليف.                                                                                                 |
| feedback                              | الملاحظات                      | "Trainer feedback" is ملاحظات المدرّب.                                                                                        |
| learner                               | المتعلّم                       | Plural المتعلّمون (المتعلّمين after a preposition). Always with shadda: متعلّم.                                                |
| trainer                               | المدرّب                        | Plural المدرّبون. Always with shadda: مدرّب.                                                                                  |
| administrator                         | المسؤول                       | "Academy admin" (portal name) is إدارة الأكاديمية.                                                                           |
| visitor                               | الزائر                        | Plural الزوار.                                                                                                              |
| session                               | الجلسة                        | Plural الجلسات; "My sessions" is جلساتي.                                                                                    |
| online session                        | جلسة عبر الإنترنت              | "Live online" is مباشر عبر الإنترنت.                                                                                         |
| venue                                 | المكان                        |                                                                                                                             |
| room / meeting room                   | القاعة / قاعة اجتماع          | "Online room" is القاعة الإلكترونية.                                                                                         |
| booking / reschedule                  | الحجز / إعادة الجدولة         |                                                                                                                             |
| attendance                            | الحضور                        | "Attendance and scores" is الحضور والدرجات. Present حاضر, absent غائب.                                                      |
| enrolment                             | التسجيل                       | "Enrolled in" is مسجّل في.                                                                                                   |
| approval                              | الموافقة                      | Plural الموافقات; "pending approval" is بانتظار الموافقة.                                                                   |
| waitlist                              | قائمة الانتظار                 |                                                                                                                             |
| certificate                           | الشهادة                       | Plural الشهادات.                                                                                                            |
| credential                            | الشهادة                       | Existing copy uses الشهادة ("Credential ID" is رقم الشهادة). Do not use اعتماد for a credential.                            |
| certification / accreditation         | الاعتماد                       | As in مسار الاعتماد.                                                                                                         |
| CPD                                   | CPD                           | Acronym stays Latin in labels and tables. Learner copy that already spells it out as التطوير المهني المستمر stays as it is. |
| learning record                       | السجل التعليمي                | "My Learning Record" is سجلّي التعليمي.                                                                                      |
| AI practice                           | التدريب بالذكاء الاصطناعي      |                                                                                                                             |
| role-play                             | لعب الأدوار                    | Not تمثيل الأدوار.                                                                                                           |
| dashboard                             | لوحة المعلومات                |                                                                                                                             |
| report                                | التقرير                       | Plural التقارير.                                                                                                            |
| overview                              | نظرة عامة                     |                                                                                                                             |
| notification                          | الإشعار                        | Plural الإشعارات.                                                                                                            |
| export / CSV export                   | التصدير / تصدير CSV           |                                                                                                                             |
| sync                                  | المزامنة                      | "CRM sync status" is حالة المزامنة مع CRM.                                                                                  |
| profile                               | الملف الشخصي                  |                                                                                                                             |
| resources                             | الموارد                       |                                                                                                                             |
| audit log                             | سجل التدقيق                   |                                                                                                                             |
| cohort                                | الدفعة                        | Not used yet; use this if it comes up.                                                                                      |
| locked                                | مقفل / مقفلة                  | Agree with the noun's gender.                                                                                               |
| in progress / completed / not started | قيد التقدّم / مكتمل / لم يبدأ  | Shared values are in `common:status`.                                                                                       |
| sign in / sign out                    | تسجيل الدخول / تسجيل الخروج   |                                                                                                                             |

## Rules

- **Acronyms stay Latin:** SCORM, xAPI, CRM, SSO, CPD, API, LRS, CSV, PDF, AI only inside a Latin
  product name. Write "حزمة SCORM 2004", "نشاط xAPI", "حالة المزامنة مع CRM".
- **Digits stay Latin (0-9).** Format numbers and dates with `activeLocale()` / `useLocale()`
  (`ar-QA-u-nu-latn`). Never hard-code `'en-GB'` or `'ar'`.
- **Formal Modern Standard Arabic.** No dialect, no transliterated English when an Arabic word exists.
- **Learner-facing text speaks to the learner** in the second person, masculine generic
  ("أكمل"، "ابدأ"، "حجزك"). Trainer and admin screens use neutral labels and imperatives for buttons
  ("تصدير"، "حفظ").
- **Simulated and demo labels:** "Simulated" is محاكاة as a tag (`common:notices.simulated`) and
  محاكى as an adjective ("الزائر (محاكى)"). "Demo" is تجريبي ("بيانات تجريبية"، "سجل تجريبي").
  Every simulated feature keeps its label in Arabic too (CLAUDE.md).
- **Names in Arabic script.** People and organisation names show in Arabic script in Arabic mode
  (Aliya, 7 Dec). Lane L5 writes them in `shared/content/ar/seed.ts`. Emails, IDs (LRN-, SES-,
  QTA-), codes and URLs stay Latin.
- **Punctuation:** Arabic comma ، and question mark ؟. Placeholders such as `{{count}}` stay as they
  are. The ellipsis is "…".
- **Plurals:** a key with `_one`/`_other` in English needs all six Arabic forms
  (`_zero _one _two _few _many _other`); the unit test checks this.
- **Gender and agreement:** adjectives agree with the noun (جلسة مكتملة، تقييم مكتمل).
- **English never changes.** Do not edit English text, keys or seed data: e2e selectors depend on it.

## How lanes work

- **UI text:** `const { t } = useTranslation('<your namespace>')`. New keys go in both
  `locales/en/<ns>.json` and `locales/ar/<ns>.json` with the same key set. Namespaces: `trainer`,
  `review`, `notifications` (L1); `admin`, `reports`, `analytics` (L2); `mgmt` (L3); `integrations`
  (L4); L6 keeps `public`, `learner`, `record`, `sessions`, `assessments`, `content`, `auth`.
- **`common.json` is frozen after Phase 0.** Use its keys (`actions.*`, `status.*`,
  `pagination.*`, `table.*`, `chart.*`, `empty.*`, `nouns.*`, `notices.*`), but do not add to it.
  Put anything new in your own namespace.
- **Seed data is translated at render time, never stored:** `tr(text, i18n.language)` for one string
  and `localised(row, i18n.language)` for a row. Both are in `client/src/i18n/localised.ts`.
  `localised` translates these fields: title, name, summary, description, audience, formatLabel,
  durationLabel, completionText, stage, note, brief, transcript, bio, jobTitle, room, location,
  venue, issuer, organisationName, body, subject, reason, label, expertise. Arrays of strings are
  translated item by item. It is shallow: call it on nested rows yourself.
- **Your dictionary:** add exact-English to Arabic pairs to `COPY` in your file in
  `shared/content/ar/` (L1 `trainer.ts`, L2 `admin.ts`, L3 `mgmt.ts`, L4 `integrations.ts`,
  L5 `seed.ts`, L6 `learner.ts`). For sentences built from a template ("Continue: <title>"), add a
  rule to `RULES`: `[/^Continue: (.+)$/, (m, translate) => \`تابع: ${translate(m[1] ?? '')}\`]`.
  One English key must have one Arabic value across all dictionaries; the test
  `client/src/i18n/**tests**/arabic-dictionaries.test.ts` fails otherwise.
- **Missing seed strings:** if a seed string you show is not in any dictionary, and it belongs to
  the seed data rather than your service, list it in `docs/i18n-missing/<lane>.md` (English text and
  where it shows). L5 fills them.
- **Services:**
  - Small reasons and enums: return a code plus params and translate in the component.
  - Definition labels (report columns, filters, rule names): keep the English label in the service
    and `tr()` it at render.
  - Generated prose (AI answers, next steps, role-play feedback): add an explicit `lang` parameter,
    and put `lang` in the React Query `queryKey`.
  - CSV exports: headers in the active language, with a UTF-8 BOM (`﻿`) so Excel reads Arabic.
- **Charts:** use the shared charts in `@/components/data/charts`, which mirror in Arabic. A
  feature-level recharts chart calls `useChartDirection()` and spreads its props onto the axes.
- **Layout:** use logical classes (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`) and
  `rtl:` variants. Mirror direction arrows with `rtl:-scale-x-100`.

### Helpers created in Phase 0

| Helper                                                           | Import                                     | What it does                                                                                            |
| ---------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `useDirection()`, `useIsRtl()`                                   | `@/i18n/useDirection`                      | `'ltr'` or `'rtl'` for the active language; re-renders on a switch.                                     |
| `useLocale()`                                                    | `@/lib/format/useLocale`                   | `en-GB` or `ar-QA-u-nu-latn` for `Intl` and `toLocaleString`, reactive.                                 |
| `activeLocale()`                                                 | `@/lib/format/qatar-time`                  | Same locale outside React.                                                                              |
| `tr(text, lang)`, `localised(row, lang)`                         | `@/i18n/localised`                         | Seed text in the language, from every dictionary and rule.                                              |
| `ARABIC_DICTIONARIES`, `TEXT_FIELDS`                             | `@/i18n/localised`                         | The dictionaries `tr` reads, and the fields `localised` translates.                                     |
| `registerArabicCopy(copy)`                                       | `@/i18n/localised`                         | Adds a dictionary at runtime (role-play still uses it).                                                 |
| `codeLabel(code, fallback?)`                                     | `@/lib/format/labels`                      | A status code ("in_progress") as text: `common:status.*` in Arabic, the humanised English otherwise.    |
| `countNoun(n, noun)`, `countWithNoun(n, noun)`                   | `@/lib/format/labels`                      | "records" in English; the right Arabic plural form of `common:nouns.*`.                                 |
| `humanise`, `plural`, `qDate`, `qDateTime`                       | `@/features/academy-mgmt/hub/utils/format` | Hub helpers, now language-aware ("Not recorded" and "Not set" are translated).                          |
| `compactNumber`, `exactNumber`, `percent`, `delta`, `formatDate` | `@/lib/analytics/format`                   | Default to the active locale.                                                                           |
| `useChartDirection()`                                            | `@/components/data/charts`                 | `categoryXAxis`, `valueYAxis`, `barValueXAxis`, `barCategoryYAxis` props and `margin()` for RTL charts. |
| `barTipLabel(format, rtl)`, `lastPointLabel(total, format, rtl)` | `@/components/data/charts`                 | Direct labels that sit on the right side in RTL.                                                        |
| `NAV_KEY_PREFIX`, `labelKey` on nav items                        | `@/app/navigation`                         | Nav labels for every portal (`learner:nav`, `common:trainerNav`, `common:adminNav`).                    |
| `<DirectionProvider>`                                            | `@/components/DirectionProvider`           | Gives Radix menus, selects and tabs the language's direction (mounted in `main.tsx`).                   |

Shared components already translated: the portal sidebar, header and shell, `PageHeader` and
`Breadcrumbs` (plain-string titles go through `tr()`), dialogs and sheets (close buttons; sheets
open from the end edge), `ConfirmDialog`, `RouteError`, `ChartCard`, `SimulatedTag`,
`DemoSettingsNote`, `IllustrativeNote`, `InProgress`, the Pager and calendar.

## Inconsistencies settled in the 7 Dec Arabic review

- **Post vs final:** the English already separates them, so the Arabic follows it. "Post-assessment"
  and "Post" are التقييم البعدي / البعدي (Program B); "Final assessment" and "Final" are التقييم
  النهائي / النهائي (Program A). A trainer's finalised mark stays الدرجة النهائية.
- **Baseline:** التقييم الأساسي everywhere; التمهيدي is no longer used.
- **Competency:** الكفاية / الكفايات everywhere; الكفاءة was replaced.
- **Learner:** always متعلّم with the shadda (and مدرّب / مدرّبة for trainers).
- **Assignment and role-play:** المهمة / المهام and لعب الأدوار; التكليف and تمثيل الأدوار were replaced.
- **Tanween:** the fatha tanween sits on the letter before the alef (حضوريًا، قريبًا), not on the alef.
- **CPD:** kept as it is: Latin CPD in labels and admin tables, spelled out (التطوير المهني المستمر)
  in learner prose.
