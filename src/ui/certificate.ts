import { ASSETS } from '../assets';
import type { CathedralAudioEngine } from '../audio/cathedralAudio';
import { getRankInfo, getTotalOfferings } from '../state/storage';
import type { SanctumState } from '../types/sanctum';
import { getEl, queryAll } from './dom';
import type { SanctumFeedback } from './feedback';

export interface CertificateDeps {
  readonly state: SanctumState;
  readonly saveState: (state: SanctumState) => void;
  readonly audio: CathedralAudioEngine;
  readonly feedback: SanctumFeedback;
}

export interface CertificateController {
  isCertDialogOpen(): boolean;
}

function escapeXml(str: string): string {
  return str.replace(/[<>&'"]/g, (ch) => {
    switch (ch) {
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '&':
        return '&amp;';
      case "'":
        return '&apos;';
      case '"':
        return '&quot;';
      default:
        return ch;
    }
  });
}

let cachedPortraitDataUri: string | null = null;

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode image blob as data URL.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

async function resolvePortraitDataUri(): Promise<string> {
  if (cachedPortraitDataUri) return cachedPortraitDataUri;
  if (ASSETS.oil.startsWith('data:')) {
    cachedPortraitDataUri = ASSETS.oil;
    return cachedPortraitDataUri;
  }
  try {
    const response = await fetch(ASSETS.oil);
    if (!response.ok) return ASSETS.oil;
    const blob = await response.blob();
    cachedPortraitDataUri = await blobToDataUrl(blob);
    return cachedPortraitDataUri;
  } catch {
    return ASSETS.oil;
  }
}

