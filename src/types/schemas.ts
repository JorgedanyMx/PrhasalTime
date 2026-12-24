import { z } from 'zod';
const s = z.string().min(1), date = z.iso.datetime(), int = z.number().int().nonnegative();

export const Cefr = z.enum(['A2','B1','B2','C1','C2']);
export const Separability = z.enum(['separable','inseparable','intransitive','three-word','dual-meaning']);
export const Register = z.enum(['informal','neutral','formal','business','academic']);
export const Origin = z.enum(['official_pack','online_saved','user_custom']);
export const Exam = z.enum(['cambridge-b2','cambridge-c1','toefl','toeic','ielts','general','custom']);
export const QuestionType = z.enum(['mcq-cloze','open-cloze','word-formation','key-word-transformation','context-comprehension','word-order','dictation']);

export const Example = z.object({ id: s, english: s, spanish: s,
  highlightParts: z.object({ verb: s, object: s.optional(), particle: s }).optional(),
  connectedSpeechNote: s.optional(), register: Register.optional(), examTag: Exam.optional(), source: s.optional() });
export const Sense = z.object({ id: s, meaningEs: s, definitionEn: s, cefrLevel: Cefr, register: Register,
  formalEquivalentEn: s.optional(), spanishTrapNote: s.optional(), separabilityNote: s.optional(), examples: z.array(Example) });
export const PhrasalVerb = z.object({ id: s, lemma: s, baseVerb: s, particles: z.array(s).min(1),
  conjugations: z.object({ base: s, past: s, pastParticiple: s, gerund: s }),
  separability: Separability, isTransitive: z.boolean(),
  derivedNounsOrAdj: z.array(z.object({ word: s, type: z.enum(['noun','adjective']), meaningEs: s })).optional(),
  pronunciation: z.object({ ipaUS: s.optional(), ipaUK: s.optional(), stressPattern: s.optional(), connectedSpeechTip: s.optional() }),
  senses: z.array(Sense).min(1), attribution: z.object({ sourceName: s, sourceUrl: z.url().optional() }).optional(),
  tags: z.array(s), packId: s.optional(), origin: Origin, createdAt: date, updatedAt: date });
export const ExamQuestion = z.object({ id: s, linkedVerbIds: z.array(s), examFramework: Exam, questionType: QuestionType, cefrLevel: Cefr,
  promptEs: s, contextPassage: s.optional(), sentenceBefore: z.string().optional(), sentenceAfter: z.string().optional(),
  keyword: s.optional(), wordRange: z.object({ min: int, max: int }).refine(r => r.min <= r.max, 'Rango de palabras inválido').optional(),
  baseRoot: s.optional(), options: z.array(s).min(2).optional(), acceptedAnswers: z.array(s).min(1),
  disallowedPatterns: z.array(z.object({ pattern: s, feedbackEs: s })).optional(),
  hintEs: s.optional(), explanationEs: s, spanishTrapWarningEs: s.optional(), audioText: s.optional(),
  source: z.enum([...Origin.options, 'imported']), packId: s.optional(), createdAt: date, updatedAt: date,
}).refine(q => q.questionType !== 'key-word-transformation' || q.keyword, { message: 'Falta la palabra clave', path: ['keyword'] });
export const ReviewState = z.object({ itemId: s, itemType: z.enum(['verb','question']), fsrsCardJson: s, totalReviews: int, lapses: int, isLeech: z.boolean(),
  lastResult: z.enum(['again','hard','good','easy']).optional(), lastReviewedAt: date.optional(), personalNote: z.string().optional() });
export const OfflinePack = z.object({ id: s, title: s, descriptionEs: s, cefrLevel: Cefr.optional(), topic: s, version: s, sizeBytes: int, verbCount: int, questionCount: int,
  status: z.enum(['available','downloading','installed','update-available']), downloadUrl: z.url().optional(), updatedAt: date });

export type CefrLevel = z.infer<typeof Cefr>;
export type PhrasalSense = z.infer<typeof Sense>;
export type ExampleSentence = z.infer<typeof Example>;
export type PhrasalVerb = z.infer<typeof PhrasalVerb>;
export type ExamQuestion = z.infer<typeof ExamQuestion>;
export type ReviewState = z.infer<typeof ReviewState>;
export type OfflinePack = z.infer<typeof OfflinePack>;
