// Share prototype state through a guarded React hook.
import { createContext, useContext } from "react";
import type { PrototypeState } from "./State";
// Share session state without persistent storage.
export const PrototypeContext = createContext<PrototypeState | null>(null);
// Read prototype state and require its provider.
export function usePrototype() {
  const state = useContext(PrototypeContext);
  if (!state) throw new Error("PrototypeProvider missing");
  return state;
}
