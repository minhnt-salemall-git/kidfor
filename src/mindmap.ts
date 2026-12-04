// Pure helpers for the mindmap game (kéo hình vào đúng từ) shown after each letter lesson.

/** n points on an ellipse around (0, 0): the first at the top, then clockwise. */
export function ring(n: number, rx: number, ry: number) {
  return Array.from({ length: n }, (_, k) => {
    const a = -Math.PI / 2 + (2 * Math.PI * k) / n;
    return { x: rx * Math.cos(a), y: ry * Math.sin(a) };
  });
}

export type Tone = 'ngang' | 'huyen' | 'sac' | 'hoi' | 'nga' | 'nang';
const TONE_MARKS: Record<string, Tone> = { '̀': 'huyen', '́': 'sac', '̉': 'hoi', '̃': 'nga', '̣': 'nang' };
const TONE_RE = /[̣̀́̉̃]/g;

/** Remove tone marks only (huyền, sắc, hỏi, ngã, nặng): "à" → "a", but "â" stays "â" (chuẩn mục 8). */
const baseLetter = (ch: string) => ch.normalize('NFD').replace(TONE_RE, '').normalize('NFC');

/** The tone of a character or a word. */
export const toneOf = (s: string): Tone => {
  const m = s.normalize('NFD').match(TONE_RE);
  return m ? TONE_MARKS[m[0]] : 'ngang';
};

// Chữ ghép (phụ âm đầu / cuối) là một khối: học n không tô n trong "ng". Dài trước, ngắn sau.
const INITIALS = ['ngh', 'ng', 'nh', 'gh', 'kh', 'ph', 'th', 'tr', 'ch', 'qu', 'gi'];
const FINALS = ['ng', 'nh', 'ch'];
const VOWELS = 'aăâeêioôơuưy';

/** Split a word into units — digraphs stay together — and mark the units that are the lesson's letter or carry its tone. */
export function marks(word: string, target: string, kind: 'letter' | 'tone' = 'letter') {
  const out: { text: string; hit: boolean }[] = [];
  for (const [k, syl] of word.normalize('NFC').split(' ').entries()) {
    if (k) out.push({ text: ' ', hit: false });
    const chars = Array.from(syl);
    const base = chars.map(baseLetter).join('').toLowerCase();
    // "gi" is an initial only when a vowel follows ("giỏ"); in "gì", "gìn" the i is the vowel.
    const ini = INITIALS.find((d) => base.startsWith(d) && base.length > d.length && (d !== 'gi' || VOWELS.includes(base[2]))) ?? '';
    const fin = FINALS.find((d) => base.endsWith(d) && base.length - d.length >= ini.length + 1) ?? '';
    const units = [chars.slice(0, ini.length).join(''), ...chars.slice(ini.length, chars.length - fin.length), chars.slice(chars.length - fin.length).join('')];
    for (const text of units.filter(Boolean)) {
      const single = Array.from(text).length === 1;
      const hit = kind === 'tone' ? toneOf(text) === target : single && baseLetter(text) === target.normalize('NFC');
      // Khối chữ ghép: bài phụ âm ghép (ch, ngh…) tô khi đúng bằng khối; bài q tô "qu" (q chỉ đứng trong "qu").
      const unit = text.toLowerCase(), t = target.normalize('NFC').toLowerCase();
      const blockHit = kind === 'letter' && (unit === t || (t === 'q' && unit === 'qu'));
      out.push({ text, hit: single ? hit : blockHit });
    }
  }
  return out;
}

const TELEX_MARKS: Record<string, string> = { '̂': '', '̆': 'w', '̛': 'w' };
const TELEX_TONE: Record<Tone, string> = { ngang: '', huyen: 'f', sac: 's', hoi: 'r', nga: 'x', nang: 'j' };

/** File name for a word, typed the Telex way: "bướm" → "buwowms", "đũa" → "dduax". */
export function telex(word: string) {
  return word.normalize('NFC').split(' ').map((syl) => {
    const tone = TELEX_TONE[toneOf(syl)];
    const plain = Array.from(syl.normalize('NFD').replace(TONE_RE, '').normalize('NFC')).map((ch) => {
      if (ch === 'đ') return 'dd';
      const [b, mark] = Array.from(ch.normalize('NFD'));
      return mark === undefined ? b : mark === '̂' ? b + b : b + TELEX_MARKS[mark];
    }).join('');
    return plain + tone;
  }).join('-');
}

/** Result of dropping a picture on a slot (slot null = dropped outside every slot). */
export function drop(placed: string[], imageId: string, slotId: string | null): 'ok' | 'wrong' | 'miss' {
  if (!slotId || placed.includes(slotId)) return 'miss';
  return imageId === slotId ? 'ok' : 'wrong';
}

export type Rect = { id: string; left: number; top: number; right: number; bottom: number };

export const hitSlot = (x: number, y: number, rects: Rect[]) =>
  rects.find((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)?.id ?? null;
