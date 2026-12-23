
import styles from "./ForYouBackground.module.css";

const particles = Array.from({ length: 32 }, (_, index) => ({
  id: index,
  left: `${(index * 37 + 13) % 100}%`,
  top: `${(index * 53 + 17) % 100}%`,
  delay: `${-((index * 7) % 25)}s`,
  duration: `${16 + (index % 9) * 3}s`,
  size: `${2 + (index % 3)}px`,
}));

export default function ForYouBackground() {
  return (
    <div className={styles.background} aria-hidden="true">
      <div className={styles.libraryImage} />

      {/* Ambient lighting */}
      <div className={styles.ambientGlow} />

      {/* Animated sunlight */}
      <div className={styles.sunlight}>
        <div className={styles.lightBeam} />
        <div className={styles.lightBeamSecondary} />
      </div>

      {/* Floating dust */}
      <div className={styles.particles}>
        {particles.map((particle) => (
          <span
            key={particle.id}
            className={styles.particle}
            style={{
              left: particle.left,
              top: particle.top,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
              width: particle.size,
              height: particle.size,
            }} />
        ))}
      </div>

      {/* Final atmospheric overlay */}
      <div className={styles.vignette} />
    </div>
  );
}
