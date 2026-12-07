import { CathedralAudioEngine, LYDIAN_SCALE } from '../audio/cathedralAudio';
import type { CelestialCanvasEngine } from '../canvas/celestialCanvas';
import { HERO_MODE_MAP, isHeroIconMode, PRAISE_PHRASES } from '../data/sanctumData';
import { getRankInfo } from '../state/storage';
import type { MotionController, SanctumState } from '../types/sanctum';
import { getEl, queryAll } from './dom';
import type { SanctumFeedback } from './feedback';

export interface HeroDeps {
  readonly state: SanctumState;
  readonly saveState: (state: SanctumState) => void;
  readonly renderMetrics: () => void;
  readonly audio: CathedralAudioEngine;
  readonly canvas: CelestialCanvasEngine;
  readonly feedback: SanctumFeedback;
  readonly motion: MotionController;
}

export interface HeroController {
  performWorship(clientX?: number, clientY?: number): void;
  getComboCount(): number;
  isEpiphanyActive(): boolean;
  closeGrandEpiphany(): void;
}

export function initHero(deps: HeroDeps): HeroController {
  const { state } = deps;

  const sanctumApp = getEl<HTMLElement>('sanctumApp');
  const heroEl = getEl<HTMLElement>('sanctuary-top');
  const epiphanyOverlay = getEl<HTMLElement>('epiphanyOverlay');
  const comboBadge = getEl<HTMLElement>('comboBadge');
  const resonancePctText = getEl<HTMLElement>('resonancePctText');
  const resonanceBarFill = getEl<HTMLElement>('resonanceBarFill');
  const resonanceBar = getEl<HTMLElement>('resonanceBar');
  const heroPortraitImg = getEl<HTMLImageElement>('heroPortraitImg');
  const heroMedallion = getEl<HTMLElement>('heroMedallion');
  const heroShockwave = getEl<HTMLElement>('heroShockwave');
  const emblemStage = getEl<HTMLElement>('emblemStage');
  const emblemCard = getEl<HTMLElement>('emblemCard');
  const worshipBtn = getEl<HTMLButtonElement>('worshipBtn');
  const epiphanyBtn = getEl<HTMLButtonElement>('epiphanyBtn');
  const summonBlessingBtn = getEl<HTMLButtonElement>('summonBlessingBtn');

  let comboCount = 0;
  let comboResetTimer: number | null = null;
  let resonancePct = 0;
  let epiphanyActive = false;
  let epiphanyTimer: number | null = null;

  function updateResonanceUI(): void {
    const clamped = Math.max(0, Math.min(100, Math.round(resonancePct)));
    resonancePctText.textContent = `${clamped}%`;
    resonanceBarFill.style.width = `${clamped}%`;
    resonanceBar.setAttribute('aria-valuenow', String(clamped));

    comboBadge.textContent = `${comboCount} COMBO`;
    comboBadge.classList.toggle('is-hot', comboCount >= 3);

    const glowNorm = Math.min(1, comboCount / 8);
    sanctumApp.style.setProperty('--combo-glow', glowNorm.toFixed(2));
    const outerSec = Math.max(10, 52 - comboCount * 4.5);
    const innerSec = Math.max(7, 34 - comboCount * 3);
    sanctumApp.style.setProperty('--orbit-dur-outer', `${outerSec.toFixed(1)}s`);
    sanctumApp.style.setProperty('--orbit-dur-inner', `${innerSec.toFixed(1)}s`);
  }

  window.setInterval(() => {
    if (comboCount === 0 && resonancePct > 0 && !epiphanyActive) {
      resonancePct = Math.max(0, resonancePct - 2);
      updateResonanceUI();
    }
  }, 650);

  function closeGrandEpiphany(): void {
    if (!epiphanyActive) return;
    if (epiphanyTimer !== null) window.clearTimeout(epiphanyTimer);
    epiphanyOverlay.classList.remove('is-active');
    window.setTimeout(() => {
      if (!epiphanyOverlay.classList.contains('is-active')) {
        epiphanyOverlay.hidden = true;
        epiphanyActive = false;
      }
    }, 420);
  }

  function triggerGrandEpiphany(): void {
    if (epiphanyActive) return;
    epiphanyActive = true;
    resonancePct = 0;
    updateResonanceUI();

    epiphanyOverlay.hidden = false;
    void epiphanyOverlay.offsetWidth;
    epiphanyOverlay.classList.add('is-active');
    heroEl.classList.add('is-blessed');

    if (!deps.motion.isPaused()) {
      sanctumApp.classList.remove('is-impact');
      void sanctumApp.offsetWidth;
      sanctumApp.classList.add('is-impact');
      window.setTimeout(() => sanctumApp.classList.remove('is-impact'), 540);
    }

    deps.audio.playFanfare(false);
    deps.canvas.spawnEpiphanyFountain();
    deps.canvas.spawnShockwave(window.innerWidth * 0.5, window.innerHeight * 0.48, 360);
    deps.feedback.showToast('천상 강림 발동! 신준영의 절대 축복이 성전을 가득 채웠습니다.');

    if (epiphanyTimer !== null) window.clearTimeout(epiphanyTimer);
    epiphanyTimer = window.setTimeout(closeGrandEpiphany, 3100);
  }

  epiphanyBtn.addEventListener('click', triggerGrandEpiphany);
  epiphanyOverlay.addEventListener('click', closeGrandEpiphany);

  // Hero Interactive Spotlight Reveal
  const updateHeroSpotlight = (clientX: number, clientY: number): void => {
    const heroRect = heroEl.getBoundingClientRect();
    if (!heroRect.width || !heroRect.height) return;
    const x = ((clientX - heroRect.left) / heroRect.width) * 100;
    const y = ((clientY - heroRect.top) / heroRect.height) * 100;
    heroEl.style.setProperty('--mouse-x', `${x.toFixed(2)}%`);
    heroEl.style.setProperty('--mouse-y', `${y.toFixed(2)}%`);
  };

  heroEl.addEventListener('pointermove', (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    updateHeroSpotlight(e.clientX, e.clientY);
  });

  heroEl.addEventListener('pointerdown', (e: PointerEvent) => {
    if (e.pointerType !== 'touch') return;
    updateHeroSpotlight(e.clientX, e.clientY);
  });

  // Hero Icon 4-Mode Switcher
  const modeButtons = queryAll<HTMLButtonElement>('.icon-mode-btn');
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.iconMode;
      if (!isHeroIconMode(mode)) return;
      const info = HERO_MODE_MAP[mode];
      modeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      heroPortraitImg.style.opacity = '0.2';
      window.setTimeout(() => {
        heroPortraitImg.src = info.src;
        heroPortraitImg.alt = info.alt;
        heroPortraitImg.style.objectPosition = info.pos;
        heroPortraitImg.style.opacity = '1';
      }, 130);
      deps.audio.playChime(523.25, 0.75);
    });
  });

  function performWorship(clientX?: number, clientY?: number): void {
    const prevRank = getRankInfo(state.worshipCount).index;
    state.worshipCount += 1;
    deps.saveState(state);
    deps.renderMetrics();

    comboCount += 1;
    if (comboResetTimer !== null) window.clearTimeout(comboResetTimer);
    comboResetTimer = window.setTimeout(() => {
      comboCount = 0;
      updateResonanceUI();
    }, 3500);
    resonancePct = Math.min(100, resonancePct + 12);
    updateResonanceUI();

    const newRankInfo = getRankInfo(state.worshipCount);
    const phrase = PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];

    const rect = heroMedallion.getBoundingClientRect();
    const originX = clientX ?? rect.left + rect.width / 2;
    const originY = clientY ?? rect.top + rect.height / 2;
    deps.feedback.spawnPraise(`✦ ${phrase}`, originX, originY, state.worshipCount % 2 === 1);

    heroMedallion.classList.remove('is-pulsing');
    void heroMedallion.offsetWidth;
    heroMedallion.classList.add('is-pulsing');
    window.setTimeout(() => heroMedallion.classList.remove('is-pulsing'), 260);

    if (!deps.motion.isPaused()) {
      heroShockwave.classList.remove('is-firing');
      void heroShockwave.offsetWidth;
      heroShockwave.classList.add('is-firing');
    }

    deps.canvas.burstParticles(originX, originY, newRankInfo.index > prevRank ? 34 : 16);
    deps.canvas.spawnShockwave(originX, originY, 160);

    if (resonancePct >= 100 && !epiphanyActive) {
      triggerGrandEpiphany();
      return;
    }

    if (newRankInfo.index > prevRank) {
      deps.audio.playChord();
      deps.feedback.showToast(
        `축하합니다! 「${newRankInfo.current.title} · ${newRankInfo.current.sub}」 계급으로 승급하셨습니다!`,
      );
      deps.feedback.triggerBlessingPopup(`승급을 윤허하노라 · ${newRankInfo.current.title}`);
    } else {
      const chimeFreq = LYDIAN_SCALE[(comboCount - 1) % LYDIAN_SCALE.length];
      deps.audio.playChime(chimeFreq, 0.95);
      if (state.worshipCount % 5 === 0) {
        deps.feedback.triggerBlessingPopup();
      }
    }
  }

  worshipBtn.addEventListener('click', (e: MouseEvent) => {
    performWorship(e.clientX || undefined, e.clientY || undefined);
  });

  summonBlessingBtn.addEventListener('click', () => {
    deps.audio.playChord();
    deps.feedback.triggerBlessingPopup('신준영이 그대의 하루를 윤허하노라');
    deps.canvas.burstParticles(window.innerWidth * 0.5, window.innerHeight * 0.42, 32);
    deps.feedback.showToast('신준영의 엄지척 윤허가 강림했습니다.');
  });

  emblemStage.addEventListener('click', (e: MouseEvent) => {
    performWorship(e.clientX || undefined, e.clientY || undefined);
  });

  emblemStage.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      performWorship();
    }
  });

  emblemStage.addEventListener('pointermove', (e: PointerEvent) => {
    if (deps.motion.isPaused() || e.pointerType !== 'mouse') return;
    const r = emblemStage.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    emblemCard.style.transform = `rotateY(${nx * 14}deg) rotateX(${-ny * 14}deg)`;
  });

  emblemStage.addEventListener('pointerleave', () => {
    emblemCard.style.transform = 'rotateY(0deg) rotateX(0deg)';
  });

  updateResonanceUI();

  return {
    performWorship,
    getComboCount: () => comboCount,
    isEpiphanyActive: () => epiphanyActive,
    closeGrandEpiphany,
  };
}
