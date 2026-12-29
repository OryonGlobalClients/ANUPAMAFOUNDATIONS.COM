import React, { useEffect, useRef, useState } from "react";
import { Music, Volume2, VolumeX } from "lucide-react";

/**
 * Plays ambient background music continuously across all pages.
 * Attempts autoplay on mount and falls back to starting on the first
 * user interaction if blocked by browser autoplay policies.
 */
export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const userPausedRef = useRef(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.35;
    audio.loop = true;

    const tryPlay = () => {
      if (userPausedRef.current) return;
      const p = audio.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          setPlaying(true);
          removeUnlockListeners();
        }).catch(() => {
          setPlaying(false);
        });
      }
    };

    const onFirstInteraction = () => {
      tryPlay();
    };

    const removeUnlockListeners = () => {
      window.removeEventListener("pointerdown", onFirstInteraction);
      window.removeEventListener("keydown", onFirstInteraction);
      window.removeEventListener("touchstart", onFirstInteraction);
    };

    tryPlay();

    window.addEventListener("pointerdown", onFirstInteraction, { passive: true });
    window.addEventListener("keydown", onFirstInteraction, { passive: true });
    window.addEventListener("touchstart", onFirstInteraction, { passive: true });

    return () => {
      removeUnlockListeners();
      audio.pause();
    };
  }, []);

  function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      userPausedRef.current = true;
      audio.pause();
      setPlaying(false);
    } else {
      userPausedRef.current = false;
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => {});
    }
  }

  return (
    <>
      <audio ref={audioRef} src="/audio/bg-music.mp3" preload="auto" />
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={playing ? "Mute background music" : "Play background music"}
        title={playing ? "Mute background music" : "Play background music"}
        className={`no-print fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 rounded-full px-3.5 py-2.5 text-xs font-semibold shadow-lg border transition-all duration-300 cursor-pointer ${
          playing
            ? "bg-[#650F13] text-white border-white/20 hover:bg-[#B52C2C]"
            : "bg-white/95 text-[#650F13] border-[#F3C4C4] hover:bg-[#FCE4E4]"
        }`}
      >
        <Music className={`w-3.5 h-3.5 ${playing ? "animate-pulse" : ""}`} />
        <span className="hidden sm:inline">
          {playing ? "Music On" : "Play Music"}
        </span>
        {playing ? (
          <Volume2 className="w-3.5 h-3.5" />
        ) : (
          <VolumeX className="w-3.5 h-3.5" />
        )}
      </button>
    </>
  );
}
