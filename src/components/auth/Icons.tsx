import type { SVGProps } from "react";
const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export function UserIcon(props: SVGProps<SVGSVGElement>) { return <svg {...common} {...props}><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>; }
export function LockIcon(props: SVGProps<SVGSVGElement>) { return <svg {...common} {...props}><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r=".8"/></svg>; }
export function EyeIcon(props: SVGProps<SVGSVGElement>) { return <svg {...common} {...props}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/></svg>; }
export function CalendarIcon(props: SVGProps<SVGSVGElement>) { return <svg {...common} {...props}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>; }
export function ShieldIcon(props: SVGProps<SVGSVGElement>) { return <svg {...common} {...props}><path d="M12 2l8 4v6c0 5-4 8.5-8 10-4-1.5-8-5-8-10V6z"/><path d="m9 12 2 2 4-4"/></svg>; }
