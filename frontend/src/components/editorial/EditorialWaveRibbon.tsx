interface EditorialWaveRibbonProps {
  fromBg: string;
  toBg: string;
  variant?: "contour" | "ribbon" | "topographic";
  flip?: boolean;
}

export function EditorialWaveRibbon({
  fromBg,
  toBg,
  variant = "contour",
  flip = false,
}: EditorialWaveRibbonProps) {
  return (
    <div
      aria-hidden="true"
      className="relative z-30 -my-px w-full overflow-hidden leading-none select-none"
      style={{ backgroundColor: fromBg }}
    >
      <svg
        viewBox="0 0 1440 110"
        preserveAspectRatio="none"
        className={`block h-[54px] w-full sm:h-[78px] lg:h-[96px] ${
          flip ? "scale-x-[-1]" : ""
        }`}
      >
        {variant === "contour" && (
          <>
            <path
              d="M0,58 C240,104 480,14 760,54 C1040,94 1260,34 1440,58 L1440,110 L0,110 Z"
              fill={toBg}
            />
            <path
              d="M0,70 C280,26 520,98 820,46 C1080,4 1280,72 1440,48"
              fill="none"
              stroke="#56CFE0"
              strokeOpacity="0.65"
              strokeWidth="1.5"
            />
            <path
              d="M0,58 C240,104 480,14 760,54 C1040,94 1260,34 1440,58"
              fill="none"
              stroke="#13336E"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
            <path
              d="M0,44 C260,86 500,2 780,42 C1060,82 1270,22 1440,46"
              fill="none"
              stroke="#13336E"
              strokeOpacity="0.16"
              strokeWidth="0.9"
              strokeDasharray="4 6"
            />
            <circle cx="480" cy="39" r="3.4" fill="#FFFFFF" stroke="#56CFE0" strokeWidth="1.6" />
            <circle cx="980" cy="64" r="3.2" fill="#FFFFFF" stroke="#13336E" strokeOpacity="0.5" strokeWidth="1.2" />
          </>
        )}

        {variant === "ribbon" && (
          <>
            <path
              d="M0,44 C320,96 620,8 960,64 C1180,98 1330,42 1440,34 L1440,110 L0,110 Z"
              fill={toBg}
            />
            <path
              d="M0,44 C320,96 620,8 960,64 C1180,98 1330,42 1440,34"
              fill="none"
              stroke="#13336E"
              strokeOpacity="0.28"
              strokeWidth="1.2"
            />
            <path
              d="M0,56 C310,106 630,22 970,76 C1190,108 1335,54 1440,46"
              fill="none"
              stroke="#56CFE0"
              strokeOpacity="0.72"
              strokeWidth="1.4"
            />
            <path
              d="M0,32 C330,84 610,-4 950,52 C1170,86 1325,30 1440,22"
              fill="none"
              stroke="#13336E"
              strokeOpacity="0.14"
              strokeWidth="0.9"
            />
            <path
              d="M620,30 L625,35 L620,40 L615,35 Z"
              fill="#56CFE0"
            />
            <circle cx="1140" cy="79" r="3.5" fill={toBg} stroke="#13336E" strokeWidth="1.3" />
          </>
        )}

        {variant === "topographic" && (
          <>
            <path
              d="M0,66 C200,24 440,92 720,48 C1000,4 1220,82 1440,42 L1440,110 L0,110 Z"
              fill={toBg}
            />
            <path
              d="M0,66 C200,24 440,92 720,48 C1000,4 1220,82 1440,42"
              fill="none"
              stroke="#13336E"
              strokeOpacity="0.24"
              strokeWidth="1.1"
            />
            <path
              d="M0,78 C220,38 450,102 730,60 C1010,18 1230,92 1440,56"
              fill="none"
              stroke="#56CFE0"
              strokeOpacity="0.68"
              strokeWidth="1.35"
            />
            <path
              d="M0,52 C190,12 430,80 710,36 C990,-6 1210,70 1440,28"
              fill="none"
              stroke="#13336E"
              strokeOpacity="0.15"
              strokeWidth="0.9"
              strokeDasharray="3 5"
            />
            <g stroke="#56CFE0" strokeWidth="1.4">
              <line x1="720" y1="42" x2="720" y2="54" />
              <line x1="714" y1="48" x2="726" y2="48" />
            </g>
          </>
        )}
      </svg>
    </div>
  );
}
