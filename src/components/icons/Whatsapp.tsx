import type { SVGProps } from "react";

export function Whatsapp(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" {...props}>
      {/* Icon from Pixelarticons by Gerrit Halfmann - https://github.com/halfmage/pixelarticons/blob/master/LICENSE */}
      <path
        fill="currentColor"
        d="M4 20h14v2H2V6h2zm16 0h-2v-2h2zm-9-9H9v2h2v2h2v-2h4v5h-7v-1H9v-2H7v-1H6V7h5zm11 7h-2V6h2zM6 6H4V4h2zm14 0h-2V4h2zm-2-2H6V2h12z"
      />
    </svg>
  );
}
