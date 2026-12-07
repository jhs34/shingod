export type AssetKey =
  | 'ascensionFresco'
  | 'oil'
  | 'stainedGlass'
  | 'bust'
  | 'realClassroom'
  | 'realThumbsup'
  | 'thumbsupCutout';

export type HeroIconMode = 'oil' | 'bust' | 'real' | 'fresco';

export type OfferingType = 'choco' | 'applause' | 'laurel';

export type VowSeal = '경외' | '충성' | '감격' | '숭배';

export interface RelicItem {
  readonly code: string;
  readonly title: string;
  readonly src: string;
  readonly desc: string;
}

export interface HeroModeConfig {
  readonly src: string;
  readonly alt: string;
  readonly pos: string;
}

export interface RankTier {
  readonly min: number;
  readonly title: string;
  readonly sub: string;
}

export interface RankInfo {
  readonly current: RankTier;
  readonly next: RankTier | null;
  readonly percent: number;
  readonly hint: string;
  readonly index: number;
}

export interface CandleVirtue {
  readonly name: string;
  readonly height: number;
}

export interface OracleEntry {
  readonly quote: string;
  readonly note: string;
}

export interface ChronicleEntry {
  readonly author: string;
  readonly seal: VowSeal;
  readonly message: string;
  readonly time: string;
}

export type OfferingsState = Record<OfferingType, number>;

export interface SanctumState {
  worshipCount: number;
  candles: boolean[];
  offerings: OfferingsState;
  holderName: string;
  chronicles: ChronicleEntry[];
}

export interface MotionController {
  readonly prefersReducedMotion: boolean;
  isPaused(): boolean;
  toggle(): boolean;
  apply(): void;
}
