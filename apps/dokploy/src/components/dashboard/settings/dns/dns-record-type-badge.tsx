import { cn } from "~/lib/utils";

const recordTypeStyles: Record<string, string> = {
	A: "bg-info/10 text-info ring-info/25 dark:text-info",
	AAAA: "bg-info/10 text-info ring-info/25 dark:text-info",
	CNAME: "bg-info/10 text-info ring-info/25 dark:text-info",
	MX: "bg-notice/10 text-notice-text ring-notice/25 dark:text-notice-text",
	TXT: "bg-ok/10 text-ok-text ring-ok/25 dark:text-ok-text",
	NS: "bg-info/10 text-info ring-info/25 dark:text-info",
	SRV: "bg-destructive/10 text-destructive ring-destructive/25 dark:text-destructive",
	CAA: "bg-info/10 text-info ring-info/25 dark:text-info",
	PTR: "bg-notice/10 text-notice-text ring-notice/25 dark:text-notice-text",
	SOA: "bg-muted-foreground/10 text-muted-foreground ring-muted-foreground/25 dark:text-muted-foreground",
};

interface Props {
	type: string;
	className?: string;
}

export const DnsRecordTypeBadge = ({ type, className }: Props) => (
	<span
		className={cn(
			"inline-flex h-6 min-w-16 shrink-0 items-center justify-center rounded-md px-2 font-mono text-[11px] font-semibold tracking-wide ring-1 ring-inset",
			recordTypeStyles[type.toUpperCase()] ??
				"bg-foreground/5 text-muted-foreground ring-foreground/15",
			className,
		)}
	>
		{type.toUpperCase()}
	</span>
);
