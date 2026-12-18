"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ExternalLink, Play, X } from "lucide-react";
import type { Upload } from "../lib/official";

type Series = { title: string; videos: Upload[] };

export function OfficialShelf({
  groups,
  cached,
}: {
  groups: Series[];
  cached: boolean;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [selection, select] = useState<{ series: Series; video: Upload }>();
  const video = selection?.video;
  return (
    <section className="official" aria-label="Episode resmi YouTube">
      <div className="official-head">
        <div>
          <h2>Episode resmi YouTube</h2>
          <p>
            Muse Indonesia &amp; Ani-One Indonesia
            {cached && " · Sebagian daftar memakai data cadangan"}
          </p>
        </div>
        {groups.length > 1 && (
          <div className="official-controls">
            {[-1, 1].map((direction) => (
              <button
                type="button"
                key={direction}
                aria-label={
                  direction < 0 ? "Seri sebelumnya" : "Seri berikutnya"
                }
                onClick={() =>
                  rail.current?.scrollBy({
                    left: direction * rail.current.clientWidth * 0.85,
                  })
                }
              >
                {direction < 0 ? (
                  <ChevronLeft size={19} />
                ) : (
                  <ChevronRight size={19} />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="official-rail" ref={rail}>
        {groups.map((series) => {
          const first = series.videos[0];
          return (
            <button
              type="button"
              className="official-card"
              key={first.id}
              onClick={() => {
                select({ series, video: first });
                dialog.current?.showModal();
              }}
            >
              <span className="official-cover">
                <Image
                  unoptimized
                  width={320}
                  height={180}
                  src={"https://i.ytimg.com/vi/" + first.id + "/mqdefault.jpg"}
                  alt=""
                />
                <span>
                  <Play size={14} fill="currentColor" /> {series.videos.length}{" "}
                  episode
                </span>
              </span>
              <strong>{series.title}</strong>
              <small>{first.channel}</small>
            </button>
          );
        })}
      </div>
      <dialog
        ref={dialog}
        className="official-dialog"
        aria-label="Pemutar YouTube"
        onClose={() => select(undefined)}
      >
        {selection && video && (
          <>
            <div className="official-head">
              <strong>{selection.series.title}</strong>
              <button
                type="button"
                aria-label="Tutup pemutar"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            <iframe
              key={video.id}
              title={video.title}
              src={
                "https://www.youtube.com/embed/" +
                video.id +
                "?playsinline=1&autoplay=1"
              }
              referrerPolicy="strict-origin-when-cross-origin"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
            <a
              className="official-out"
              href={"https://www.youtube.com/watch?v=" + video.id}
              target="_blank"
              rel="noopener noreferrer"
            >
              Buka di YouTube <ExternalLink size={16} />
            </a>
            <div className="official-episodes">
              {selection.series.videos.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === video.id}
                  onClick={() =>
                    select({ series: selection.series, video: item })
                  }
                >
                  {item.title}
                  <small>
                    {item.channel} ·{" "}
                    {new Date(item.published).toLocaleDateString("id-ID", {
                      timeZone: "Asia/Jakarta",
                    })}
                  </small>
                </button>
              ))}
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
