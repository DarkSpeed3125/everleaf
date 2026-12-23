import Image from "next/image";
import HomeBackground from "@/backgrounds/home/HomeBackground";
import styles from "./page.module.css"
import AuthTrigger from "@/components/auth/AuthTrigger";

const features = [
    {
        icon: "books",
        title: "Read or Listen",
        description: "Save time by getting the core ideas from the best books."
    },
    {
        icon: "lightbulb",
        title: "Find Your Next Read",
        description: "Explore book lists and personalized recommendations."
    },
    {
        icon: "microphone",
        title: "Briefcasts",
        description: "Gain valuable insights from briefcasts and bite-sized audio content."
    }
];

const firstBenefits = [
    "Enhance your knowledge",
    "Achieve greater success",
    "Improve your health",
    "Develop better parenting skills",
    "Increase happiness",
    "Be the best version of yourself!"
];

const firstStatistics = [
    {
        percentage: "93%",
        description: "of Everleaf members significantly increase reading frequency."
    },
    {
        percentage: "96%",
        description: "of Everleaf members establish better habits."
    },
    {
        percentage: "90%",
        description: "have made significant positive changes to their lives."
    }
];

const secondStatistics = [
    {
        percentage: "91%",
        description: "of Everleaf members report feeling more productive after incorporating the service into their daily routine."
    },
    {
        percentage: "94%",
        description: "of Everleaf members have noticed an improvement in their overall comprehension and retention of information."
    },
    {
        percentage: "88%",
        description: "of Everleaf members feel more informed about current events and industry trends since using the platform."
    }
];

const secondBenefits = [
    "Expand your learning",
    "Accomplish your goals",
    "Strengthen your vitality",
    "Become a better caregiver",
    "Improve your mood",
    "Maximize your abilities"
];

const reviews = [
    {
        name: "Hanna M.",
        text: "This app has been a game-changer for me! It's saved me so much time and effort in reading and comprehending books. Highly recommend it to all book lovers."
    },
    {
        name: "David B.",
        text: "I love this app! It provides concise and accurate summaries of books in a way that is easy to understand. It's also very user-friendly and intuitive."
    },
    {
        name: "Nathan S.",
        text: "This app is a great way to get the main takeaways from a book without having to read the entire thing. The summaries are well-written and informative. Definitely worth downloading."
    },
    {
        name: "Ryan R.",
        text: "If you're a busy person who loves reading but doesn't have the time to read every book in full, this app is for you! The summaries are thorough and provide a great overview of the book's content."
    }
];

const highlights = [
    {
        icon: "crown",
        value: "3 Million",
        description: "Downloads on all platforms"
    },
    {
        icon: "star",
        value: "4.5 Stars",
        description: "Average ratings on IOS and Google Play"
    },
    {
        icon: "leaf",
        value: "97%",
        description: "Of members create a better reading habit"
    }
];

const footerGroups = [
    {
        title: "Explore",
        links: [
            "Browse Books",
            "Popular Summaries",
            "Briefcasts",
            "Reading Library"
        ]
    },
    {
        title: "Useful Links",
        links: [
            "Pricing",
            "Gift Cards",
            "For Authors",
            "For Publishers"
        ]
    },
    {
        title: "Company",
        links: [
            "About Everleaf",
            "Careers",
            "Our Mission",
            "Contact"
        ]
    },
    {
        title: "Other",
        links: [
            "Sitemap",
            "Legal Notice",
            "Terms of Service",
            "Privacy Policy"
        ]
    }
];

function FeaturedIcon({ type }: { type: string }) {
    switch (type) {
        case "books": return(
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path d="M9 8.5C9 7.12 10.12 6 11.5 6H37V42H11.5C10.12 42 9 40.88 9 39.5V8.5Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
                <path d="M9 35.5C9 34.12 10.12 33 11.5 33H37" stroke="currentColor" strokeWidth="2.5" />
                <path d="M17 15H29M17 21H29" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
        );

        case "lightbulb": return(
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path d="M24 5C15.72 5 9 11.72 9 20C9 25.1 11.55 29.6 15.5 32.35V37H32.5V32.35C36.45 29.6 39 25.1 39 20C39 11.72 32.28 5 24 5Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
                <path d="M17 42H31M18 37H30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
        );

        case "microphone": return(
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <rect x="17" y="4" width="14" height="27" rx="7" stroke="currentColor" strokeWidth="2.5" />
                <path d="M10 22C10 29.73 16.27 36 24 36C31.73 36 38 29.73 38 22M24 36V44M17 44H31" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
        );

        case "crown": return(
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path d="M6 14L15 23L24 8L33 23L42 14L39 40H9L6 14Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
                <path d="M10 33H38" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
        );

        case "star": return(
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path d="M24 5L29.8 17.2L43 19.1L33.5 28.4L35.7 41.5L24 35.3L12.3 41.5L14.5 28.4L5 19.1L18.2 17.2L24 5Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            </svg>
        );

        case "leaf": return(
            <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
                <path d="M40 7C22 7 9 13 9 27C9 34 14 39 21 39C35 39 40 24 40 7Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
                <path d="M8 42C15 29 23 22 34 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
        );

        default: return null;
    }
}

function LoginButton({ className = "" }: { className?: string }) {
    return(
        <AuthTrigger className={`${styles.loginButton} ${className}`} />
    );
}

