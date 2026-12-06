// A simple, fast 32-bit seeded random number generator
function mulberry32(a: number) {
  return function() {
    var t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

// String hash function to generate a valid seed from a string
function cyrb128(str: string) {
  let h1 = 1779033703, h2 = 3144134277,
      h3 = 1013904242, h4 = 2773480762;
  for (let i = 0, k; i < str.length; i++) {
      k = str.charCodeAt(i);
      h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
      h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
      h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
      h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  return [(h1^h2^h3^h4)>>>0, (h2^h1)>>>0, (h3^h1)>>>0, (h4^h1)>>>0];
}

/**
* Creates a deterministic random number generator from a seed string.
*/
export function createSeededRandom(seedString: string) {
  const seed = cyrb128(seedString);
  return mulberry32(seed[0]);
}

/**
* Compatibility wrapper that preserves the editorial text without inventing local claims.
*/
export function spinParagraph(text: string, _city: string, _province: string, _industry: string, _blockId: string): string {
  // Preserve editorial meaning. Synonym swapping is not local research and can
  // change financial terms (for example tax credits into tax rebates).
  return text;
}

/**
* Deterministically shuffles an array (e.g. for bullet points/disqualifiers)
*/
export function shuffleArray<T>(array: T[], seedString: string): T[] {
  const rand = createSeededRandom(seedString);
  const copy = [...array];
  
  for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  
  return copy;
}
