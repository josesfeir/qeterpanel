import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "~/lib/utils";

interface Props extends React.ComponentPropsWithoutRef<"div"> {
	icon?: React.ReactNode;
	type?: "info" | "success" | "warning" | "error";
}

const iconMap = {
	info: {
		className: "bg-info/15 dark:bg-info/15 text-info dark:text-info",
		icon: Info,
	},
	success: {
		className: "bg-ok/15 dark:bg-ok/15 text-ok-text dark:text-ok-text",
		icon: CheckCircle2,
	},
	warning: {
		className:
			"bg-notice/15 dark:bg-notice/15 text-notice-text dark:text-notice-text",
		icon: AlertCircle,
	},
	error: {
		className:
			"bg-destructive/15 dark:bg-destructive/15 text-destructive dark:text-destructive",
		icon: AlertTriangle,
	},
};

export function AlertBlock({
	type = "info",
	icon,
	children,
	className,
	...props
}: Props) {
	const { className: iconClassName, icon: Icon } = iconMap[type];
	return (
		<div
			{...props}
			className={cn(
				"flex items-start flex-row gap-4 rounded-lg p-2",
				iconClassName,
				className,
			)}
		>
			<div className="shrink-0 mt-0.5">
				{icon || <Icon className="text-current" />}
			</div>
			<div className="flex-1 min-w-0">
				<span className="text-sm text-current wrap-break-word overflow-wrap-anywhere whitespace-pre-wrap">
					{children}
				</span>
			</div>
		</div>
	);
}
