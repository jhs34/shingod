import './styles/main.css';

import { bindStaticAssets } from './assets';
import { CathedralAudioEngine } from './audio/cathedralAudio';
import { CelestialCanvasEngine } from './canvas/celestialCanvas';
import { loadState, saveState } from './state/storage';
import type { MotionController } from './types/sanctum';
import { initAltar, type AltarController } from './ui/altar';
import { initCanonTabs } from './ui/canon';
import { initCertificate } from './ui/certificate';
import { initChronicle } from './ui/chronicle';
import { initCurtain } from './ui/curtain';
import { getEl } from './ui/dom';
import { SanctumFeedback } from './ui/feedback';
import { initGallery } from './ui/gallery';
import { initHero, type HeroController } from './ui/hero';
import { initOracle } from './ui/oracle';
import { initScrollEffects } from './ui/scrollEffects';

document.documentElement.classList.add('js-ready');
bindStaticAssets();

const state = loadState();

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let motionPaused = prefersReducedMotion;

const sanctumApp = getEl<HTMLElement>('sanctumApp');
const sanctumHeader = document.querySelector<HTMLElement>('.sanctum-header');
const motionToggleBtn = getEl<HTMLButtonElement>('motionToggleBtn');
const motionStateText = getEl<HTMLElement>('motionStateText');
const audioToggleBtn = getEl<HTMLButtonElement>('audioToggleBtn');
const audioStateText = getEl<HTMLElement>('audioStateText');
const celestialCanvasEl = getEl<HTMLCanvasElement>('celestial-canvas');

function syncHeaderHeight(): void {
  if (!sanctumHeader) return;
  const h = Math.ceil(sanctumHeader.getBoundingClientRect().height);
  if (h > 0) {
    document.documentElement.style.setProperty('--header-height', `${h}px`);
  }
}

syncHeaderHeight();
if (sanctumHeader && 'ResizeObserver' in window) {
  const headerObserver = new ResizeObserver(syncHeaderHeight);
  headerObserver.observe(sanctumHeader);
} else {
  window.addEventListener('resize', syncHeaderHeight, { passive: true });
}

const motion: MotionController = {
  prefersReducedMotion,
  isPaused: () => motionPaused,
  apply: () => {
    sanctumApp.classList.toggle('motion-paused', motionPaused);
    motionToggleBtn.setAttribute('aria-pressed', String(motionPaused));
    motionToggleBtn.classList.toggle('is-active', motionPaused);
    motionStateText.textContent = motionPaused ? '재생' : '정지';
    motionToggleBtn.title = motionPaused ? '배경 연출 재생' : '배경 연출 정지';
  },
  toggle: () => {
    motionPaused = !motionPaused;
    motion.apply();
    return motionPaused;
  },
};

const feedback = new SanctumFeedback(motion.isPaused);
const audio = new CathedralAudioEngine((msg) => feedback.showToast(msg));

function syncAudioBtnUI(): void {
  const enabled = audio.isEnabled();
  audioToggleBtn.setAttribute('aria-pressed', String(enabled));
  audioToggleBtn.classList.toggle('is-active', enabled);
  audioStateText.textContent = enabled ? '켬' : '끔';
  audioToggleBtn.title = enabled ? '성가 끄기' : '성가 켜기';
}

audioToggleBtn.addEventListener('click', () => {
  audio.toggle();
  syncAudioBtnUI();
});

let altarController: AltarController | null = null;
let heroController: HeroController | null = null;

const canvas = new CelestialCanvasEngine({
  canvas: celestialCanvasEl,
  isMotionPaused: motion.isPaused,
  getIntensity: () => ({
    allSevenCandlesLit: altarController?.areAllCandlesLit() ?? false,
    comboCount: heroController?.getComboCount() ?? 0,
  }),
});

motionToggleBtn.addEventListener('click', () => {
  const paused = motion.toggle();
  if (!paused) {
    canvas.start();
  }
});

altarController = initAltar({
  state,
  saveState,
  audio,
  canvas,
  feedback,
});

heroController = initHero({
  state,
  saveState,
  renderMetrics: altarController.renderMetrics,
  audio,
  canvas,
  feedback,
  motion,
});

const gallery = initGallery({
  audio,
  feedback,
  motion,
  onWorship: heroController.performWorship,
});

const curtain = initCurtain({
  audio,
  canvas,
  feedback,
  motion,
  syncAudioBtnUI,
});

initOracle({ audio, feedback, motion });
initCanonTabs(audio);
const chronicle = initChronicle({ state, saveState, audio, feedback });
const certificate = initCertificate({ state, saveState, audio, feedback });
initScrollEffects(prefersReducedMotion);

document.addEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key === 'Escape' && heroController.isEpiphanyActive()) {
    heroController.closeGrandEpiphany();
    return;
  }
  if (curtain.isCurtainOpen() && (e.key === 'Enter' || e.code === 'Space')) {
    if (!curtain.isSilentBtnFocused()) {
      e.preventDefault();
      curtain.openCathedralDoors(true);
    }
    return;
  }
  if (e.code !== 'Space' || e.repeat) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') return;
  if (
    certificate.isCertDialogOpen() ||
    gallery.isRelicDialogOpen() ||
    heroController.isEpiphanyActive()
  ) {
    return;
  }
  e.preventDefault();
  heroController.performWorship();
});

motion.apply();
syncAudioBtnUI();
altarController.renderCandles();
altarController.renderMetrics();
chronicle.renderChronicles();
canvas.start();
