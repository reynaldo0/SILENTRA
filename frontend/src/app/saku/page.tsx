"use client";

import { useRouter } from "next/navigation";
import { SakuHarianView } from "@/components/stealth/SakuHarianView";
import { useStealthMode } from "@/hooks/useStealthMode";

export default function SakuHarianPage() {
  const router = useRouter();
  const { deactivateCamouflage } = useStealthMode();

  return (
    <SakuHarianView
      onExitCamouflage={() => {
        deactivateCamouflage();
        router.replace("/");
      }}
    />
  );
}
