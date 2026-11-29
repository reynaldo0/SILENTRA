"use client";

import { useRouter } from "next/navigation";
import { DapurHarianView } from "@/components/stealth/DapurHarianView";
import { useStealthMode } from "@/hooks/useStealthMode";

export default function StealthFallbackPage() {
  const router = useRouter();
  const { deactivateCamouflage } = useStealthMode();

  return (
    <DapurHarianView
      onExitCamouflage={() => {
        deactivateCamouflage();
        router.replace("/");
      }}
    />
  );
}
