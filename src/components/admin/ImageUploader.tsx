"use client";

import { useRef, useState } from "react";

const MAX = 10 * 1024 * 1024;

type Pending = { key: string; name: string; progress: number; error?: string };

export async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? `Request failed (${res.status})`);
  return json;
}

/** Upload straight to storage via a signed URL, with progress. */
function put(signedUrl: string, file: File, onProgress: (p: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", signedUrl);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("Upload failed (network)"));
    const form = new FormData();
    form.append("cacheControl", "31536000");
    form.append("", file);
    xhr.send(form);
  });
}

/**
 * Multi-photo uploader (PNG/JPEG, signed direct upload, signature check, reorder, remove).
 * Shared by prizes and winners; each passes its own three endpoints:
 *   uploadUrl: {...uploadBody, type, size} -> {path, signedUrl}; verify: {path} -> {url}; remove: {url}.
 */
export function ImageUploader({
  images,
  setImages,
  saved,
  endpoints,
  uploadBody,
  onBusy,
  coverLabel = "Cover",
}: {
  images: string[];
  setImages: (fn: (prev: string[]) => string[]) => void;
  saved: Set<string>;
  endpoints: { uploadUrl: string; verify: string; remove: string };
  uploadBody: Record<string, unknown>;
  onBusy?: (busy: boolean) => void;
  coverLabel?: string;
}) {
  const [pending, setPendingRaw] = useState<Pending[]>([]);
  const [drag, setDrag] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const setPending = (fn: (p: Pending[]) => Pending[]) =>
    setPendingRaw((p) => {
      const next = fn(p);
      onBusy?.(next.some((x) => !x.error));
      return next;
    });

  function addFiles(list: FileList | File[]) {
    for (const file of Array.from(list)) {
      const key = crypto.randomUUID();
      const bad = !["image/png", "image/jpeg"].includes(file.type) ? "Only PNG or JPEG" : file.size > MAX ? "Over 10 MB" : null;
      setPending((p) => [...p, { key, name: file.name, progress: 0, error: bad ?? undefined }]);
      if (bad) continue;
      const upd = (patch: Partial<Pending>) => setPending((p) => p.map((x) => (x.key === key ? { ...x, ...patch } : x)));
      (async () => {
        try {
          const { path, signedUrl } = await post(endpoints.uploadUrl, { ...uploadBody, type: file.type, size: file.size });
          await put(signedUrl, file, (progress) => upd({ progress }));
          const { url } = await post(endpoints.verify, { path });
          setImages((p) => [...p, url]);
          setPending((p) => p.filter((x) => x.key !== key));
        } catch (e) {
          upd({ error: e instanceof Error ? e.message : String(e) });
        }
      })();
    }
  }

  function removeImage(url: string) {
    setImages((p) => p.filter((u) => u !== url));
    // Unsaved uploads are deleted now; saved photos are deleted from storage when the record is saved.
    if (!saved.has(url)) post(endpoints.remove, { url }).catch(() => {});
  }

  function move(from: number, to: number) {
    setImages((p) => {
      if (to < 0 || to >= p.length) return p;
      const next = [...p];
      const [x] = next.splice(from, 1);
      next.splice(to, 0, x);
      return next;
    });
  }

  return (
    <>
      <div
        onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDrag(true); } }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); } }}
        onClick={() => fileRef.current?.click()}
        className={`cursor-pointer border-2 border-dashed p-8 text-center font-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${drag ? "border-ink bg-ink/5" : "border-rule text-ink-muted hover:border-ink"}`}
      >
        Drop photos here or click to choose
        <input ref={fileRef} type="file" accept="image/png,image/jpeg" multiple hidden onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
      </div>

      {pending.length ? (
        <ul className="mt-3 flex flex-col gap-2">
          {pending.map((p) => (
            <li key={p.key} className="font-mono text-[11px]">
              <div className="flex justify-between gap-3"><span className="truncate">{p.name}</span>
                {p.error ? <button type="button" className="text-signal" onClick={() => setPending((x) => x.filter((y) => y.key !== p.key))}>{p.error} ✕</button> : <span>{p.progress}%</span>}
              </div>
              {p.error ? null : <div className="mt-1 h-1 bg-rule"><div className="h-1 bg-ink transition-all" style={{ width: `${p.progress}%` }} /></div>}
            </li>
          ))}
        </ul>
      ) : null}

      {images.length ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
          {images.map((url, i) => (
            <li
              key={url}
              draggable
              onDragStart={() => setDragIdx(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); e.stopPropagation(); if (dragIdx !== null) move(dragIdx, i); setDragIdx(null); }}
              className={`border ${i === 0 ? "border-ink border-2" : "border-rule"} bg-paper`}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-rule/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-full w-full object-cover" draggable={false} />
                {i === 0 ? <span className="absolute left-2 top-2 bg-ink px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] text-paper">{coverLabel}</span> : null}
              </div>
              <div className="flex items-center justify-between gap-1 p-2 font-mono text-[10px] uppercase">
                <span className="flex gap-1">
                  <button type="button" aria-label="Move left" disabled={i === 0} onClick={() => move(i, i - 1)} className="border border-rule px-2 disabled:opacity-30">←</button>
                  <button type="button" aria-label="Move right" disabled={i === images.length - 1} onClick={() => move(i, i + 1)} className="border border-rule px-2 disabled:opacity-30">→</button>
                  {i > 0 ? <button type="button" onClick={() => move(i, 0)} className="border border-rule px-2">{coverLabel}</button> : null}
                </span>
                <button type="button" onClick={() => removeImage(url)} className="text-signal">Remove</button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}
