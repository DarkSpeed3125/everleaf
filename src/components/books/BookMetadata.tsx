import { Clock3, Star } from "lucide-react";
import { formatDuration } from "@/lib/books/audioDuration";

interface BookMetadataProps {
    duration?: number | null;
    rating?: number;
}

export default function BookMetadata({ duration, rating }: BookMetadataProps) {
    if(duration === null && rating === undefined) {
        return null;
    }

    return(
        <div className="bookMetadata">
            {duration != null && (
                <span>
                    <Clock3 size={15} strokeWidth={1.8} />
                    {formatDuration(duration)}
                </span>
            )}

            {rating !== undefined && (
                <span>
                    <Star size={15} strokeWidth={1.8} />
                    {rating.toFixed(1)}
                </span>
            )}
        </div>
    );
}