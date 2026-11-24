"use client";

import { useQuickExit } from "@/hooks/useQuickExit";

export function QuickExitListener() {
  useQuickExit();
  return null;
}
