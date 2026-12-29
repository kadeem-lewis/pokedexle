import { useHydrated } from "@tanstack/react-router";

type ShareData = {
  title?: string;
  text?: string;
  url?: string;
};

type UseWebShareReturn = {
  isSupported: boolean;
  share: (data: ShareData) => Promise<boolean>;
};

export function useWebShare(): UseWebShareReturn {
  const hydrated = useHydrated();
  const isSupported =
    hydrated &&
    typeof navigator !== "undefined" &&
    "share" in navigator &&
    typeof navigator.share === "function";

  async function share(data: ShareData) {
    if (!isSupported) return false;
    try {
      await navigator.share(data);
      return true;
    } catch {
      return false;
    }
  }
  return {
    isSupported,
    share,
  };
}
