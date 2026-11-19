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
  Settings,
  AlertCircle,
  ExternalLink,
  Loader2,
  Check,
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
  format = "unknown",
  title = "Video Player",
  source = "otakudesu",
  servers = [],
}: VideoPlayerProps) {
  // Determine initial mode: prefer direct if available, else embed
  const initialMode = directUrl ? "direct" : streamUrl ? "embed" : "none";
  const [playerMode, setPlayerMode] = useState<"direct" | "embed" | "none">(initialMode);

  // Video playback states
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);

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

  // Server selection states
  const [activeServerId, setActiveServerId] = useState<string | null>(null);
  const [isSwitchingServer, setIsSwitchingServer] = useState(false);
  const [showServerMenu, setShowServerMenu] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);

  // Sync state when props change
  useEffect(() => {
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

  // Format time (seconds to mm:ss or hh:mm:ss)
  const formatTime = (secs: number) => {
    if (!Number.isFinite(secs) || secs < 0) return "00:00";
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = Math.floor(secs % 60);
    const mm = m < 10 ? `0${m}` : `${m}`;
    const ss = s < 10 ? `0${s}` : `${s}`;
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  };

  // Initialize or re-attach video playback
  const initPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video || !activeDirectUrl) return;

    setIsLoading(true);
    setPlayerError(null);

    // Destroy existing HLS instance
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
                setPlayerError("Gagal memuat HLS stream. Silakan beralih ke Embed Player atau ganti server.");
                break;
            }
          }
        });
        hlsRef.current = hls;
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        // Native Safari HLS
        video.src = activeDirectUrl;
      }
    } else {
      // Standard Direct MP4
      video.src = activeDirectUrl;
      video.load();
    }
  }, [activeDirectUrl]);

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

  // Video event handlers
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
    setPlayerError(
      "Gagal memutar video secara langsung (kebijakan CORS / link kedaluwarsa). Silakan klik 'Beralih ke Embed Player' untuk menonton secara normal."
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

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't interfere with form typing
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement).tagName)) return;

      if (e.key === " " || e.key === "k") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (videoRef.current) videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 5);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (videoRef.current) videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + 5);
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

  // Switch mirror server via BFF
  const handleSelectServer = async (serverId: string) => {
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
        setPlayerError("Server yang dipilih tidak menyediakan link video yang valid. Coba server lain.");
      }
    } catch {
      setPlayerError("Gagal menghubungkan ke server mirror. Coba server lain.");
    } finally {
      setIsSwitchingServer(false);
    }
  };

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

  return (
    <div className="space-y-3">
      {/* Main Theater Container */}
      <div
        ref={containerRef}
        className="group relative aspect-video w-full overflow-hidden border border-line bg-black shadow-[0_24px_60px_rgba(0,0,0,0.85)] select-none"
      >
        {/* DIRECT MP4 / HLS MODE */}
        {playerMode === "direct" && activeDirectUrl && !playerError && (
          <div className="relative h-full w-full">
            <video
              ref={videoRef}
              className="h-full w-full object-contain cursor-pointer"
              playsInline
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

            {/* Centered Play Button when Paused */}
            {!isPlaying && !isLoading && (
              <div
                onClick={togglePlay}
                className="absolute inset-0 flex items-center justify-center bg-black/35 cursor-pointer"
              >
                <div className="grid h-20 w-20 place-items-center border-2 border-paper bg-accent text-ink shadow-sticker-paper transition-transform hover:scale-105 active:scale-95">
                  <Play className="h-10 w-10 fill-ink ml-1" />
                </div>
              </div>
            )}

            {/* Loading Spinner */}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 pointer-events-none">
                <div className="flex flex-col items-center gap-2 border border-line bg-ink-2 px-5 py-3.5">
                  <Loader2 className="h-8 w-8 animate-spin text-accent" />
                  <span className="text-xs font-extrabold uppercase tracking-widest text-paper">
                    Memuat Aliran Video...
                  </span>
                </div>
              </div>
            )}

            {/* Custom Bottom Controls Bar */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/85 to-transparent p-3.5 sm:p-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
              {/* Progress Scrubber */}
              <div className="relative mb-3 flex items-center">
                {/* Buffered bar */}
                <div
                  className="absolute h-1.5 bg-muted/40 pointer-events-none"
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

              {/* Controls Row */}
              <div className="flex items-center justify-between text-paper">
                <div className="flex items-center gap-3">
                  {/* Play/Pause */}
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="grid h-9 w-9 place-items-center border border-accent bg-accent text-ink transition-colors hover:bg-accent-hover"
                    title={isPlaying ? "Pause (Space)" : "Play (Space)"}
                    aria-label={isPlaying ? "Jeda" : "Putar"}
                  >
                    {isPlaying ? <Pause className="h-4 w-4 fill-ink" /> : <Play className="h-4 w-4 fill-ink ml-0.5" />}
                  </button>

                  {/* Volume Controls */}
                  <div className="flex items-center gap-2 group/volume">
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="p-1.5 text-muted hover:text-paper transition-colors"
                      title={isMuted ? "Unmute (M)" : "Mute (M)"}
                      aria-label={isMuted ? "Bunyikan suara" : "Bisukan suara"}
                    >
                      {isMuted || volume === 0 ? <VolumeX className="h-5 w-5 text-accent" /> : <Volume2 className="h-5 w-5" />}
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

                  {/* Time indicator */}
                  <div className="text-xs font-mono font-bold text-muted">
                    <span className="text-accent">{formatTime(currentTime)}</span>
                    <span className="mx-1 text-line">/</span>
                    <span className="text-paper">{formatTime(duration)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {/* Speed Setting */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                      aria-label="Kecepatan pemutaran"
                      className="border border-line bg-ink-2 px-2.5 py-1 font-mono text-xs font-extrabold uppercase text-paper transition-colors hover:border-accent hover:text-accent"
                    >
                      {playbackSpeed}x
                    </button>
                    {showSettingsMenu && (
                      <div className="absolute bottom-10 right-0 z-50 flex flex-col gap-1 border border-line bg-ink-2 p-2 shadow-sticker w-28">
                        <span className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-muted">
                          Kecepatan
                        </span>
                        {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => handleSpeedChange(s)}
                            className={`flex items-center justify-between px-2 py-1 font-mono text-xs font-bold transition-colors ${
                              playbackSpeed === s
                                ? "bg-accent text-ink font-extrabold"
                                : "text-muted hover:bg-ink-3 hover:text-paper"
                            }`}
                          >
                            <span>{s}x</span>
                            {playbackSpeed === s && <Check className="h-3 w-3" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Fullscreen */}
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="p-1.5 text-muted hover:text-paper transition-colors"
                    title="Layar Penuh (F)"
                    aria-label={isFullscreen ? "Keluar layar penuh" : "Layar penuh"}
                  >
                    {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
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
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-ink/95 p-6 text-center">
            <div className="mb-4 grid h-14 w-14 place-items-center bg-accent text-ink shadow-sticker-paper">
              <AlertCircle className="h-7 w-7" />
            </div>
            <h4 className="font-display text-2xl uppercase tracking-poster text-paper">
              Video Tidak Dapat Diputar Langsung
            </h4>
            <p className="mt-2 max-w-md text-xs font-medium text-muted leading-relaxed">
              {playerError}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {activeEmbedUrl && playerMode === "direct" && (
                <button
                  type="button"
                  onClick={() => {
                    setPlayerError(null);
                    setPlayerMode("embed");
                  }}
                  className="btn btn-primary text-sm"
                >
                  <Play className="h-3.5 w-3.5 fill-ink" />
                  <span>Beralih ke Embed Player</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleRetry}
                className="btn btn-dark text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Coba Ulang</span>
              </button>

              {servers.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowServerMenu(true)}
                  className="btn btn-ghost text-sm"
                >
                  <Server className="h-3.5 w-3.5" />
                  <span>Ganti Server Lain</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* NO STREAM AVAILABLE */}
        {playerMode === "none" && !playerError && (
          <div className="flex h-full w-full flex-col items-center justify-center bg-ink-2 p-6 text-center">
            <div className="mb-3 grid h-12 w-12 place-items-center bg-accent text-ink">
              <Server className="h-6 w-6" />
            </div>
            <h4 className="font-display text-xl uppercase tracking-poster text-paper">
              Aliran Streaming Belum Tersedia
            </h4>
            <p className="mt-1 max-w-sm text-xs text-muted">
              Gunakan opsi download link di bawah untuk mengunduh episode ini.
            </p>
          </div>
        )}
      </div>

      {/* Control Actions & Server Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-ink-2 p-3 sm:p-4">
        {/* Mode Indicator & Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="kicker text-muted">
            Player Mode:
          </span>
          <span
            className={`tag border ${
              playerMode === "direct"
                ? "border-accent bg-accent text-ink"
                : "border-paper bg-paper text-ink"
            }`}
          >
            {playerMode === "direct" ? "HTML5 Direct Stream" : "Embed Player"}
          </span>

          {activeEmbedUrl && activeDirectUrl && (
            <button
              type="button"
              onClick={() => {
                setPlayerError(null);
                setPlayerMode(playerMode === "direct" ? "embed" : "direct");
              }}
              className="border border-line bg-ink px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-paper transition-colors hover:border-accent hover:text-accent"
            >
              Ganti ke {playerMode === "direct" ? "Embed Player" : "Direct Player"}
            </button>
          )}

          <button
            type="button"
            onClick={handleRetry}
            className="grid h-8 w-8 place-items-center border border-line bg-ink text-muted transition-colors hover:border-accent hover:text-accent"
            title="Reload Video"
            aria-label="Muat ulang video"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Server Selector Dropdown/Button */}
        {servers.length > 0 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowServerMenu(!showServerMenu)}
              disabled={isSwitchingServer}
              className="btn btn-primary min-h-[40px] text-sm"
            >
              {isSwitchingServer ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Server className="h-3.5 w-3.5" />
              )}
              <span>Pilih Server / Mirror ({servers.length})</span>
            </button>

            {/* Server Dropdown Drawer */}
            {showServerMenu && (
              <div className="absolute right-0 bottom-12 z-50 w-72 sm:w-80 border border-line bg-ink-2 p-4 shadow-sticker max-h-96 overflow-y-auto">
                <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
                  <h5 className="text-xs font-extrabold uppercase tracking-widest text-paper">
                    Pilih Server Mirror
                  </h5>
                  <button
                    type="button"
                    onClick={() => setShowServerMenu(false)}
                    className="text-xs font-bold uppercase tracking-wider text-muted hover:text-accent"
                  >
                    Tutup
                  </button>
                </div>

                <div className="space-y-3">
                  {servers.map((q) => (
                    <div key={q.quality} className="space-y-1.5">
                      <span className="font-mono text-[10px] font-extrabold uppercase tracking-widest text-accent">
                        {q.quality}
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {q.serverList.map((srv) => {
                          const isCurrent = activeServerId === srv.serverId;
                          return (
                            <button
                              key={srv.serverId}
                              type="button"
                              onClick={() => handleSelectServer(srv.serverId)}
                              className={`border px-2.5 py-1.5 text-left text-xs font-bold truncate transition-colors ${
                                isCurrent
                                  ? "border-accent bg-accent text-ink font-extrabold"
                                  : "border-line bg-ink text-muted hover:border-paper hover:text-paper"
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
