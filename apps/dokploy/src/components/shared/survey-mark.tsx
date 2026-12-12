import { cn } from "~/lib/utils";

export type SurveyStatus =
	| "running"
	| "error"
	| "done"
	| "idle"
	| "cancelled"
	| undefined
	| null;

/**
 * State drawn as a survey mark, so it reads without colour:
 * done = filled trig triangle, running = gold diamond (work in progress),
 * error = struck cross, idle = hollow triangle, cancelled = hollow triangle struck through.
 */
export const SurveyMark = ({
	status,
	className,
}: {
	status: SurveyStatus;
	className?: string;
}) => (
	<svg
		viewBox="0 0 14 14"
		aria-hidden="true"
		className={cn("size-3.5 shrink-0", className)}
		strokeLinejoin="round"
		strokeLinecap="round"
	>
		{status === "done" && (
			<path
				d="M7 1.8 12.6 11.8H1.4Z"
				className="fill-[#35643b] stroke-[#35643b] dark:fill-[#f3ebdd] dark:stroke-[#f3ebdd]"
				strokeWidth={1.2}
			/>
		)}
		{status === "running" && (
			<path
				d="M7 1.5 12.5 7 7 12.5 1.5 7Z"
				className="fill-[#b5a078] stroke-[#b5a078] motion-safe:animate-pulse"
				strokeWidth={1.2}
			/>
		)}
		{status === "error" && (
			<path
				d="M2.5 2.5 11.5 11.5M11.5 2.5 2.5 11.5"
				className="stroke-destructive"
				strokeWidth={2.2}
			/>
		)}
		{(status === "idle" || status === "cancelled" || !status) && (
			<path
				d="M7 2.4 12 11.4H2Z"
				className="fill-none stroke-muted-foreground"
				strokeWidth={1.3}
			/>
		)}
		{status === "cancelled" && (
			<path
				d="M1.5 12.5 12.5 1.5"
				className="stroke-muted-foreground"
				strokeWidth={1.3}
			/>
		)}
	</svg>
);
