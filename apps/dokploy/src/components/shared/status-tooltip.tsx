import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "~/components/ui/tooltip";
import { useT } from "~/lib/i18n";
import { SurveyMark } from "./survey-mark";

interface Props {
	status:
		| "running"
		| "error"
		| "done"
		| "idle"
		| "cancelled"
		| undefined
		| null;
	className?: string;
}

export const StatusTooltip = ({ status, className }: Props) => {
	const t = useT();
	return (
		<TooltipProvider delayDuration={0}>
			<Tooltip>
				<TooltipTrigger>
					<SurveyMark status={status} className={className} />
				</TooltipTrigger>
				<TooltipContent align="center">
					<span>
						{status === "idle" && t("Idle")}
						{status === "error" && t("Error")}
						{status === "done" && t("Done")}
						{status === "running" && t("Running")}
						{status === "cancelled" && t("Cancelled")}
					</span>
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
};
