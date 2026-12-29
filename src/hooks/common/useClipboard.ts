import { useState } from "react";
import { useTimeout } from "@/hooks/common/useTimeout";

type UseClipboardOptions = {
  copyDuring?: number;
};

type UseClipboardReturn = {
  copy: (text: string) => Promise<boolean>;
  copied: boolean;
};

export function useClipboard(options: UseClipboardOptions = {}): UseClipboardReturn {
  const { copyDuring = 1500 } = options;
  const [copied, setCopied] = useState(false);
  const timeout = useTimeout(() => setCopied(false), copyDuring, { immediate: false });

  async function copy(textToCopy: string) {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      timeout.start();
      return true;
    } catch {
      return false;
    }
  }

  return {
    copy,
    copied,
  };
}
