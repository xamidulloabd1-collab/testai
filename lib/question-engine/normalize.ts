export function normalizeInput(text: string): string {
  return text.replace(/\r\n/g, '\n').replace(/\t/g, ' ')
    .replace(/[ ]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

export function splitSentences(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const seg = new (Intl as any).Segmenter(undefined, { granularity: 'sentence' });
      return [...seg.segment(text)].map((s: any) => s.segment.trim())
        .filter((s: string) => s.length > 12);
    } catch { /* fall through */ }
  }
  return text.split(/(?<=[.!?])\s+(?=[A-ZА-ЯЁЎҒҲ])/u)
    .map((s) => s.trim()).filter((s) => s.length > 12);
}

const STOPWORDS: Record<string, Set<string>> = {
  en: new Set('the a an and or but of to in on at for with by is are was were be been being this that these those it its as from into than then so such'.split(' ')),
  ru: new Set('и в во не что он на я с со как а то все она так его но да ты к у же вы за бы по только ее мне было вот от меня еще нет о из ему теперь когда даже ну вдруг ли если уже или ни быть был него до вас нибудь опять уж вам ведь там потом себя ничего ей может они тут где есть надо ней для мы тебя их чем была сам чтоб без будто чего раз тоже себе под будет ж тогда кто этот того потому этого какой совсем ним здесь этом один почти мой тем чтобы нее сейчас были куда зачем сказать всех никогда сегодня можно при наконец два об другой хоть после над больше тот через эти нас про всего них какая много разве три эту моя впрочем хорошо свою этой перед иногда лучше чуть том нельзя такой им более всегда конечно всю между'.split(' ')),
  uz: new Set("va bilan uchun bu shu u o lar ler da dan ham lekin ammo yoki agar chunki kabi har bir ba'zi juda eng ko'p oz".split(' ')),
};

export function extractKeywords(text: string, language: 'uz' | 'ru' | 'en', limit = 20): string[] {
  const stop = STOPWORDS[language] ?? STOPWORDS.en;
  const words = text.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) ?? [];
  const freq = new Map<string, number>();
  for (const w of words) { if (stop.has(w)) continue; freq.set(w, (freq.get(w) ?? 0) + 1); }
  return [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([w]) => w);
}
