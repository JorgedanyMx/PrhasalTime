import type { ExamQuestion } from '../../types/schemas';

// tipo|examen|enunciado|respuestas (;)|explicación|opciones (;) o palabra clave
const rows = `
m|b2|They had to ___ off the match because of rain.|call|Call off = cancelar.|call;take;bring;make
m|b2|I can’t ___ up with this noise.|put|Put up with = tolerate.|put;get;stand;take
m|toeic|We have ___ out of printer paper.|run|Run out of = quedarse sin.|run;gone;come;left
m|c1|She ___ across an old letter while cleaning.|came|Come across = encontrar por casualidad.|came;went;found;met
m|b2|He promised to look ___ the complaint.|into|Look into = investigar.|into;after;up;over
m|toefl|The team carried ___ a survey.|out|Carry out = conduct.|out;on;off;up
m|ielts|You can always rely ___ her.|on|Se dice rely on, no “rely of”.|on;of;in;at
m|b2|My car broke ___ on the motorway.|down|Break down = averiarse.|down;up;off;out
o|b2|The meeting was called ___ at the last minute.|off|Call off = cancelar.
o|b2|Never give ___ on your dreams.|up|Give up on = renunciar a algo.
o|c1|I look forward ___ hearing from you.|to|Tras “to” va un verbo en -ing.
o|toeic|Please fill ___ the form.|out;in|Fill out/in = rellenar.
o|b2|He turned ___ the job offer.|down|Turn down = rechazar.
o|c1|She came up ___ a brilliant idea.|with|Come up with = idear.
o|b2|I get ___ well with my sister.|along;on|Get along/on with = llevarse bien.
o|toefl|The professor pointed ___ an error.|out|Point out = señalar.
f|c1|Scientists made a major ___. (BREAK)|breakthrough|Breakthrough = avance decisivo.
f|c1|The delay was a serious ___. (SET)|setback|Setback = contratiempo.
f|c1|Voter ___ was very low. (TURN)|turnout|Turnout = participación.
f|c1|We had a ___ on the way. (BREAK)|breakdown|Breakdown = avería.
f|c1|The ___ was delayed by fog. (TAKE)|takeoff;take-off|Takeoff = despegue.
f|c1|The company announced a ___ bid. (TAKE)|takeover|Takeover = adquisición.
k|b2|They postponed the trip. → They ___ the trip.|put off|Put off = postpone.|PUT
k|b2|I can’t tolerate his attitude. → I can’t ___ his attitude.|put up with|Put up with = tolerate.|UP
k|b2|We have no milk left. → We have ___ milk.|run out of|Run out of = quedarse sin.|RUN
k|c1|She rejected the offer. → She ___.|turned the offer down;turned it down;turned down the offer|El pronombre va en medio.|DOWN
k|b2|Who takes care of your cat? → Who ___ your cat?|looks after|Look after = take care of.|AFTER
k|c1|He invented an excuse. → He ___ an excuse.|came up with|Come up with = idear.|UP
c|toeic|Email: “The 3 pm call is off.” The call was…|cancelled|Called off = cancelado.|cancelled;moved;extended
c|toeic|“Let’s not bring up the budget today.” Do not…|mention it|Bring up = mencionar.|mention it;reduce it;approve it
c|toefl|“Hand in your essay; don’t put it off.” Don’t…|delay it|Put off = delay.|delay it;cancel it;print it
c|toefl|“We’ll go through chapter 4.” We will…|review it|Go through = revisar.|review it;skip it;rewrite it
c|ielts|Formal equivalent of “find out”:|discover|Registro formal: discover.|discover;invent;search
c|ielts|Formal equivalent of “cut down on”:|reduce|Registro formal: reduce.|reduce;remove;increase
w|b2|off / it / put / We|We put it off|Pronombre entre verbo y partícula.
w|b2|up / Pick / me / at six|Pick me up at six|Pick up es separable.
w|b2|after / She / them / looks|She looks after them|Look after no se separa.
w|b2|it / Turn / off / please|Turn it off please|Nunca “turn off it”.
w|c1|with / I / put / it / can’t / up|I can’t put up with it|Three-word: no se separa.
w|c1|out / They / it / carried|They carried it out|Carry out es separable.
d|general|I’ll drop you off on the way.|I’ll drop you off on the way|Drop off = dejar a alguien.
d|general|The plane took off on time.|The plane took off on time|Take off = despegar.
d|general|Can you figure it out?|Can you figure it out|Figure out = resolver.
d|general|She has taken up painting.|She has taken up painting|Take up = empezar una afición.
d|general|Nobody showed up yesterday.|Nobody showed up yesterday|Show up = presentarse.
`.trim().split('\n');

const types = { m: 'mcq-cloze', o: 'open-cloze', f: 'word-formation', k: 'key-word-transformation', c: 'context-comprehension', w: 'word-order', d: 'dictation' } as const;
const exams = { b2: 'cambridge-b2', c1: 'cambridge-c1', toefl: 'toefl', toeic: 'toeic', ielts: 'ielts', general: 'general' } as const;
const date = '2026-12-24T00:00:00Z';

export const questions: ExamQuestion[] = rows.map((row, i) => {
  const [t, e, prompt = '', answers = '', why = '', extra] = row.split('|');
  return {
    id: `seed-${i + 1}`, linkedVerbIds: [], source: 'official_pack', createdAt: date, updatedAt: date,
    questionType: types[t as keyof typeof types], examFramework: exams[e as keyof typeof exams], cefrLevel: e === 'c1' ? 'C1' : 'B2',
    promptEs: prompt, acceptedAnswers: answers.split(';'), explanationEs: why,
    keyword: t === 'k' ? extra : undefined, options: t !== 'k' && extra ? extra.split(';') : undefined,
  };
});
