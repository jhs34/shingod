import { BLESSING_QUOTES } from '../data/sanctumData';
import { getEl } from './dom';

export class SanctumFeedback {
  private readonly toastEl: HTMLElement;
  private readonly blessingPop: HTMLElement;
  private readonly blessingSpeech: HTMLElement;
  private readonly praiseLayer: HTMLElement;
  private readonly isMotionPaused: () => boolean;

  private toastTimer: number | null = null;
  private blessingTimer: number | null = null;

  constructor(isMotionPaused: () => boolean) {
    this.toastEl = getEl<HTMLElement>('sanctumToast');
    this.blessingPop = getEl<HTMLElement>('blessingPop');
    this.blessingSpeech = getEl<HTMLElement>('blessingSpeech');
    this.praiseLayer = getEl<HTMLElement>('praiseLayer');
    this.isMotionPaused = isMotionPaused;
  }

  public showToast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('is-shown');
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('is-shown');
    }, 2800);
  }

  public triggerBlessingPopup(customText?: string): void {
    const quote =
      customText ?? BLESSING_QUOTES[Math.floor(Math.random() * BLESSING_QUOTES.length)];
    this.blessingSpeech.textContent = quote;
    this.blessingPop.classList.add('is-active');
    if (this.blessingTimer !== null) window.clearTimeout(this.blessingTimer);
    this.blessingTimer = window.setTimeout(() => {
      this.blessingPop.classList.remove('is-active');
    }, 2500);
  }

  public spawnPraise(text: string, x: number, y: number, _withMiniCutout = false): void {
    if (this.isMotionPaused()) return;
    const el = document.createElement('span');
    el.className = 'praise-float';
    el.textContent = text;

    const jitterX = (Math.random() - 0.5) * 44;
    const marginX = Math.min(130, Math.max(88, window.innerWidth * 0.3));
    const headerH =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 78;
    const minY = Math.max(88, headerH + 28);
    const maxY = Math.max(minY + 32, window.innerHeight - 64);
    const safeX = Math.max(marginX, Math.min(window.innerWidth - marginX, x + jitterX));
    const safeY = Math.max(minY, Math.min(maxY, y - 10));

    el.style.left = `${safeX}px`;
    el.style.top = `${safeY}px`;
    this.praiseLayer.appendChild(el);
    window.setTimeout(() => el.remove(), 1420);
  }
}
