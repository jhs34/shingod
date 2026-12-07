import type { CathedralAudioEngine } from '../audio/cathedralAudio';
import type { CelestialCanvasEngine } from '../canvas/celestialCanvas';
import { CANDLE_VIRTUES } from '../data/sanctumData';
import { getRankInfo, getTotalOfferings, isOfferingType } from '../state/storage';
import type { SanctumState } from '../types/sanctum';
import { getEl, queryAll } from './dom';
import type { SanctumFeedback } from './feedback';

export interface AltarDeps {
  readonly state: SanctumState;
  readonly saveState: (state: SanctumState) => void;
  readonly audio: CathedralAudioEngine;
  readonly canvas: CelestialCanvasEngine;
  readonly feedback: SanctumFeedback;
}

export interface AltarController {
  renderMetrics(): void;
  renderCandles(): void;
  areAllCandlesLit(): boolean;
}

export function initAltar(deps: AltarDeps): AltarController {
  const { state } = deps;

  const worshipCountVal = getEl<HTMLElement>('worshipCountVal');
  const rankTitleVal = getEl<HTMLElement>('rankTitleVal');
  const rankSubtitleVal = getEl<HTMLElement>('rankSubtitleVal');
  const offeringTotalVal = getEl<HTMLElement>('offeringTotalVal');
  const candleSummaryVal = getEl<HTMLElement>('candleSummaryVal');
  const nextRankHint = getEl<HTMLElement>('nextRankHint');
  const rankPercentText = getEl<HTMLElement>('rankPercentText');
  const rankBarFill = getEl<HTMLElement>('rankBarFill');
  const rankProgressBar = getEl<HTMLElement>('rankProgressBar');

  const countChoco = getEl<HTMLElement>('count-choco');
  const countApplause = getEl<HTMLElement>('count-applause');
  const countLaurel = getEl<HTMLElement>('count-laurel');

  const altarArch = getEl<HTMLElement>('altarWindowArch');
  const altarChamber = getEl<HTMLElement>('altarChamber');
  const altarBanner = getEl<HTMLElement>('altarBannerText');
  const lightAllBtn = getEl<HTMLButtonElement>('lightAllCandlesBtn');
  const candleStage = getEl<HTMLElement>('candleStage');

  let allSevenCandlesLit = state.candles.filter(Boolean).length === 7;

  function renderMetrics(): void {
    const rankInfo = getRankInfo(state.worshipCount);
    const litCount = state.candles.filter(Boolean).length;
    allSevenCandlesLit = litCount === 7;
    const totalOff = getTotalOfferings(state);

    worshipCountVal.textContent = state.worshipCount.toLocaleString('ko-KR');
    rankTitleVal.textContent = rankInfo.current.title;
    rankSubtitleVal.textContent = rankInfo.current.sub;
    offeringTotalVal.textContent = totalOff.toLocaleString('ko-KR');
    candleSummaryVal.textContent = `성촉 ${litCount} / 7 점등`;
    nextRankHint.textContent = rankInfo.hint;
    rankPercentText.textContent = `${rankInfo.percent}%`;
    rankBarFill.style.width = `${rankInfo.percent}%`;
    rankProgressBar.setAttribute('aria-valuenow', String(rankInfo.percent));

    countChoco.textContent = `봉헌 ${state.offerings.choco}회`;
    countApplause.textContent = `봉헌 ${state.offerings.applause}회`;
    countLaurel.textContent = `봉헌 ${state.offerings.laurel}회`;

    const ratio = litCount / 7;
    altarArch.style.setProperty('--altar-bright', (0.55 + ratio * 0.57).toFixed(2));
    altarArch.style.setProperty('--altar-sat', (0.78 + ratio * 0.34).toFixed(2));
    altarArch.style.setProperty('--altar-glow', (0.1 + ratio * 0.48).toFixed(2));

    if (litCount === 7) {
      altarChamber.classList.add('all-lit');
      altarBanner.textContent = '칠성촉 완등 — 스테인드글라스 성화가 최고 광휘로 타오릅니다 (7 / 7)';
      lightAllBtn.textContent = '성촉 모두 끄기';
    } else {
      altarChamber.classList.remove('all-lit');
      altarBanner.textContent = `성촉을 밝혀 제단 성화에 빛을 더하십시오 (${litCount} / 7 점등)`;
      lightAllBtn.textContent = '일곱 성촉 일괄 점등';
    }
  }

  function renderCandles(): void {
    candleStage.textContent = '';
    CANDLE_VIRTUES.forEach((virtue, idx) => {
      const isLit = Boolean(state.candles[idx]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'candle-btn';
      btn.setAttribute('aria-pressed', String(isLit));
      btn.setAttribute(
        'aria-label',
        `${virtue.name}의 성촉 ${isLit ? '켜짐 — 눌러서 끄기' : '꺼짐 — 눌러서 밝히기'}`,
      );

      const visual = document.createElement('div');
      visual.className = 'candle-visual';

      const halo = document.createElement('span');
      halo.className = 'candle-halo';
      halo.setAttribute('aria-hidden', 'true');

      const flame = document.createElement('span');
      flame.className = 'candle-flame';
      flame.setAttribute('aria-hidden', 'true');

      const wick = document.createElement('span');
      wick.className = 'candle-wick';
      wick.setAttribute('aria-hidden', 'true');

      const wax = document.createElement('span');
      wax.className = 'candle-wax';
      wax.style.setProperty('--wax-h', `${virtue.height}px`);
      wax.setAttribute('aria-hidden', 'true');

      const holder = document.createElement('span');
      holder.className = 'candle-holder';
      holder.setAttribute('aria-hidden', 'true');

      visual.append(halo, flame, wick, wax, holder);

      const label = document.createElement('span');
      label.className = 'candle-name';
      label.textContent = virtue.name;

      btn.append(visual, label);

      btn.addEventListener('click', (e: MouseEvent) => {
        const prevAll = state.candles.every(Boolean);
        state.candles[idx] = !state.candles[idx];
        deps.saveState(state);
        renderCandles();
        renderMetrics();

        if (state.candles[idx]) {
          const allNow = state.candles.every(Boolean);
          if (allNow && !prevAll) {
            deps.audio.playFanfare(false);
            deps.feedback.showToast('일곱 성촉 완등! 스테인드글라스 성화가 최고 광휘로 빛납니다.');
            deps.feedback.triggerBlessingPopup('칠성촉 완등을 친히 윤허하노라');
            deps.canvas.burstParticles(window.innerWidth / 2, window.innerHeight / 2, 42);
          } else {
            deps.audio.playChime(587.33 + idx * 35, 0.85);
            deps.feedback.spawnPraise(
              `${virtue.name}의 빛 점등`,
              e.clientX || window.innerWidth / 2,
              e.clientY || window.innerHeight / 2,
            );
          }
        }
      });

      candleStage.appendChild(btn);
    });
  }

  lightAllBtn.addEventListener('click', () => {
    const allLit = state.candles.every(Boolean);
    state.candles = state.candles.map(() => !allLit);
    deps.saveState(state);
    renderCandles();
    renderMetrics();

    if (!allLit) {
      deps.audio.playFanfare(false);
      deps.feedback.showToast('일곱 성촉이 일제히 타오르며 제단 성화를 비춥니다!');
      deps.feedback.triggerBlessingPopup('칠성촉 완등을 친히 윤허하노라');
      deps.canvas.burstParticles(window.innerWidth / 2, window.innerHeight / 2, 42);
    } else {
      deps.feedback.showToast('모든 성촉을 정중히 껐습니다.');
    }
  });

  queryAll<HTMLButtonElement>('.offering-btn').forEach((btn) => {
    btn.addEventListener('click', (e: MouseEvent) => {
      const type = btn.dataset.offering;
      const praise = btn.dataset.praise ?? '봉헌 완료';
      if (!isOfferingType(type)) return;

      state.offerings[type] += 1;
      deps.saveState(state);
      renderMetrics();
      deps.audio.playChime(659.25, 0.9);
      const px = e.clientX || window.innerWidth / 2;
      const py = e.clientY || window.innerHeight / 2;
      deps.feedback.spawnPraise(`✦ ${praise}`, px, py, true);
      deps.canvas.burstParticles(px, py, 18);
    });
  });

  return {
    renderMetrics,
    renderCandles,
    areAllCandlesLit: () => allSevenCandlesLit,
  };
}
