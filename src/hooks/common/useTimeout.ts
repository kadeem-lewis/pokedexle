import { useRef, useEffect, useCallback } from "react";

type UseTimeoutOptions = {
  immediate?: boolean;
};

type UseTimeoutReturn = {
  start: () => void;
  stop: () => void;
};

export function useTimeout(
  callback: () => void,
  delay: number,
  options: UseTimeoutOptions = {},
): UseTimeoutReturn {
  const { immediate = true } = options;

  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const callbackRef = useRef(callback);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    clear();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      callbackRef.current();
    }, delay);
  }, [clear, delay]);

  const stop = useCallback(() => {
    clear();
  }, [clear]);

  useEffect(() => {
    if (immediate) {
      start();
    }

    return stop;
  }, [immediate, start, stop]);

  return {
    start,
    stop,
  };
}
