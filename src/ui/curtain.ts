import type { CathedralAudioEngine } from '../audio/cathedralAudio';
import type { CelestialCanvasEngine } from '../canvas/celestialCanvas';
import type { MotionController } from '../types/sanctum';
import { getEl } from './dom';
import type { SanctumFeedback } from './feedback';

const GATE_SESSION_KEY = 'sanctum_gate_entered_v1';

export interface CurtainDeps {
  readonly audio: CathedralAudioEngine;
  readonly canvas: CelestialCanvasEngine;
  readonly feedback: SanctumFeedback;
  readonly motion: MotionController;
  readonly syncAudioBtnUI: () => void;
}

export interface CurtainController {
  isCurtainOpen(): boolean;
  openCathedralDoors(withSound: boolean): void;
  isSilentBtnFocused(): boolean;
}

function hasEnteredThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(GATE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markEnteredThisSession(): void {
  try {
    window.sessionStorage.setItem(GATE_SESSION_KEY, '1');
  } catch {
    // Ignore sessionStorage failures in private or restricted contexts
  }
}

export function initCurtain(deps: CurtainDeps): CurtainController {
  const sanctumCurtain = getEl<HTMLElement>('sanctumCurtain');
  const enterSanctumBtn = getEl<HTMLButtonElement>('enterSanctumBtn');
  const enterSilentBtn = getEl<HTMLButtonElement>('enterSilentBtn');
  const replayGateBtn = getEl<HTMLButtonElement>('replayGateBtn');
  const worshipBtn = getEl<HTMLButtonElement>('worshipBtn');

  let gateBusy = false;

  if (hasEnteredThisSession()) {
    sanctumCurtain.hidden = true;
  }

  function openCathedralDoors(withSound: boolean): void {
    if (gateBusy || sanctumCurtain.hidden) return;
    gateBusy = true;
    markEnteredThisSession();

    if (withSound) {
      deps.audio.enableFromUserGesture();
      deps.syncAudioBtnUI();
      deps.audio.playFanfare(true);
    }

    sanctumCurtain.classList.add('is-unlocking');
    window.setTimeout(() => {
      sanctumCurtain.classList.add('is-opening');
      deps.canvas.burstParticles(window.innerWidth * 0.5, window.innerHeight * 0.45, 32);
      deps.canvas.spawnShockwave(window.innerWidth * 0.5, window.innerHeight * 0.45, 220);
    }, deps.motion.isPaused() ? 30 : 200);

    const doneDelay = deps.motion.isPaused() ? 260 : 900;
    window.setTimeout(() => {
      sanctumCurtain.hidden = true;
      sanctumCurtain.classList.remove('is-unlocking', 'is-opening');
      gateBusy = false;
      worshipBtn.focus({ preventScroll: true });
      deps.feedback.showToast('대성전의 문이 열렸습니다.');
    }, doneDelay);
  }

  enterSanctumBtn.addEventListener('click', () => openCathedralDoors(true));
  enterSilentBtn.addEventListener('click', () => openCathedralDoors(false));

  sanctumCurtain.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as Element | null;
    if (!target || target.closest('button')) return;
    openCathedralDoors(true);
  });

  replayGateBtn.addEventListener('click', () => {
    if (gateBusy) return;
    window.scrollTo({ top: 0, behavior: deps.motion.isPaused() ? 'auto' : 'smooth' });
    sanctumCurtain.classList.remove('is-unlocking', 'is-opening');
    sanctumCurtain.hidden = false;
    enterSanctumBtn.focus();
  });

  return {
    isCurtainOpen: () => !sanctumCurtain.hidden,
    openCathedralDoors,
    isSilentBtnFocused: () => document.activeElement === enterSilentBtn,
  };
}
