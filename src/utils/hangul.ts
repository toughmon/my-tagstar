const CHOSEONG = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];

export function extractChoseong(text: string): string {
  let result = '';
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i) - 0xac00;
    if (code >= 0 && code < 11172) {
      result += CHOSEONG[Math.floor(code / 588)];
    } else {
      result += text[i];
    }
  }
  return result;
}

export function matchesKoreanSearch(target: string, query: string): boolean {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;
  if (target.toLowerCase().includes(trimmed)) return true;
  return extractChoseong(target).includes(trimmed);
}
