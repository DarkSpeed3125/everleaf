
import styles from "./ChoosePlanBackground.module.css";

const leaves = [
    { left: 5, delay: 0, duration: 13, size: 15 },
    { left: 12, delay: 4, duration: 17, size: 12 },
    { left: 20, delay: 8, duration: 14, size: 18 },
    { left: 29, delay: 2, duration: 16, size: 13 },
    { left: 37, delay: 6, duration: 19, size: 16 },
    { left: 46, delay: 10, duration: 15, size: 12 },
    { left: 55, delay: 3, duration: 18, size: 17 },
    { left: 64, delay: 7, duration: 14, size: 14 },
    { left: 73, delay: 1, duration: 20, size: 18 },
    { left: 82, delay: 9, duration: 16, size: 12 },
    { left: 91, delay: 5, duration: 17, size: 15 },
    { left: 97, delay: 11, duration: 15, size: 13 },
];

const fireflies = Array.from({ length: 22 }, (_, index) => ({
    left: (index * 37 + 13) % 100,
    top: (index * 53 + 17) % 100,
    delay: (index % 8) * 0.7,
    duration: 3 + (index % 4),
}));

export default function ChoosePlanBackground() {
    return (
        <div className={styles.background} aria-hidden="true">
            <div className={styles.treeImage} />
            <div className={styles.overlay} />

            <div className={styles.leaves}>
                {leaves.map((leaf, index) => (
                    <span
                        key={index}
                        className={styles.leaf}
                        style={{
                            left: `${leaf.left}%`,
                            animationDelay: `${leaf.delay}s`,
                            animationDuration: `${leaf.duration}s`,
                            width: `${leaf.size}px`,
                            height: `${leaf.size * 0.55}px`,
                        }}
                    />
                ))}
            </div>

            <div className={styles.fireflies}>
                {fireflies.map((fly, index) => (
                    <span
                        key={index}
                        className={styles.firefly}
                        style={{
                            left: `${fly.left}%`,
                            top: `${fly.top}%`,
                            animationDelay: `${fly.delay}s`,
                            animationDuration: `${fly.duration}s`,
                        }}
                    />
                ))}
            </div>
        </div>
    );
}
