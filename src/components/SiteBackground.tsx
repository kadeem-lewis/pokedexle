import type { CSSProperties } from "react";

const STAR_COLORS = ["#ffffff", "#ffffff", "#fff3bf", "#cfe4ff"];

const TWINKLE_CLUSTERS = [
  { duration: "2.1s", delay: "0s" },
  { duration: "2.7s", delay: "-1.1s" },
  { duration: "3.2s", delay: "-2.4s" },
  { duration: "3.8s", delay: "-0.6s" },
  { duration: "4.3s", delay: "-3.1s" },
  { duration: "4.9s", delay: "-1.8s" },
] as const;

const SHOOTING_STARS = [
  {
    id: "left-to-right",
    left: "-12vw",
    top: "12%",
    angle: "10deg",
    duration: "29s",
    delay: "4s",
  },
  {
    id: "right-to-left",
    left: "112vw",
    top: "18%",
    angle: "170deg",
    duration: "37s",
    delay: "19s",
  },
] as const;

type Star = {
  id: number;
  left: string;
  top: string;
  size: string;
  isSparkle: boolean;
  color: string;
};

function hash(n: number) {
  return Math.abs(Math.sin(n) * 43758.5453) % 1;
}

function createStarClusters(count: number) {
  const staticStars: Star[] = [];
  const twinkleClusters: Star[][] = TWINKLE_CLUSTERS.map(() => []);

  for (let i = 0; i < count; i++) {
    const r1 = hash((i + 1) * 12.9898);
    const r2 = hash((i + 1) * 78.233);
    const r3 = hash((i + 1) * 39.425);
    const isSparkle = i % 9 === 0;

    const star: Star = {
      id: i,
      left: `${r1 * 100}%`,
      top: `${r2 * 100}%`,
      size: isSparkle ? "2px" : r3 > 0.7 ? "3px" : "2px",
      isSparkle,
      color: STAR_COLORS[i % STAR_COLORS.length],
    };

    if (!isSparkle && i % 3 === 0) {
      staticStars.push(star);
    } else {
      twinkleClusters[i % TWINKLE_CLUSTERS.length].push(star);
    }
  }

  return { staticStars, twinkleClusters };
}

function StarDots({ stars }: { stars: Star[] }) {
  return stars.map((star) => (
    <span
      key={star.id}
      className={
        star.isSparkle
          ? "absolute bg-current pixel-sparkle"
          : "absolute bg-current"
      }
      style={{
        left: star.left,
        top: star.top,
        width: star.size,
        height: star.size,
        color: star.color,
      }}
    />
  ));
}

const CLOUD_VARIANTS = [
  <svg
    key="sm"
    viewBox="0 0 113 38"
    fill="#ebebeb"
    fillRule="evenodd"
    clipRule="evenodd"
    className="block h-auto w-full"
  >
    <path d="M49.046 2.802h38.109V26.45H49.046z" />
    <path d="M46.54 17.158h50.273v17.541H46.54z" />
    <path d="M34.115 7.135h20.934v22.787H34.115z" />
    <path d="M23.205 14.026h27.094v18.037H23.205z" />
    <path d="M15.687 18.489h19.159v13.573H15.687z" />
  </svg>,
  <svg
    key="md"
    viewBox="0 0 15 7"
    shapeRendering="crispEdges"
    className="pixel-cloud-svg"
  >
    <rect x="4" y="0" width="6" height="2" fill="#ffffff" />
    <rect x="2" y="2" width="11" height="2" fill="#ffffff" />
    <rect x="0" y="4" width="15" height="2" fill="#ffffff" />
    <rect x="0" y="6" width="15" height="1" fill="#d9eeff" />
  </svg>,
  ,
  <svg
    key="lg"
    viewBox="0 0 21 9"
    shapeRendering="crispEdges"
    className="block h-auto w-full"
  >
    <rect x="6" y="0" width="7" height="2" fill="#ffffff" />
    <rect x="3" y="2" width="14" height="2" fill="#ffffff" />
    <rect x="1" y="4" width="19" height="2" fill="#ffffff" />
    <rect x="0" y="6" width="21" height="2" fill="#ffffff" />
    <rect x="0" y="8" width="21" height="1" fill="#d5ebff" />
  </svg>,
] as const;

function createClouds(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const r1 = hash((i + 1) * 19.19);
    const r2 = hash((i + 1) * 47.73);
    const r3 = hash((i + 1) * 91.37);
    const duration = 76 + r2 * 88; // 76s to 164s

    return {
      id: i,
      variant: i % CLOUD_VARIANTS.length,
      top: `${6 + r1 * 48}%`,
      width: `${72 + Math.round(r3 * 68)}px`,
      opacity: 0.78 + r3 * 0.2,
      duration: `${duration.toFixed(1)}s`,
      // Negative delay starts clouds already distributed across the screen
      delay: `${(-r1 * duration).toFixed(1)}s`,
    };
  });
}

export default function SiteBackground() {
  const STAR_COUNT = 100;
  const CLOUD_COUNT = 9;
  const { staticStars, twinkleClusters } = createStarClusters(STAR_COUNT);
  const clouds = createClouds(CLOUD_COUNT);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden contain-strict"
    >
      <div className="absolute inset-0 block dark:hidden">
        {clouds.map((cloud) => (
          <div
            key={cloud.id}
            className="absolute left-0 animate-sky-drift will-change-transform motion-reduce:[animation-play-state:paused]"
            style={{
              top: cloud.top,
              width: cloud.width,
              opacity: cloud.opacity,
              animationDuration: cloud.duration,
              animationDelay: cloud.delay,
            }}
          >
            {CLOUD_VARIANTS[cloud.variant]}
          </div>
        ))}
      </div>

      <div className="absolute inset-0 hidden dark:block">
        <div className="absolute inset-0 opacity-75">
          <StarDots stars={staticStars} />
        </div>

        {TWINKLE_CLUSTERS.map((timing, index) => (
          <div
            key={index}
            className="absolute inset-0 animate-sky-twinkle motion-reduce:animate-none motion-reduce:opacity-70"
            style={{
              animationDuration: timing.duration,
              animationDelay: timing.delay,
            }}
          >
            <StarDots stars={twinkleClusters[index]} />
          </div>
        ))}

        {SHOOTING_STARS.map((comet) => (
          <span
            key={comet.id}
            className="absolute h-0.5 w-28 origin-right animate-shooting-star bg-linear-to-r from-transparent via-white/70 to-white text-white opacity-0 will-change-transform after:absolute after:top-0 after:right-0 after:size-0.5 after:bg-current after:pixel-sparkle after:content-[''] motion-reduce:hidden"
            style={
              {
                left: comet.left,
                top: comet.top,
                animationDuration: comet.duration,
                animationDelay: comet.delay,
                "--shoot-angle": comet.angle,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
