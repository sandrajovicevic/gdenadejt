"use client";

import { createContext, useContext, type ReactNode } from "react";

export interface ErrorText {
  title: string;
  text: string;
  retry: string;
}

const Context = createContext<ErrorText | null>(null);

/** Hands the localized error strings to the error boundary, which receives no props of its own. */
export function ErrorCopy({ value, children }: { value: ErrorText; children: ReactNode }) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useErrorCopy = () => useContext(Context);
