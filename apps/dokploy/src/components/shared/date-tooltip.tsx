import { format, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "~/components/ui/tooltip";
import { useLanguage } from "~/lib/i18n";
import { cn } from "~/lib/utils";

interface Props {
	date: string;
	children?: React.ReactNode;
	className?: string;
}

export const DateTooltip = ({ date, children, className }: Props) => {
	const locale = useLanguage() === "es" ? es : undefined;
	return (
		<TooltipProvider delayDuration={0}>
			<Tooltip>
				<TooltipTrigger>
					<span
						className={cn(
							"flex items-center text-muted-foreground text-left",
							className,
						)}
					>
						{children}{" "}
						{formatDistanceToNow(new Date(date), {
							addSuffix: true,
							locale,
						})}
					</span>
				</TooltipTrigger>
				<TooltipContent>
					{format(new Date(date), "PPpp", { locale })}
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
};
