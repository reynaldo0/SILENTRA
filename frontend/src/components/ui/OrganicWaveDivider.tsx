interface OrganicWaveDividerProps {
  fromBg?: string;
  midFill?: string;
  targetBg: string;
  flip?: boolean;
  className?: string;
}

export function OrganicWaveDivider({
  fromBg = "transparent",
  midFill = "#E3ECE7",
  targetBg,
  flip = false,
  className = "",
}: OrganicWaveDividerProps) {
  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: fromBg }}
      className={`relative w-full overflow-hidden leading-none select-none ${className}`}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className={`block h-[76px] w-full sm:h-[96px] ${flip ? "-scale-x-100" : ""}`}
      >
        {/* Layer 1: kurva belakang beramplitudo landai dan asimetris */}
        <path
          d="M0,48 C320,96 640,8 960,54 C1180,82 1340,36 1440,44 L1440,120 L0,120 Z"
          fill={midFill}
          fillOpacity="0.45"
        />
        {/* Layer 2: kurva depan solid menyatu dengan section tujuan */}
        <path
          d="M0,74 C280,28 580,104 920,62 C1160,32 1320,76 1440,64 L1440,120 L0,120 Z"
          fill={targetBg}
        />
        {/* Garis kontur arsitektural tipis 1px mengikuti lekukan Layer 2 */}
        <path
          d="M0,74 C280,28 580,104 920,62 C1160,32 1320,76 1440,64"
          stroke="rgba(15, 118, 110, 0.14)"
          strokeWidth="1"
          fill="none"
        />
      </svg>
    </div>
  );
}
