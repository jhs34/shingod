import ascensionFrescoUrl from './images/ascension-fresco.webp';
import marbleBustUrl from './images/marble-bust.webp';
import oilIconUrl from './images/oil-icon.webp';
import realClassroomUrl from './images/real-classroom.webp';
import realThumbsupUrl from './images/real-thumbsup.webp';
import stainedGlassUrl from './images/stained-glass.webp';
import thumbsupCutoutUrl from './images/thumbsup-cutout.webp';
import type { AssetKey } from '../types/sanctum';

export const ASSETS: Readonly<Record<AssetKey, string>> = {
  ascensionFresco: ascensionFrescoUrl,
  oil: oilIconUrl,
  stainedGlass: stainedGlassUrl,
  bust: marbleBustUrl,
  realClassroom: realClassroomUrl,
  realThumbsup: realThumbsupUrl,
  thumbsupCutout: thumbsupCutoutUrl,
};

export function isAssetKey(value: string | undefined): value is AssetKey {
  return value !== undefined && Object.prototype.hasOwnProperty.call(ASSETS, value);
}

export function bindStaticAssets(root: ParentNode = document): void {
  root.querySelectorAll<HTMLImageElement>('img[data-asset]').forEach((img) => {
    const key = img.dataset.asset;
    if (isAssetKey(key)) {
      img.src = ASSETS[key];
    }
  });
}
