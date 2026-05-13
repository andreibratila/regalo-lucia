"use client";

import { useCallback, useState } from "react";
import { storageGet, storageRemove, storageSet } from "@/lib/storage";

interface UseLocalStorageStateOptions<T> {
  key: string;
  initialValue: () => T;
}

export function useLocalStorageState<T>({
  key,
  initialValue,
}: UseLocalStorageStateOptions<T>) {
  const [state, setState] = useState<T>(() => {
    return storageGet<T>(key) ?? initialValue();
  });

  const setPersistedState = useCallback(
    (valueOrUpdater: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next =
          typeof valueOrUpdater === "function"
            ? (valueOrUpdater as (prev: T) => T)(prev)
            : valueOrUpdater;

        if (Object.is(prev, next)) {
          return prev;
        }

        storageSet(key, next);

        return next;
      });
    },
    [key],
  );

  const resetPersistedState = useCallback(() => {
    const next = initialValue();

    storageRemove(key);
    setState(next);
  }, [initialValue, key]);

  return [state, setPersistedState, resetPersistedState] as const;
}
