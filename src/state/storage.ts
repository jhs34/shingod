import { DEFAULT_CHRONICLES, RANKS } from '../data/sanctumData';
import type { ChronicleEntry, OfferingType, RankInfo, SanctumState, VowSeal } from '../types/sanctum';

export const STORAGE_KEY = 'shin_junyoung_sanctum_v2';

const VALID_SEALS: ReadonlySet<VowSeal> = new Set(['경외', '충성', '감격', '숭배']);

export function isVowSeal(value: unknown): value is VowSeal {
  return typeof value === 'string' && VALID_SEALS.has(value as VowSeal);
}

export function isOfferingType(value: string | undefined): value is OfferingType {
  return value === 'choco' || value === 'applause' || value === 'laurel';
}

export function createDefaultState(): SanctumState {
  return {
    worshipCount: 0,
    candles: [false, false, false, true, false, false, false],
    offerings: { choco: 0, applause: 0, laurel: 0 },
    holderName: '경건한 신도',
    chronicles: DEFAULT_CHRONICLES.map((entry) => ({ ...entry })),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function sanitizeNonNegativeInt(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function parseChronicleEntry(raw: unknown): ChronicleEntry | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.author !== 'string' || typeof raw.message !== 'string' || typeof raw.time !== 'string') {
    return null;
  }
  const author = raw.author.trim().slice(0, 24);
  const message = raw.message.trim().slice(0, 220);
  const time = raw.time.trim().slice(0, 32);
  if (!author || !message || !time) return null;

  return {
    author,
    seal: isVowSeal(raw.seal) ? raw.seal : '경외',
    message,
    time,
  };
}

export function loadState(): SanctumState {
  const fallback = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return fallback;

    const rawOfferings = isRecord(parsed.offerings) ? parsed.offerings : {};
    const parsedCandles =
      Array.isArray(parsed.candles) && parsed.candles.length === 7
        ? parsed.candles.map(Boolean)
        : fallback.candles;

    const parsedChronicles = Array.isArray(parsed.chronicles)
      ? parsed.chronicles
          .map(parseChronicleEntry)
          .filter((entry): entry is ChronicleEntry => entry !== null)
          .slice(0, 30)
      : [];

    const rawHolder = typeof parsed.holderName === 'string' ? parsed.holderName.trim() : '';

    return {
      worshipCount: sanitizeNonNegativeInt(parsed.worshipCount),
      candles: parsedCandles,
      offerings: {
        choco: sanitizeNonNegativeInt(rawOfferings.choco),
        applause: sanitizeNonNegativeInt(rawOfferings.applause),
        laurel: sanitizeNonNegativeInt(rawOfferings.laurel),
      },
      holderName: rawHolder ? rawHolder.slice(0, 20) : fallback.holderName,
      chronicles: parsedChronicles.length > 0 ? parsedChronicles : fallback.chronicles,
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: SanctumState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-browsing failures
  }
}

export function getRankInfo(count: number): RankInfo {
  let currentIdx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (count >= RANKS[i].min) currentIdx = i;
  }
  const current = RANKS[currentIdx];
  const next = RANKS[currentIdx + 1] ?? null;

  let percent = 100;
  let hint = '최고 경지에 도달하셨습니다 · 불멸의 영광';
  if (next) {
    const span = next.min - current.min;
    percent = Math.min(100, Math.round(((count - current.min) / span) * 100));
    hint = `다음 계급(${next.title})까지 경배 ${next.min - count}회 남음`;
  }

  return { current, next, percent, hint, index: currentIdx };
}

export function getTotalOfferings(state: SanctumState): number {
  return state.offerings.choco + state.offerings.applause + state.offerings.laurel;
}
