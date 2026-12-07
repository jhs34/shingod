import { ASSETS } from '../assets';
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
    }, 2900);
  }

  public triggerBlessingPopup(customText?: string): void {
    const quote =
      customText ?? BLESSING_QUOTES[Math.floor(Math.random() * BLESSING_QUOTES.length)];
    this.blessingSpeech.textContent = quote;
    this.blessingPop.classList.add('is-active');
    if (this.blessingTimer !== null) window.clearTimeout(this.blessingTimer);
    this.blessingTimer = window.setTimeout(() => {
      this.blessingPop.classList.remove('is-active');
    }, 2600);
  }

  public spawnPraise(text: string, x: number, y: number, withMiniCutout = false): void {
    if (this.isMotionPaused()) return;
    const el = document.createElement('span');
    el.className = 'praise-float';
    el.textContent = text;
    const jitterX = (Math.random() - 0.5) * 74;
    const safeX = Math.max(90, Math.min(window.innerWidth - 90, x + jitterX));
    const safeY = Math.max(90, Math.min(window.innerHeight - 60, y - 10));
    el.style.left = `${safeX}px`;
    el.style.top = `${safeY}px`;
    this.praiseLayer.appendChild(el);
    window.setTimeout(() => el.remove(), 1420);

    if (withMiniCutout) {
      const img = document.createElement('img');
      img.className = 'mini-cutout-float';
      img.src = ASSETS.thumbsupCutout;
      img.alt = '';
      const offsetX = Math.random() > 0.5 ? 64 : -64;
      img.style.left = `${Math.max(60, Math.min(window.innerWidth - 60, safeX + offsetX))}px`;
      img.style.top = `${safeY + 12}px`;
      this.praiseLayer.appendChild(img);
      window.setTimeout(() => img.remove(), 1500);
    }
  }
}
