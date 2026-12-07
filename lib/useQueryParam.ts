"use client";

import { useEffect, useState } from "react";

/** Reads a query param once on mount (avoids a Suspense boundary for useSearchParams). */
export function useQueryParam<T extends string>(name: string, fallback: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(fallback);
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get(name);
    if (v) setValue(v as T);
  }, [name]);
  return [value, setValue];
}
