import { createContext, useContext } from "react";
import type { PrototypeState } from "./State";
export const PrototypeContext = createContext<PrototypeState | null>(null);
export function usePrototype() {
  const state = useContext(PrototypeContext);
  if (!state) throw new Error("PrototypeProvider missing");
  return state;
}
