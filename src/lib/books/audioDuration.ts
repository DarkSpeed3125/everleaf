const durationCache = new Map<string, number>();
const pendingRequests = new Map<string, Promise<number | null>>();

export function getAudioDuration(audioLink: string): Promise<number | null> {
  if (!audioLink) return Promise.resolve(null);

  const cached = durationCache.get(audioLink);

  if (cached !== undefined) {
    return Promise.resolve(cached);
  }

  const pending = pendingRequests.get(audioLink);

  if (pending) return pending;

  const request = new Promise<number | null>((resolve) => {
    const audio = new Audio();
    audio.preload = "metadata";

    const cleanup = () => {
      audio.removeEventListener("loadedmetadata", handleLoaded);
      audio.removeEventListener("error", handleError);
      audio.removeAttribute("src");
      audio.load();
    };

    const handleLoaded = () => {
      const duration = audio.duration;

      cleanup();

      if (!Number.isFinite(duration)) {
        resolve(null);
        return;
      }

      const seconds = Math.floor(duration);
      durationCache.set(audioLink, seconds);
      resolve(seconds);
    };

    const handleError = () => {
      cleanup();
      resolve(null);
    };

    audio.addEventListener("loadedmetadata", handleLoaded);
    audio.addEventListener("error", handleError);

    audio.src = audioLink;
    audio.load();
  });

  pendingRequests.set(audioLink, request);

  return request.finally(() => {
    pendingRequests.delete(audioLink);
  });
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  }

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}
