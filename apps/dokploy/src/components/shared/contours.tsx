import { cn } from "~/lib/utils";
import { CONTOUR_INDEX, CONTOUR_THIN, CONTOUR_VIEWBOX } from "./contour-data";

/** Survey contour linework in currentColor, for empty grounds only (login, empty sheets). */
export const Contours = ({ className }: { className?: string }) => (
	<svg
		aria-hidden="true"
		viewBox={CONTOUR_VIEWBOX}
		preserveAspectRatio="xMidYMid slice"
		className={cn("pointer-events-none absolute inset-0 size-full", className)}
		fill="none"
		stroke="currentColor"
		strokeLinejoin="round"
	>
		{CONTOUR_THIN.map((d) => (
			<path key={d.slice(0, 24)} d={d} strokeWidth={0.75} opacity={0.55} />
		))}
		{CONTOUR_INDEX.map((d) => (
			<path key={d.slice(0, 24)} d={d} strokeWidth={1.5} />
		))}
	</svg>
);
