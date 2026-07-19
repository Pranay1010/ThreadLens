import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const sharedProps = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  strokeWidth: 1.8,
  viewBox: "0 0 24 24",
};

export function MenuIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" {...sharedProps} {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" {...sharedProps} {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function MessageIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" {...sharedProps} {...props}>
      <path d="M7 18.5 3.5 21v-5.25A8 8 0 1 1 7 18.5Z" />
    </svg>
  );
}

export function FolderIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" {...sharedProps} {...props}>
      <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5v-9Z" />
    </svg>
  );
}

export function MoreIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" {...sharedProps} {...props}>
      <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SparkleIcon(props: IconProps) {
  return (
    <svg aria-hidden="true" {...sharedProps} {...props}>
      <path d="M12 3c.5 4 2 5.5 6 6-4 .5-5.5 2-6 6-.5-4-2-5.5-6-6 4-.5 5.5-2 6-6Z" />
      <path d="M18.5 15.5c.2 1.8.9 2.5 2.5 2.7-1.6.2-2.3.9-2.5 2.8-.2-1.9-.9-2.6-2.5-2.8 1.6-.2 2.3-.9 2.5-2.7Z" />
    </svg>
  );
}