export default function Home() {
    return(
        <main className={styles.page}>
            <HomeBackground />
            
            <div className={styles.content}>
                <header className={styles.navbar}>
                    <div className={styles.navInner}>
                        <a href="/" className={styles.logo}>
                            <Image src="/logo.png" alt="Everleaf" width={210} height={65} className={styles.logoImage} priority />
                        </a>

                        <nav className={styles.navLinks}>
                            <LoginButton className={styles.navLogin} />
                            <span className={styles.disabledLink}>About</span>
                            <span className={styles.disabledLink}>Contact</span>
                            <span className={styles.disabledLink}>Help</span>
                        </nav>
                    </div>
                </header>

                <section className={styles.hero}>
                    <div className={styles.heroInner}>
                        <div className={styles.heroText}>
                            <span className={styles.eyebrow}>
                                A little knowledge goes a long way
                            </span>

                            <h1>Grow your mind.<br /><span>One page at a time.</span></h1>

                            <p>
                                Discover the ideas behind the world's greatest books.
                                Explore meaningful summaries, find your next favorite
                                read, and make room for learning in your everyday life.
                            </p>

                            <div className={styles.heroActions}>
                                <LoginButton />
                                <span className={styles.heroNote}>
                                    Your next great idea is waiting.
                                </span>
                            </div>
                        </div>

                        <div className={styles.heroImage} >
                            <Image src="/landing.png" alt="Discover new ideas and explore the world of books with Everleaf" width={560} height={500} className={styles.landingImage} priority />
                        </div>
                    </div>
                </section>

                <section className={styles.features}>
                    <div className={styles.sectionHeading}>
                        <span className={styles.eyebrow}>Discover Everleaf</span>
                        <h2>Knowledge, made easier.</h2>
                        <p>Make the most of your time without missing the ideas that matter.</p>
                    </div>

                    <div className={styles.featureGrid}>
                        {features.map((feature) => (
                            <article className={styles.featureCard} key={feature.title}>
                                <div className={styles.featureIcon}>
                                    <FeaturedIcon type={feature.icon} />
                                </div>
                                <h3>{feature.title}</h3>
                                <p>{feature.description}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className={styles.benefitSection}>
                    <div className={styles.benefitInner}>
                        <div className={styles.benefitList}>
                            <span className={styles.eyebrow}>Keep growing</span>
                            <h2>Make learning part of your everyday life.</h2>
                            <div className={styles.benefitItems}>
                                {firstBenefits.map((benefit, index) => (
                                    <p key={benefit} className={index === 1 ? styles.highlightBenefit : ""}>{benefit}</p>
                                ))}
                            </div>
                        </div>

                        <div className={styles.statPanel}>
                            <h3>Small steps. Meaningful changes.</h3>
                            {firstStatistics.map((stat) => (
                                <div className={styles.statRow} key={stat.percentage}>
                                    <strong>{stat.percentage}</strong>
                                    <p>{stat.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className={styles.benefitSection}>
                    <div className={`${styles.benefitInner} ${styles.reverseBenefits}`}>
                        <div className={styles.statPanel}>
                            <h3>Build habits that last.</h3>
                            {secondStatistics.map((stat) => (
                                <div className={styles.statRow} key={stat.percentage}>
                                    <strong>{stat.percentage}</strong>
                                    <p>{stat.description}</p>
                                </div>
                            ))}
                        </div>

                        <div className={styles.benefitList}>
                            <span className={styles.eyebrow}>A world of possibility</span>
                            <h2>Give yourself room to become more.</h2>
                            <div className={styles.benefitItems}>
                                {secondBenefits.map((benefit, index) => (
                                    <p key={benefit} className={index === 3 ? styles.highlightBenefit : ""}>{benefit}</p>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <section className={styles.reviews}>
                    <div className={styles.sectionHeading}>
                        <span className={styles.eyebrow}>Words from our readers</span>
                        <h2>What our members say.</h2>
                        <p>A little inspiration from people making time for something new.</p>
                    </div>

                    <div className={styles.reviewGrid}>
                        {reviews.map((review) => (
                            <article className={styles.reviewCard} key={review.name}>
                                <div className={styles.reviewHeader}>
                                    <h3>{review.name}</h3>
                                    <div className={styles.stars} aria-label="5 out of 5 stars">★★★★★</div>
                                </div>
                                <p>{review.text}</p>
                            </article>
                        ))}
                    </div>
                    <LoginButton className={styles.reviewButton} />
                </section>

                <section className={styles.highlights}>
                    <div className={styles.sectionHeading}>
                        <span className={styles.eyebrow}>The Everleaf experience</span>
                        <h2>Start growing with Everleaf.</h2>
                        <p>A better reading habit begins with a single step.</p>
                    </div>

                    <div className={styles.highlightGrid}>
                        {highlights.map((item) => (
                            <article className={styles.highlightCard} key={item.value}>
                                <div className={styles.highlightIcon}><FeaturedIcon type={item.icon} /></div>
                                <h3>{item.value}</h3>
                                <p>{item.description}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <footer className={styles.footer}>
                    <div className={styles.footerInner}>
                        <div className={styles.footerBrand}>
                            <Image src="/logo.png" alt="Everleaf" width={160} height={50} className={styles.footerLogo} />
                            <p>Discover more. Learn more.<br />Grow a little every day.</p>
                        </div>

                        <div className={styles.footerLinks}>
                            {footerGroups.map((group) => (
                                <div className={styles.footerGroup} key={group.title}>
                                    <h3>{group.title}</h3>
                                    {group.links.map((link) => (
                                        <span key={link} className={styles.footerLink}>
                                            {link}
                                        </span>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={styles.footerBottom}>
                        <p>© {new Date().getFullYear()} Everleaf. All rights reserved.</p>
                    </div>
                </footer>
            </div>
        </main>
    );
}