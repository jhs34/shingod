import type { CathedralAudioEngine } from '../audio/cathedralAudio';
import { queryAll } from './dom';

export function initCanonTabs(audio: CathedralAudioEngine): void {
  const tabs = queryAll<HTMLButtonElement>('.canon-tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        const panelId = t.getAttribute('aria-controls');
        if (panelId) {
          const panel = document.getElementById(panelId);
          if (panel) panel.hidden = !active;
        }
      });
      audio.playChime(493.88, 0.7);
    });
  });
}
