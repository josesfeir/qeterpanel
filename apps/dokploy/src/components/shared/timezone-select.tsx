import { CheckIcon, ChevronsUpDown } from "lucide-react";
import { type ComponentProps, useState } from "react";
import {
	getTimezoneLabel,
	TIMEZONES,
} from "~/components/dashboard/application/schedules/timezones";
import { Button } from "~/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "~/components/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "~/components/ui/popover";
import { ScrollArea } from "~/components/ui/scroll-area";
import { useT } from "~/lib/i18n";
import { cn } from "~/lib/utils";

const normalize = (text: string) =>
	text
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase();

type Props = Omit<ComponentProps<typeof Button>, "value" | "onChange"> & {
	value?: string;
	onChange: (timezone: string) => void;
};

export const TimezoneSelect = ({
	value,
	onChange,
	className,
	...props
}: Props) => {
	const t = useT();
	const [open, setOpen] = useState(false);

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					type="button"
					variant="outline"
					className={cn(
						"w-full justify-between",
						!value && "text-muted-foreground",
						className,
					)}
					{...props}
				>
					{getTimezoneLabel(value)}
					<ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
				</Button>
			</PopoverTrigger>
			<PopoverContent
				className="w-[400px] max-w-[calc(100vw-2rem)] p-0"
				align="start"
			>
				<Command
					filter={(item, search) =>
						normalize(item).includes(normalize(search)) ? 1 : 0
					}
				>
					<CommandInput placeholder={t("Search timezone...")} className="h-9" />
					<CommandList>
						<CommandEmpty>{t("No timezone found.")}</CommandEmpty>
						<ScrollArea className="h-72">
							{Object.entries(TIMEZONES).map(([region, zones]) => (
								<CommandGroup key={region} heading={region}>
									{zones.map((tz) => (
										<CommandItem
											key={tz.value}
											value={`${region} ${tz.label} ${tz.value}`}
											onSelect={() => {
												onChange(tz.value);
												setOpen(false);
											}}
										>
											{tz.value}
											<CheckIcon
												className={cn(
													"ml-auto h-4 w-4",
													value === tz.value ? "opacity-100" : "opacity-0",
												)}
											/>
										</CommandItem>
									))}
								</CommandGroup>
							))}
						</ScrollArea>
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
};
