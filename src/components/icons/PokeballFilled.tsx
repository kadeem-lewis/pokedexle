import type { SVGProps } from "react";

export function PokeballFilledIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="currentColor"
        d="M.01 11.44C.13 5.21 5.58.03 11.93 0 18.35-.03 23.8 5.08 24 11.4h-7.22c-.67-2.41-2.12-4.09-4.83-4.06-2.65.03-4.07 1.69-4.73 4.1zm7.21 1.18c1.02 2.76 2.49 4.03 4.67 4.07 2.29.05 3.77-1.19 4.92-4.11h7.15c.11 5.84-5.3 11.2-11.45 11.4C5.91 24.2.28 19.13 0 12.61h7.22Z"
      />
      <path
        fill="currentColor"
        d="M11.98 9.4c1.4-.01 2.59 1.13 2.63 2.52.05 1.44-1.15 2.67-2.6 2.68s-2.66-1.21-2.63-2.65c.03-1.39 1.2-2.54 2.59-2.55Z"
      />
    </svg>
  );
}
