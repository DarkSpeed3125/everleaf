import { type ReactNode } from "react";

import Sidebar from "./Sidebar";
import SearchBar from "./Searchbar";
import ForYouBackground from "@/backgrounds/ForYou/ForYouBackground";
import { ReadingSettingsProvider } from "../player/ReadingSettings";

import styles from "./Appshell.module.css";

interface AppShellProps {
    children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
    return(
        <ReadingSettingsProvider>
            <div className={styles.appShell}>
                <ForYouBackground />
                <Sidebar />
                <div className={styles.mainArea}>
                    <SearchBar />
                    <main className={styles.content}>
                        {children}
                    </main>
                </div>
            </div>
        </ReadingSettingsProvider>
    );
}