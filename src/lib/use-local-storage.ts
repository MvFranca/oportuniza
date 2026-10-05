"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import { readStorage, writeStorage } from "@/lib/storage";

function subscribeToKey(key: string, onStoreChange: () => void) {
  const eventName = `oportuniza-change:${key}`;

  const onStorage = (event: StorageEvent) => {
    if (event.key === `oportuniza:${key}`) {
      onStoreChange();
    }
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener(eventName, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(eventName, onStoreChange);
  };
}

function emit(key: string) {
  window.dispatchEvent(new Event(`oportuniza-change:${key}`));
}

const clientSubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    clientSubscribe,
    () => true,
    () => false,
  );
}

export function useLocalStorage<T>(key: string, fallback: T) {
  const isClient = useIsClient();

  const subscribe = useCallback(
    (onStoreChange: () => void) => subscribeToKey(key, onStoreChange),
    [key],
  );

  const getSnapshot = useCallback(
    () => JSON.stringify(readStorage(key, fallback)),
    [fallback, key],
  );

  const getServerSnapshot = useCallback(
    () => JSON.stringify(fallback),
    [fallback],
  );

  const json = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const stored = useMemo(() => JSON.parse(json) as T, [json]);
  const value = isClient ? stored : fallback;

  const setValue = useCallback(
    (next: T | ((current: T) => T)) => {
      const resolved =
        typeof next === "function" ? (next as (current: T) => T)(value) : next;
      writeStorage(key, resolved);
      emit(key);
    },
    [key, value],
  );

  return [value, setValue] as const;
}
