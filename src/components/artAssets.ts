import { useEffect, useState } from 'react';
import sheruStage1Img from '../assets/images/sheru_stage1_poor_1797148017394.jpg';
import sheruStage3Img from '../assets/images/sheru_stage3_businessman_1797148019933.jpg';
import sheruStage5Img from '../assets/images/sheru_stage5_emperor_1797148018957.jpg';
import baghaRivalImg from '../assets/images/bagha_bhai_rival_1797148019373.jpg';
import bgStage1Img from '../assets/images/bg_stage1_footpath_1797148023037.jpg';
import bgStage5Img from '../assets/images/bg_stage5_empire_1797148021468.jpg';

export const ART_ASSETS = {
  sheruPoor: sheruStage1Img,
  sheruBusinessman: sheruStage3Img,
  sheruEmperor: sheruStage5Img,
  baghaRival: baghaRivalImg,
  bgFootpath: bgStage1Img,
  bgEmpire: bgStage5Img,
};

export function getSheruPortraitForTier(tierIndex: number): string {
  if (tierIndex <= 1) return ART_ASSETS.sheruPoor;
  if (tierIndex <= 3) return ART_ASSETS.sheruBusinessman;
  return ART_ASSETS.sheruEmperor;
}

const cutoutCache = new Map<string, string>();

/**
 * Removes ONLY the outer pure-black studio background connected to the image edges
 * using a fast border BFS flood fill, preserving dark clothing and shadows inside Sheru's silhouette.
 */
export function useCutoutPortrait(src: string): string {
  const [processed, setProcessed] = useState<string>(() => cutoutCache.get(src) || src);

  useEffect(() => {
    if (cutoutCache.has(src)) {
      setProcessed(cutoutCache.get(src)!);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        // Downscale modestly for fast processing & crisp display
        const maxDim = 540;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        const visited = new Uint8Array(w * h);
        const isBg = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isDarkStudio = (idx: number, y: number) => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const floorBoost = y > h * 0.86 ? 16 : 0;
          return r < 24 + floorBoost && g < 24 + floorBoost && b < 28 + floorBoost && Math.abs(r - b) < 18;
        };

        const pushIfDark = (x: number, y: number) => {
          const idx = y * w + x;
          if (!visited[idx] && isDarkStudio(idx, y)) {
            visited[idx] = 1;
            isBg[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          pushIfDark(x, 0);
          pushIfDark(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          pushIfDark(0, y);
          pushIfDark(w - 1, y);
        }

        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;
          if (x > 0) pushIfDark(x - 1, y);
          if (x < w - 1) pushIfDark(x + 1, y);
          if (y > 0) pushIfDark(x, y - 1);
          if (y < h - 1) pushIfDark(x, y + 1);
        }

        // Apply alpha=0 to exterior background and soft feather to immediate neighbors
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = y * w + x;
            const p = idx * 4;
            if (isBg[idx]) {
              data[p + 3] = 0;
            } else {
              const adjBg =
                (x > 0 && isBg[idx - 1]) ||
                (x < w - 1 && isBg[idx + 1]) ||
                (y > 0 && isBg[idx - w]) ||
                (y < h - 1 && isBg[idx + w]);
              if (adjBg) {
                const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
                if (lum < 48) {
                  data[p + 3] = Math.round((lum / 48) * 190);
                }
              }
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const outUrl = canvas.toDataURL('image/png');
        cutoutCache.set(src, outUrl);
        if (!cancelled) setProcessed(outUrl);
      } catch {
        // Fallback to original if canvas tainted
      }
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  return processed;
}
