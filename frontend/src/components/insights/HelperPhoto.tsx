"use client";

import { useState, useTransition } from "react";
import { uploadPhoto } from "@/app/team/insights/actions";

// A photo added here is shown first. Otherwise the one uploaded to the form,
// which sits privately in the owner's Drive and only loads in a browser signed
// in to a Google account that can open it.
export function HelperPhoto({ helper, value, added, name }: { helper: string; value: string; added?: number; name: string }) {
  const [version, setVersion] = useState(added);
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, startSaving] = useTransition();

  const link = value.split(",")[0].trim();
  const id = link.match(/^https:\/\/drive\.google\.com\/(?:.*[?&]id=|file\/d\/)([\w-]+)/)?.[1];
  const drive = id ? `https://drive.google.com/thumbnail?id=${id}&sz=w480` : link.startsWith("data:image/") ? link : "";
  const src = version ? `/team/insights/photo/${helper}?v=${version}` : drive;

  const choose = (file?: File) =>
    file &&
    startSaving(async () => {
      setMessage("");
      try {
        const form = new FormData();
        form.set("helper", helper);
        form.set("photo", await shrink(file));
        const reply = await uploadPhoto(form);
        if (!reply.ok) return setMessage(reply.message ?? "The photo wasn’t saved.");
        setVersion(Date.now());
        setFailed(false);
      } catch {
        setMessage("The photo wasn’t saved. Try a JPG or PNG.");
      }
    });

  return (
    <div className="mt-4 flex flex-wrap items-end gap-4">
      {src && !failed && (
        // A plain img: the browser has to fetch it itself, with its own sign-ins
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`Photo of ${name}`} onError={() => setFailed(true)} className="h-48 w-48 rounded-3xl bg-lilac object-cover" />
      )}
      <div className="space-y-2">
        {failed && (
          <p className="max-w-sm text-ink-muted">
            The photo didn’t load from Google Drive.{" "}
            <a href={link} target="_blank" rel="noreferrer" className="text-link font-semibold text-purple">
              Open it there
            </a>
            , or add it here.
          </p>
        )}
        <label className="btn btn-secondary min-h-[2.75rem] cursor-pointer px-5 py-2">
          {saving ? "Saving…" : src && !failed ? "Change photo" : "Add photo"}
          <input type="file" accept="image/*" className="sr-only" disabled={saving} onChange={(e) => choose(e.target.files?.[0])} />
        </label>
        {message && (
          <p role="alert" className="text-marigold-ink">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

// Phone photos are far bigger than needed, so send a small copy
async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 640 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no image"))), "image/jpeg", 0.85),
  );
}
