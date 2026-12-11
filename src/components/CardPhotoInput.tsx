"use client";

import { useRef, useState, useTransition } from "react";
import { useData } from "./DataProvider";

const MAX_W = 360;

/** Shrinks a picked image to a small JPEG in the browser, cropped to card proportions. */
async function toCardJpeg(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error("That file couldn't be read as an image."));
      i.src = url;
    });
    const ratio = 1.586;
    let sw = img.naturalWidth;
    let sh = sw / ratio;
    if (sh > img.naturalHeight) {
      sh = img.naturalHeight;
      sw = sh * ratio;
    }
    const sx = (img.naturalWidth - sw) / 2;
    const sy = (img.naturalHeight - sh) / 2;
    const w = Math.min(MAX_W, Math.round(sw));
    const h = Math.round(w / ratio);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function CardPhotoInput({ userCardId, hasImage }: { userCardId: number; hasImage: boolean }) {
  const { repo, reload } = useData();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const save = (image_data: string | null) =>
    start(async () => {
      try {
        await repo.updateCard(userCardId, { image_data });
        await reload();
        setError(null);
      } catch (e) {
        const msg = (e as Error).message;
        setError(
          /image_data/.test(msg)
            ? "Card pictures need a one-time database update: run supabase/migrations/003_card_images.sql in Supabase."
            : msg,
        );
      }
    });

  return (
    <div style={{ marginBottom: 12 }}>
      <label style={{ marginBottom: 6 }}>Card picture</label>
      <div className="inline">
        <input
          ref={input}
          type="file"
          accept="image/*"
          disabled={pending}
          style={{ width: "auto", flex: 1 }}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try {
              save(await toCardJpeg(f));
            } catch (err) {
              setError((err as Error).message);
            }
            if (input.current) input.current.value = "";
          }}
        />
        {hasImage && (
          <button type="button" className="danger" disabled={pending} onClick={() => save(null)}>
            Remove picture
          </button>
        )}
      </div>
      <small>Use a photo that doesn&apos;t show your card number. It&apos;s cropped to card shape and saved with your account.</small>
      {error && <div className="alert err" style={{ marginTop: 8 }}>{error}</div>}
    </div>
  );
}
