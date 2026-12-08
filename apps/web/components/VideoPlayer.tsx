"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Hls from "hls.js";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  Server,
  AlertCircle,
  Loader2,
  Check,
  ExternalLink,
} from "lucide-react";
import { getServerStream, type EpisodeQualityServer, type Source } from "../lib/api";

interface VideoPlayerProps {
  streamUrl: string | null;
  directUrl?: string | null;
  format?: "mp4" | "hls" | "embed" | "unknown";
  title?: string;
  source?: Source;
  servers?: EpisodeQualityServer[];
  onServerChange?: (serverId: string, quality: string) => void;
}

export function VideoPlayer({
  streamUrl,
  directUrl,
  title = "Video Player",
  source = "otakudesu",
  servers = [],
}: VideoPlayerProps) {
  const initialMode = directUrl ? "direct" : streamUrl ? "embed" : "none";
  const [playerMode, setPlayerMode] = useState<"direct" | "embed" | "none">(initialMode);

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const autoFallbackAttempted = useRef(false);

  const [activeDirectUrl, setActiveDirectUrl] = useState<string | null>(directUrl ?? null);
  const [activeEmbedUrl, setActiveEmbedUrl] = useState<string | null>(streamUrl ?? null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [bufferedPercent, setBufferedPercent] = useState(0);

  const [activeServerId, setActiveServerId] = useState<string | null>(null);
  const [isSwitchingServer, setIsSwitchingServer] = useState(false);
  const [showServerMenu, setShowServerMenu] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);

  useEffect(() => {
    autoFallbackAttempted.current = false;
    setActiveDirectUrl(directUrl ?? null);
    setActiveEmbedUrl(streamUrl ?? null);
    setPlayerError(null);
    if (directUrl) {
      setPlayerMode("direct");
    } else if (streamUrl) {
      setPlayerMode("embed");
    } else {
      setPlayerMode("none");
    }
  }, [directUrl, streamUrl]);

  const formatTime = (secs: number) => {
    if (!Number.isFinite(secs) || secs < 0) return "00:00";
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = Math.floor(secs % 60);
    const mm = m < 10 ? `0${m}` : `${m}`;
    const ss = s < 10 ? `0${s}` : `${s}`;
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  };

  const handleSelectServer = useCallback(
    async (serverId: string) => {
      try {
        setIsSwitchingServer(true);
        setActiveServerId(serverId);
        setShowServerMenu(false);
        setPlayerError(null);

        const res = await getServerStream(source, serverId);
        if (res.data?.url) {
          setActiveEmbedUrl(res.data.url);
          if (res.data.directUrl) {
            setActiveDirectUrl(res.data.directUrl);
            setPlayerMode("direct");
          } else {
            setActiveDirectUrl(null);
            setPlayerMode("embed");
          }
        } else {
          setPlayerError(
            "Server yang dipilih tidak menyediakan tautan video valid. Coba server lain.",
          );
        }
      } catch {
        setPlayerError("Gagal menghubungkan ke server cadangan. Coba server lain.");
      } finally {
        setIsSwitchingServer(false);
      }
    },
    [source],
  );

  const tryAutoMirrorFallback = useCallback((): boolean => {
    if (autoFallbackAttempted.current || servers.length === 0) return false;
    const candidates = servers
      .flatMap((q) => {
        const qScore = /720/i.test(q.quality) ? 30 : /480/i.test(q.quality) ? 20 : 10;
        return q.serverList.map((srv) => {
          const name = srv.title.toLowerCase();
          const hostScore = name.includes("filedon")
            ? 100
            : name.includes("odstream")
              ? 70
              : 0;
          return { srv, score: hostScore + qScore };
        });
      })
      .filter((c) => c.srv.serverId && c.srv.serverId !== activeServerId)
      .sort((a, b) => b.score - a.score);

    const best = candidates[0];
    if (!best) return false;
    autoFallbackAttempted.current = true;
    void handleSelectServer(best.srv.serverId);
    return true;
  }, [activeServerId, handleSelectServer, servers]);

  const initPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video || !activeDirectUrl) return;

    setIsLoading(true);
    setPlayerError(null);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const isHls = activeDirectUrl.includes(".m3u8");

    if (isHls) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        });
        hls.loadSource(activeDirectUrl);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          setIsLoading(false);
        });
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                hls.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                hls.recoverMediaError();
                break;
              default:
                hls.destroy();
                if (!tryAutoMirrorFallback()) {
                  setPlayerError(
                    "Aliran HLS gagal dimuat. Ganti ke server lain atau mode embed.",
                  );
                }
                break;
            }
          }
        });
        hlsRef.current = hls;
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = activeDirectUrl;
      }
    } else {
      video.src = activeDirectUrl;
      video.load();
    }
  }, [activeDirectUrl, tryAutoMirrorFallback]);

  useEffect(() => {
    if (playerMode === "direct" && activeDirectUrl) {
      initPlayback();
    }
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [playerMode, activeDirectUrl, initPlayback]);

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      setIsLoading(false);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (videoRef.current.buffered.length > 0 && videoRef.current.duration > 0) {
        const bufferedEnd = videoRef.current.buffered.end(videoRef.current.buffered.length - 1);
        setBufferedPercent((bufferedEnd / videoRef.current.duration) * 100);
      }
    }
  };

  const handleVideoError = () => {
    setIsLoading(false);
    setIsPlaying(false);
    if (tryAutoMirrorFallback()) {
      return;
    }
    setPlayerError(
      "Video tidak dapat diputar langsung karena batas akses CDN. Coba pilih server lain atau buka mode embed.",
    );
  };

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {
        setIsPlaying(false);
      });
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, []);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = Number(e.target.value);
    setCurrentTime(targetTime);
    if (videoRef.current) {
      videoRef.current.currentTime = targetTime;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
    }
  };

  const toggleMute = useCallback(() => {
    if (videoRef.current) {
      const nextMuted = !isMuted;
      setIsMuted(nextMuted);
      videoRef.current.muted = nextMuted;
      if (!nextMuted && volume === 0) {
        setVolume(0.5);
        videoRef.current.volume = 0.5;
      }
    }
  }, [isMuted, volume]);

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSettingsMenu(false);
  };

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)) return;

      if (e.key === " " || e.key === "k") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (videoRef.current) {
          videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 5);
        }
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (videoRef.current) {
          videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + 5);
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setVolume((v) => {
          const nv = Math.min(1, v + 0.1);
          if (videoRef.current) videoRef.current.volume = nv;
          return nv;
        });
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setVolume((v) => {
          const nv = Math.max(0, v - 0.1);
          if (videoRef.current) videoRef.current.volume = nv;
          return nv;
        });
      } else if (e.key === "f") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === "m") {
        e.preventDefault();
        toggleMute();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [duration, toggleFullscreen, toggleMute, togglePlay]);

  const handleRetry = () => {
    setPlayerError(null);
    if (playerMode === "direct") {
      initPlayback();
    } else {
      const current = activeEmbedUrl;
      setActiveEmbedUrl(null);
      setTimeout(() => setActiveEmbedUrl(current), 100);
    }
  };

  const isIframeHostileEmbed =
    playerMode === "embed" &&
    Boolean(activeEmbedUrl && /upbolt\.to|desustream\./i.test(activeEmbedUrl));

  return (
    <div className="space-y-3">
      {/* Main Theater Container */}
      <div
        ref={containerRef}
        className="group relative aspect-video w-full select-none overflow-hidden border-2 border-frame bg-black"
      >
        {/* DIRECT MP4 / HLS MODE */}
        {playerMode === "direct" && activeDirectUrl && !playerError && (
          <div className="relative h-full w-full">
            <video
              ref={videoRef}
              className="h-full w-full cursor-pointer object-contain"
              playsInline
              preload="metadata"
              onClick={togglePlay}
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onWaiting={() => setIsLoading(true)}
              onPlaying={() => {
                setIsLoading(false);
                setIsPlaying(true);
              }}
              onPause={() => setIsPlaying(false)}
              onError={handleVideoError}
            />

            {!isPlaying && !isLoading && (
              <div
                onClick={togglePlay}
                className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/40"
              >
                <div className="grid h-16 w-16 place-items-center rounded-control bg-accent text-accent-ink transition-colors hover:bg-accent-hover sm:h-20 sm:w-20">
                  <Play className="ml-1 h-8 w-8 fill-current sm:h-10 sm:w-10" aria-hidden="true" />
                </div>
              </div>
            )}

            {isLoading && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/60">
                <div className="flex flex-col items-center gap-2 rounded-control border border-frame bg-paper-2 px-5 py-3.5">
                  <Loader2 className="h-7 w-7 animate-spin text-accent-text" aria-hidden="true" />
                  <span className="text-xs font-medium text-ink">
                    Memuat aliran video…
                  </span>
                </div>
              </div>
            )}

            {/* Custom Bottom Controls Bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/85 to-transparent p-3.5 opacity-0 transition-opacity duration-200 focus-within:opacity-100 group-hover:opacity-100 sm:p-4">
              <div className="relative mb-3 flex items-center">
                <div
                  className="pointer-events-none absolute h-1.5 bg-muted/40"
                  style={{ width: `${bufferedPercent}%` }}
                />
                <input
                  type="range"
                  aria-label="Posisi pemutaran video"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeek}
                  className="relative z-10 h-1.5 w-full cursor-pointer appearance-none bg-line/80 accent-accent outline-none"
                />
              </div>

              <div className="flex items-center justify-between text-ink">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="grid h-9 w-9 place-items-center rounded-control bg-accent text-accent-ink transition-colors hover:bg-accent-hover"
                    title={isPlaying ? "Pause (Space)" : "Play (Space)"}
                    aria-label={isPlaying ? "Jeda" : "Putar"}
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="p-1.5 text-muted transition-colors hover:text-ink"
                      title={isMuted ? "Unmute (M)" : "Mute (M)"}
                      aria-label={isMuted ? "Bunyikan suara" : "Bisukan suara"}
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="h-5 w-5 text-accent-text" aria-hidden="true" />
                      ) : (
                        <Volume2 className="h-5 w-5" aria-hidden="true" />
                      )}
                    </button>
                    <input
                      type="range"
                      aria-label="Volume"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="h-1 w-16 cursor-pointer appearance-none bg-line accent-accent"
                    />
                  </div>

                  <div className="text-xs font-medium tabular-nums text-muted">
                    <span className="text-ink">{formatTime(currentTime)}</span>
                    <span className="mx-1 text-muted">/</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                      aria-label="Kecepatan pemutaran"
                      className="min-h-[34px] rounded-control border border-control bg-paper-2 px-2.5 text-xs text-ink tabular-nums transition-colors hover:border-ink"
                    >
                      {playbackSpeed}x
                    </button>
                    {showSettingsMenu && (
                      <div className="absolute bottom-10 right-0 z-50 flex w-28 flex-col gap-1 rounded-control border border-frame bg-paper-2 p-2">
                        <span className="px-2 py-1 text-xs text-muted">Kecepatan</span>
                        {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => handleSpeedChange(s)}
                            className={`flex min-h-[32px] items-center justify-between rounded-control px-2 text-xs tabular-nums transition-colors ${
                              playbackSpeed === s
                                ? "bg-accent text-accent-ink"
                                : "text-muted hover:bg-paper-3 hover:text-ink"
                            }`}
                          >
                            <span>{s}x</span>
                            {playbackSpeed === s && <Check className="h-3 w-3" aria-hidden="true" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="p-1.5 text-muted transition-colors hover:text-ink"
                    title="Layar Penuh (F)"
                    aria-label={isFullscreen ? "Keluar layar penuh" : "Layar penuh"}
                  >
                    {isFullscreen ? (
                      <Minimize className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Maximize className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* EMBED IFRAME MODE */}
        {playerMode === "embed" && activeEmbedUrl && !playerError && (
          <iframe
            src={activeEmbedUrl}
            title={title}
            className="h-full w-full border-0"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        )}

        {/* ERROR OVERLAY */}
        {playerError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto bg-paper/95 p-4 text-center sm:p-6">
            <AlertCircle className="mb-2 h-6 w-6 text-accent-text sm:mb-3 sm:h-8 sm:w-8" aria-hidden="true" />
            <h4 className="font-display text-lg leading-snug text-ink sm:text-2xl">
              Video tidak dapat diputar langsung
            </h4>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-muted sm:mt-2 sm:text-sm">
              {playerError}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:mt-6 sm:gap-3">
              {activeEmbedUrl && playerMode === "direct" && (
                <button
                  type="button"
                  onClick={() => {
                    setPlayerError(null);
                    setPlayerMode("embed");
                  }}
                  className="btn btn-primary btn-sm"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Gunakan mode embed</span>
                </button>
              )}

              <button type="button" onClick={handleRetry} className="btn btn-ghost btn-sm">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Coba ulang</span>
              </button>

              {servers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowServerMenu(true)}
                  className="btn btn-ghost btn-sm"
                >
                  <Server className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pilih server</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* NO STREAM AVAILABLE */}
        {playerMode === "none" && !playerError && (
          <div className="flex h-full w-full flex-col items-center justify-center bg-paper-2 p-6 text-center">
            <Server className="mb-3 h-7 w-7 text-accent-text" aria-hidden="true" />
            <h4 className="font-display text-xl text-ink">
              Aliran streaming belum tersedia
            </h4>
            <p className="mt-1 max-w-sm text-sm text-muted">
              Gunakan tautan unduhan di bawah jika tersedia untuk episode ini.
            </p>
          </div>
        )}
      </div>

      {/* External tab escape hatch when third-party embed blocks iframe */}
      {isIframeHostileEmbed && activeEmbedUrl && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-frame bg-paper-2 px-4 py-3 text-sm">
          <p className="text-muted">
            Jika pemutar tidak tampil di dalam halaman karena batasan penyedia eksternal, buka
            langsung di tab baru.
          </p>
          <a
            href={activeEmbedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm shrink-0"
          >
            <span>Buka pemutar di tab baru</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}

      {/* Control Actions & Server Mirror Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-line bg-paper-2 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Mode pemutar:</span>
          <span className={`tag ${playerMode === "direct" ? "tag--accent" : "tag--signal"}`}>
            {playerMode === "direct" ? "HTML5 direct" : "Embed"}
          </span>

          {activeEmbedUrl && activeDirectUrl && (
            <button
              type="button"
              onClick={() => {
                setPlayerError(null);
                setPlayerMode(playerMode === "direct" ? "embed" : "direct");
              }}
              className="btn btn-sm btn-ghost"
            >
              Ganti ke {playerMode === "direct" ? "Embed" : "Direct"}
            </button>
          )}

          <button
            type="button"
            onClick={handleRetry}
            className="grid h-10 w-10 place-items-center rounded-control border border-control text-ink transition-colors hover:border-ink"
            title="Muat ulang video"
            aria-label="Muat ulang video"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {servers.length > 0 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowServerMenu(!showServerMenu)}
              disabled={isSwitchingServer}
              className="btn btn-primary btn-sm"
            >
              {isSwitchingServer ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Server className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Cadangan pemutar ({servers.length})</span>
            </button>

            {showServerMenu && (
              <div className="absolute bottom-12 right-0 z-50 max-h-96 w-72 overflow-y-auto rounded-control border border-frame bg-paper-2 p-4 sm:w-80">
                <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
                  <h5 className="text-sm font-medium text-ink">Pilih kualitas & mirror</h5>
                  <button
                    type="button"
                    onClick={() => setShowServerMenu(false)}
                    className="text-xs text-muted transition-colors hover:text-ink"
                  >
                    Tutup
                  </button>
                </div>

                <div className="space-y-3">
                  {servers.map((q) => (
                    <div key={q.quality} className="space-y-1.5">
                      <span className="text-xs font-medium text-accent-text">{q.quality}</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {q.serverList.map((srv) => {
                          const isCurrent = activeServerId === srv.serverId;
                          return (
                            <button
                              key={srv.serverId}
                              type="button"
                              onClick={() => handleSelectServer(srv.serverId)}
                              className={`truncate rounded-control border px-2.5 py-1.5 text-left text-xs transition-colors ${
                                isCurrent
                                  ? "border-accent bg-accent text-accent-ink"
                                  : "border-line text-muted hover:border-control hover:text-ink"
                              }`}
                            >
                              {srv.title}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
