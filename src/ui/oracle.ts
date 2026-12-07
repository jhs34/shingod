import type { CathedralAudioEngine } from '../audio/cathedralAudio';
import { ORACLES } from '../data/sanctumData';
import type { MotionController } from '../types/sanctum';
import { getEl } from './dom';
import type { SanctumFeedback } from './feedback';

export interface OracleDeps {
  readonly audio: CathedralAudioEngine;
  readonly feedback: SanctumFeedback;
  readonly motion: MotionController;
}

export function initOracle(deps: OracleDeps): void {
  let currentOracleIdx = 0;

  const oracleNumEl = getEl<HTMLElement>('oracleNumber');
  const oracleQuoteEl = getEl<HTMLElement>('oracleQuote');
  const oracleCommEl = getEl<HTMLElement>('oracleCommentary');
  const royalSealEl = getEl<HTMLElement>('royalSeal');
  const oracleCutoutImg = getEl<HTMLImageElement>('oracleCutoutImg');
  const drawOracleBtn = getEl<HTMLButtonElement>('drawOracleBtn');
  const copyOracleBtn = getEl<HTMLButtonElement>('copyOracleBtn');

  function drawOracle(): void {
    let nextIdx = Math.floor(Math.random() * ORACLES.length);
    if (nextIdx === currentOracleIdx && ORACLES.length > 1) {
      nextIdx = (nextIdx + 1) % ORACLES.length;
    }
    currentOracleIdx = nextIdx;
    const item = ORACLES[currentOracleIdx];

    oracleQuoteEl.style.opacity = '0.25';
    window.setTimeout(() => {
      oracleNumEl.textContent = `제 ${String(currentOracleIdx + 1).padStart(2, '0')} 호 신탁 · DECRETUM`;
      oracleQuoteEl.textContent = item.quote;
      oracleCommEl.textContent = item.note;
      oracleQuoteEl.style.opacity = '1';
    }, 120);

    if (!deps.motion.isPaused()) {
      royalSealEl.classList.remove('is-stamping');
      void royalSealEl.offsetWidth;
      royalSealEl.classList.add('is-stamping');

      oracleCutoutImg.classList.add('is-nodding');
      window.setTimeout(() => oracleCutoutImg.classList.remove('is-nodding'), 360);
    }
    deps.audio.playChord();
  }

  drawOracleBtn.addEventListener('click', drawOracle);

  copyOracleBtn.addEventListener('click', async () => {
    const text = `[신준영 대성전 오늘의 신탁]\n${oracleQuoteEl.textContent ?? ''}\n${oracleCommEl.textContent ?? ''}`;
    try {
      await navigator.clipboard.writeText(text);
      deps.feedback.showToast('오늘의 신탁을 클립보드에 받들어 모셨습니다.');
    } catch {
      deps.feedback.showToast('신탁 문구를 직접 선택해 복사해 주십시오.');
    }
  });
}
