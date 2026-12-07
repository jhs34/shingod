import type { CathedralAudioEngine } from '../audio/cathedralAudio';
import { RELICS } from '../data/sanctumData';
import type { MotionController } from '../types/sanctum';
import { getEl, queryAll } from './dom';
import type { SanctumFeedback } from './feedback';

export interface GalleryDeps {
  readonly audio: CathedralAudioEngine;
  readonly feedback: SanctumFeedback;
  readonly motion: MotionController;
  readonly onWorship: (clientX?: number, clientY?: number) => void;
}

export interface GalleryController {
  openRelicLightbox(idx: number): void;
  isRelicDialogOpen(): boolean;
}

export function initGallery(deps: GalleryDeps): GalleryController {
  const relicDialog = getEl<HTMLDialogElement>('relicDialog');
  const relicDialogCode = getEl<HTMLElement>('relicDialogCode');
  const relicDialogTitle = getEl<HTMLElement>('relicDialogTitle');
  const relicDialogImg = getEl<HTMLImageElement>('relicDialogImg');
  const relicDialogDesc = getEl<HTMLElement>('relicDialogDesc');
  const altarWindowArch = getEl<HTMLElement>('altarWindowArch');
  const worshipFromLightboxBtn = getEl<HTMLButtonElement>('worshipFromLightboxBtn');

  function openRelicLightbox(idx: number): void {
    const item = RELICS[idx];
    if (!item) return;
    relicDialogCode.textContent = item.code;
    relicDialogTitle.textContent = item.title;
    relicDialogImg.src = item.src;
    relicDialogImg.alt = item.title;
    relicDialogDesc.textContent = item.desc;
    relicDialog.showModal();
    deps.audio.playChime(587.33, 0.9);
  }

  queryAll<HTMLButtonElement>('.relic-card').forEach((card) => {
    card.addEventListener('click', () => {
      openRelicLightbox(Number(card.dataset.relicIdx));
    });

    card.addEventListener('pointermove', (e: PointerEvent) => {
      if (deps.motion.isPaused() || e.pointerType !== 'mouse') return;
      const r = card.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 100;
      const py = ((e.clientY - r.top) / r.height) * 100;
      const tiltY = ((px - 50) / 50) * 6;
      const tiltX = -((py - 50) / 50) * 5;
      card.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
      card.style.setProperty('--glare-x', `${px.toFixed(1)}%`);
      card.style.setProperty('--glare-y', `${py.toFixed(1)}%`);
    });

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });

  altarWindowArch.addEventListener('click', () => openRelicLightbox(2));
  altarWindowArch.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openRelicLightbox(2);
    }
  });

  worshipFromLightboxBtn.addEventListener('click', () => {
    deps.onWorship(window.innerWidth / 2, window.innerHeight / 2);
    deps.feedback.showToast(`「${relicDialogTitle.textContent ?? ''}」 앞에서 경배를 올렸습니다.`);
  });

  return {
    openRelicLightbox,
    isRelicDialogOpen: () => relicDialog.open,
  };
}
