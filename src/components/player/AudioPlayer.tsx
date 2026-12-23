"use client";

import { useEffect, useState, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { formatDuration } from "@/lib/books/audioDuration";

import styles from "./AudioPlayer.module.css";

interface AudioPlayerProps {
    audioLink: string;
    title: string;
    author: string;
    imageLink: string;
    initialDuration: number | null;
    onProgress: (progress: number, duration: number) => void;
    onFinished: (duration: number) => void;
}

export default function AudioPlayer({ audioLink, title, author, imageLink, initialDuration, onProgress, onFinished }: AudioPlayerProps) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const lastProgressSave = useRef(0);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(initialDuration ?? 0);

    useEffect(() => {
        setDuration(initialDuration ?? 0);
    }, [initialDuration]);

    const togglePlayback = async () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (audio.paused) {
            try {
                await audio.play();
            } catch (error) {
                console.error("Audio playback failed:", error);
                setIsPlaying(false);
            }
        } else {
            const actualDuration = Number.isFinite(audio.duration) ? audio.duration : duration;
            onProgress(audio.currentTime, actualDuration);
            audio.pause();
        }
    };

    const skipAudio = (amount: number) => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.currentTime = Math.max(0, Math.min(audio.duration || duration, audio.currentTime + amount));
    };

    const handleSeek = (value: number) => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.currentTime = value;
        setCurrentTime(value);
    }

    const handleTimeUpdate = () => {
        const audio = audioRef.current;
        if (!audio) return;

        const current = audio.currentTime;
        setCurrentTime(current);
        const actualDuration = Number.isFinite(audio.duration) ? audio.duration : duration;

        if (current - lastProgressSave.current >= 15) {
            lastProgressSave.current = current;
            onProgress(current, actualDuration);
        }
    };

    const handleLoadedMetadata = () => {
        if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
            setDuration(Math.floor(audioRef.current.duration));
        }
    };

    const handleEnded = () => {
        const audio = audioRef.current;
        if (!audio) return;
        setIsPlaying(false);
        const finalDuration = Number.isFinite(audio.duration) ? audio.duration : duration;
        setCurrentTime(finalDuration);
        onFinished(finalDuration);
    };

    return(
        <div className={styles.audioPlayer}>
            <audio ref={audioRef} src={audioLink} preload="metadata" onTimeUpdate={handleTimeUpdate} onLoadedMetadata={handleLoadedMetadata} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} onEnded={handleEnded} />
            
            <div className={styles.trackInformation}>
                <div className={styles.cover}>
                    <Image src={imageLink} alt={`${title} cover`} width={54} height={54} unoptimized />
                </div>

                <div className={styles.trackText}>
                    <h3>{title}</h3>
                    <p>{author}</p>
                </div>
            </div>

            <div className={styles.playerControls}>
                <div className={styles.controlButtons}>
                    <button type="button" onClick={() => skipAudio(-10)} aria-label="Skip backward 10 seconds">
                        <SkipBack size={21} />
                        <span>10</span>
                    </button>

                    <button type="button" className={styles.playButton} onClick={togglePlayback} aria-label={isPlaying ? "Pause audio" : "Play audio"}>
                        {isPlaying ? (
                            <Pause size={23} fill="currentColor" />
                        ): (
                            <Play size={23} fill="currentColor" />
                        )}
                    </button>

                    <button type="button" onClick={() => skipAudio(10)} aria-label="Skip forward 10 seconds">
                        <SkipForward size={21} />
                        <span>10</span>
                    </button>
                </div>

                <div className={styles.progressContainer}>
                    <span>{formatDuration(Math.floor(currentTime))}</span>
                    <input type="range" min={0} max={duration || 0} step={1} value={Math.min(currentTime, duration || 0)} onChange={(event) => handleSeek(Number(event.target.value))} aria-label="Audio progress" disabled={!duration} style={{"--progress": duration ? `${(currentTime / duration) * 100}%` : "0%"} as CSSProperties} />
                    <span>{formatDuration(duration)}</span>
                </div>
            </div>

            <div className={styles.playerRight}>
                <span>{isPlaying ? "Playing" : "Ready to listen"}</span>
            </div>
        </div>
    );
}