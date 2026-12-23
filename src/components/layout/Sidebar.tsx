"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { House, Bookmark, Highlighter, Search, Settings, CircleHelp, LogOut } from "lucide-react";
import { logout } from "@/firebase/auth";
import { useReadingSettings } from "../player/ReadingSettings";
import styles from "./Sidebar.module.css";

const mainNavigation = [
    {
        label: "For You",
        href: "/for-you",
        icon: House
    },
    {
        label: "Library",
        href: "/library",
        icon: Bookmark
    },
    {
        label: "Highlights",
        href: null,
        icon: Highlighter
    },
    {
        label: "Search",
        href: null,
        icon: Search
    }
];

const secondaryNavigation = [
    {
        label: "Settings",
        href: "/settings",
        icon: Settings
    },
    {
        label: "Help & Support",
        href: null,
        icon: CircleHelp
    }
];

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();

    const { readingSize, setReadingSize } = useReadingSettings();
    const isPlayerPage = pathname.startsWith("/player/");

    const handleLogout = async () => {
        try {
            await logout();
            router.replace("/");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    return(
        <aside className={styles.sidebar}>
            <Link href="/for-you" className={styles.logo}>
                <img src="/logo.png" alt="Everleaf" />
            </Link>

            <nav className={styles.navigation}>
                <div className={styles.navGroup}>
                    {mainNavigation.map((item) => {
                        const Icon = item.icon;
                        const isActive = item.href === pathname;

                        return item.href ? (
                            <Link key={item.label} href={item.href} className={`${styles.navItem} ${isActive ? styles.active : ""}`} >
                                <Icon size={22} strokeWidth={1.8} />
                                <span>{item.label}</span>
                            </Link>
                        ) : (
                            <div key={item.label} className={`${styles.navItem} ${styles.disabled}`} aria-disabled="true">
                                <Icon size={22} strokeWidth={1.8} />
                                <span>{item.label}</span>
                            </div>
                        );
                    })}
                </div>

                {isPlayerPage && (
                    <div className={styles.readingControls}>
                        {
                            ([{ size: "small", label: "Small text" }, { size: "medium", label: "Medium text" }, { size: "large", label: "Large text" }, { size: "extra-large", label: "Extra large text" }] as const ).map((option) => (
                                <button key={option.size} type="button" className={`${styles.readingButton} ${readingSize === option.size ? styles.readingActive : ""}`} onClick={() => setReadingSize(option.size)} aria-label={option.label} aria-pressed={readingSize === option.size}>
                                    Aa
                                </button>
                            ))
                        }
                    </div>
                )}

                <div className={styles.bottomGroup}>
                    <div className={styles.navGroup}>
                        {secondaryNavigation.map((item) => {
                            const Icon = item.icon;
                            const isActive = item.href === pathname;

                            return item.href ? (
                                <Link key={item.label} href={item.href} className={`${styles.navItem} ${isActive ? styles.active : ""}`} >
                                    <Icon size={22} strokeWidth={1.8} />
                                    <span>{item.label}</span>
                                </Link>
                            ) : (
                                <div key={item.label} className={`${styles.navItem} ${styles.disabled}`} aria-disabled="true">
                                    <Icon size={22} strokeWidth={1.8} />
                                    <span>{item.label}</span>
                                </div>
                            );
                        })}
                    </div>

                    <button type="button" className={styles.navItem} onClick={handleLogout}>
                        <LogOut size={22} strokeWidth={1.8} />
                        <span>Logout</span>
                    </button>
                </div>
            </nav>
        </aside>
    );
}