export function initCertificate(deps: CertificateDeps): CertificateController {
  const { state } = deps;

  const certDialog = getEl<HTMLDialogElement>('certDialog');
  const relicDialog = getEl<HTMLDialogElement>('relicDialog');
  const openCertBtn = getEl<HTMLButtonElement>('openCertBtn');
  const downloadCertBtn = getEl<HTMLButtonElement>('downloadCertBtn');
  const certHolderInput = getEl<HTMLInputElement>('certHolderInput');
  const certHolderPreview = getEl<HTMLElement>('certHolderPreview');
  const certRankPreview = getEl<HTMLElement>('certRankPreview');
  const certWorshipVal = getEl<HTMLElement>('certWorshipVal');
  const certOfferingVal = getEl<HTMLElement>('certOfferingVal');
  const certDateVal = getEl<HTMLElement>('certDateVal');

  function syncCertificateView(): void {
    const rankInfo = getRankInfo(state.worshipCount);
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateStr = `${year}. ${month}. ${day}`;
    const holder = certHolderInput.value.trim() || '경건한 신도';
    certHolderPreview.textContent = holder;
    certRankPreview.textContent = `${rankInfo.current.title} · ${rankInfo.current.sub}`;
    certWorshipVal.textContent = `${state.worshipCount.toLocaleString('ko-KR')}회`;
    certOfferingVal.textContent = `${getTotalOfferings(state).toLocaleString('ko-KR')}회`;
    certDateVal.textContent = dateStr;
  }

  openCertBtn.addEventListener('click', () => {
    certHolderInput.value = state.holderName;
    syncCertificateView();
    certDialog.showModal();
    deps.audio.playChime(587.33, 1.0);
  });

  certHolderInput.addEventListener('input', () => {
    state.holderName = certHolderInput.value.trim() || '경건한 신도';
    deps.saveState(state);
    syncCertificateView();
  });

  [certDialog, relicDialog].forEach((dlg) => {
    dlg.addEventListener('close', () => {
      dlg.returnValue = '';
    });
  });

  // Safari fallback for `<dialog closedby="any">`
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e: PointerEvent, dialog: HTMLDialogElement): boolean => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    queryAll<HTMLDialogElement>('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e: PointerEvent) => {
        pressedOutside = e.target === dialog && isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e: PointerEvent) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  }

  downloadCertBtn.addEventListener('click', async () => {
    syncCertificateView();
    const holderRaw = certHolderPreview.textContent ?? '경건한 신도';
    const holder = escapeXml(holderRaw);
    const rank = escapeXml(certRankPreview.textContent ?? '');
    const worship = escapeXml(certWorshipVal.textContent ?? '');
    const offering = escapeXml(certOfferingVal.textContent ?? '');
    const dateStr = escapeXml(certDateVal.textContent ?? '');
    const portraitHref = escapeXml(await resolvePortraitDataUri());

    const svgMarkup = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="680" viewBox="0 0 900 680">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1A1713"/>
      <stop offset="100%" stop-color="#0E0C0A"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#9A793E"/>
      <stop offset="50%" stop-color="#E6C782"/>
      <stop offset="100%" stop-color="#B9914C"/>
    </linearGradient>
    <clipPath id="portraitClip">
      <circle cx="450" cy="118" r="46"/>
    </clipPath>
  </defs>
  <rect width="900" height="680" fill="url(#bg)"/>
  <rect x="24" y="24" width="852" height="632" fill="none" stroke="url(#gold)" stroke-width="2"/>
  <rect x="36" y="36" width="828" height="608" fill="none" stroke="rgba(212,175,106,0.35)" stroke-width="1"/>
  <circle cx="450" cy="118" r="50" fill="none" stroke="url(#gold)" stroke-width="2"/>
  <image href="${portraitHref}" x="404" y="72" width="92" height="92" clip-path="url(#portraitClip)" preserveAspectRatio="xMidYMid slice"/>
  <text x="450" y="198" text-anchor="middle" fill="#D4AF6A" font-family="serif" font-size="13" letter-spacing="6">SANCTUM OF SHIN JUNYOUNG · OFFICIAL DECREE</text>
  <text x="450" y="248" text-anchor="middle" fill="#F2E9DC" font-family="serif" font-size="40" font-weight="bold" letter-spacing="10">공식 신도 임명장</text>
  <line x1="250" y1="274" x2="650" y2="274" stroke="url(#gold)" stroke-width="1"/>
  <text x="450" y="334" text-anchor="middle" fill="#D8CCB8" font-family="serif" font-size="22">성명: <tspan fill="#EBD094" font-weight="bold">${holder}</tspan></text>
  <text x="450" y="384" text-anchor="middle" fill="#D8CCB8" font-family="serif" font-size="19">위 사람은 시대의 광휘 신준영을 향한 변함없는 경외와</text>
  <text x="450" y="420" text-anchor="middle" fill="#D8CCB8" font-family="serif" font-size="19">지극한 신심을 증명하였기에 대성전의 이름으로</text>
  <text x="450" y="468" text-anchor="middle" fill="#EBD094" font-family="serif" font-size="24" font-weight="bold">「${rank}」</text>
  <text x="450" y="508" text-anchor="middle" fill="#D8CCB8" font-family="serif" font-size="19">의 영예로운 지위를 공식 수여하노라.</text>
  <text x="230" y="576" text-anchor="middle" fill="#A69884" font-family="serif" font-size="15">누적 경배: ${worship}</text>
  <text x="450" y="576" text-anchor="middle" fill="#A69884" font-family="serif" font-size="15">총 봉헌: ${offering}</text>
  <text x="670" y="576" text-anchor="middle" fill="#A69884" font-family="serif" font-size="15">발급일: ${dateStr}</text>
  <g transform="translate(742, 520) rotate(-6)">
    <rect x="0" y="0" width="76" height="76" rx="6" fill="rgba(182,57,42,0.16)" stroke="#B6392A" stroke-width="2.5"/>
    <text x="38" y="34" text-anchor="middle" fill="#D45748" font-family="serif" font-size="16" font-weight="bold">신준영</text>
    <text x="38" y="56" text-anchor="middle" fill="#D45748" font-family="serif" font-size="15" font-weight="bold">대성전</text>
  </g>
</svg>`;

    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `신준영_대성전_임명장_${holderRaw}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    deps.feedback.showToast('신준영 어진이 담긴 공식 신도 임명장(SVG)을 저장했습니다.');
  });

  return {
    isCertDialogOpen: () => certDialog.open,
  };
}
