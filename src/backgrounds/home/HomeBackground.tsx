"use client";

import { useEffect, useState } from "react";
import styles from "./HomeBackground.module.css";
import { current } from "@reduxjs/toolkit";

const quotes = [
    "A good book leaves something behind, even after its final page.",
    "Knowledge is a garden. It grows wherever curiosity takes root.",
    "Some journeys begin with nothing more than a single page.",
    "Between the pages, entire worlds are waiting.",
    "Every story offers a different way of seeing the world.",
    "A curious mind is never truly at rest.",
    "There is always something new to discover.",
    "The smallest thought can grow into something extraordinary.",
    "A moment spent learning is never wasted.",
    "Every page holds the possibility of something new."
];

interface Leaf {
  id: number;
  left: string;
  duration: string;
  delay: string;
  size: string;
  drift: string;
  rotation: string;
  opacity: number;
}

interface Particle {
  id: number;
  left: string;
  top: string;
  duration: string;
  delay: string;
  size: string;
}

interface FloatingQuote {
    id: number;
    text: string;
    left: number;
    top: number;
}

export default function HomeBackground() {
    const [leaves, setLeaves] = useState<Leaf[]>([]);
    const [particles, setParticles] = useState<Particle[]>([]);
    const [activeQuotes, setActiveQuotes] = useState<FloatingQuote[]>([]);

    useEffect(() => {
        setLeaves(Array.from({ length: 16 }, (_,i) => ({
            id: i,
            left: `${Math.random() * 100}%`,
            duration: `${18 + Math.random() * 22}s`,
            delay: `${Math.random() * -35}s`,
            size: `${12 + Math.random() * 13}px`,
            drift: `${-60 + Math.random() * 120}px`,
            rotation: `${Math.random() * 360}deg`,
            opacity: 0.15 + Math.random() * 0.25
        })));

        setParticles(Array.from({ length: 22 }, (_,i) => ({
            id: i,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            duration: `${12 + Math.random() * 18}s`,
            delay: `${Math.random() * -20}s`,
            size: `${2 + Math.random() * 3}px`
        })));
    }, []);

    useEffect(() => {
        let timeout: ReturnType<typeof setTimeout>;
        let quoteId = 0;
        let previousQuote = -1;

        const showQuote = () => {
            let nextQuote = Math.floor(Math.random() * quotes.length);
            while (nextQuote === previousQuote) {
                nextQuote = Math.floor(Math.random() * quotes.length);
            }

            previousQuote = nextQuote;

            const quote: FloatingQuote = {
                id: quoteId++,
                text: quotes[nextQuote],
                left: 8 + Math.random() * 65,
                top: 12 + Math.random() * 70
            }

            setActiveQuotes((current) => [...current, quote]);
            setTimeout(() => {
                setActiveQuotes((current) => current.filter((item) => item.id !== quote.id));
            }, 9000);
            timeout = setTimeout(showQuote, 5000 + Math.random() * 7000);
        };

        timeout = setTimeout(showQuote, 2500);
        return () => clearTimeout(timeout);
    }, []);

    return (
        <div className={styles.background} aria-label="true">
            <div className={styles.ambientGlow} />
            <div className={styles.paperTexture} />

            <div className={styles.leaves}>
                {leaves.map((leaf) => (
                    <span key={leaf.id} className={styles.leaf} style={{
                        left: leaf.left,
                        animationDuration: leaf.duration,
                        animationDelay: leaf.delay,
                        width: leaf.size,
                        height: `calc(${leaf.size} * 0.65)`,
                        opacity: leaf.opacity,
                        ["--drift" as string]: leaf.drift,
                        ["--rotation" as string]: leaf.rotation
                    }} />
                ))}
            </div>

            <div className={styles.particles}>
                {particles.map((particle) => (
                    <span key={particle.id} className={styles.particle} style={{
                        left: particle.left,
                        top: particle.top,
                        animationDuration: particle.duration,
                        animationDelay: particle.delay,
                        width: particle.size,
                        height: particle.size
                    }} />
                ))}
            </div>

            <div className={styles.quotes}>
                {activeQuotes.map((quote) => (
                    <p key={quote.id} className={styles.quote} style={{left: `${quote.left}%`, top: `${quote.top}%`}}>
                        {quote.text}
                    </p>
                ))}
            </div>
        </div>
    );
}