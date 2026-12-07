import type { CathedralAudioEngine } from '../audio/cathedralAudio';
import { isVowSeal } from '../state/storage';
import type { SanctumState, VowSeal } from '../types/sanctum';
import { getEl } from './dom';
import type { SanctumFeedback } from './feedback';

export interface ChronicleDeps {
  readonly state: SanctumState;
  readonly saveState: (state: SanctumState) => void;
  readonly audio: CathedralAudioEngine;
  readonly feedback: SanctumFeedback;
}

export interface ChronicleController {
  renderChronicles(): void;
}

export function initChronicle(deps: ChronicleDeps): ChronicleController {
  const { state } = deps;
  const chronicleList = getEl<HTMLUListElement>('chronicleList');
  const vowForm = getEl<HTMLFormElement>('vowForm');
  const devoteeNameInput = getEl<HTMLInputElement>('devoteeNameInput');
  const devoteeMessageInput = getEl<HTMLTextAreaElement>('devoteeMessageInput');

  function renderChronicles(): void {
    chronicleList.textContent = '';
    state.chronicles.forEach((entry) => {
      const li = document.createElement('li');
      li.className = 'chronicle-entry';

      const top = document.createElement('div');
      top.className = 'entry-top';

      const author = document.createElement('span');
      author.className = 'entry-author';
      author.textContent = entry.author;

      const meta = document.createElement('div');
      meta.className = 'entry-meta';

      const seal = document.createElement('span');
      seal.className = 'entry-seal';
      seal.textContent = entry.seal;

      const time = document.createElement('span');
      time.className = 'entry-time';
      time.textContent = entry.time;

      meta.append(seal, time);
      top.append(author, meta);

      const msg = document.createElement('p');
      msg.className = 'entry-message';
      msg.textContent = entry.message;

      li.append(top, msg);
      chronicleList.appendChild(li);
    });
  }

  vowForm.addEventListener('submit', (e: SubmitEvent) => {
    e.preventDefault();
    const author = devoteeNameInput.value.trim();
    const message = devoteeMessageInput.value.trim();
    const sealInput = vowForm.querySelector<HTMLInputElement>('input[name="vowSeal"]:checked');
    const seal: VowSeal = sealInput && isVowSeal(sealInput.value) ? sealInput.value : '경외';

    if (!author || !message) {
      deps.feedback.showToast('성명과 찬양 문구를 모두 정성껏 채워 주십시오.');
      if (!author) devoteeNameInput.focus();
      else devoteeMessageInput.focus();
      return;
    }

    const now = new Date();
    const formattedDate = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;

    state.chronicles.unshift({ author, seal, message, time: formattedDate });
    state.chronicles = state.chronicles.slice(0, 30);
    state.holderName = author.slice(0, 20);
    deps.saveState(state);
    renderChronicles();

    devoteeMessageInput.value = '';
    deps.audio.playChord();
    deps.feedback.triggerBlessingPopup(`${author}님의 서약을 윤허하노라`);
    deps.feedback.showToast('찬양 문구가 대성전 석판에 영구 각인되었습니다.');
  });

  return { renderChronicles };
}
