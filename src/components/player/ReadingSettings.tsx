"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type ReadingSize = "small" | "medium" | "large" | "extra-large";

interface ReadingSettingsContextType {
    readingSize: ReadingSize;
    setReadingSize: (size: ReadingSize) => void;
}

const ReadingSettingsContext = createContext<ReadingSettingsContextType | null>(null);

export function ReadingSettingsProvider({ children }: { children: ReactNode }) {
    const [readingSize, setReadingSize] = useState<ReadingSize>("medium");

    return(
        <ReadingSettingsContext.Provider value={{ readingSize, setReadingSize }}>
            {children}
        </ReadingSettingsContext.Provider>
    );
}

export function useReadingSettings() {
    const context = useContext(ReadingSettingsContext);
    
    if(!context) {
        throw new Error("useReadingSettings must be used inside ReadingSettingsProvider");
    }

    return context;
}