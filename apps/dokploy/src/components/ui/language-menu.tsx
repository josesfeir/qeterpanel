import {
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
} from "~/components/ui/dropdown-menu";
import { LANGUAGES, type Language, setLanguage, useLanguage } from "~/lib/i18n";

export function LanguageMenu() {
	const language = useLanguage();

	return (
		<DropdownMenuSub>
			<DropdownMenuSubTrigger className="cursor-pointer">
				{LANGUAGES.find(({ value }) => value === language)?.label}
			</DropdownMenuSubTrigger>
			<DropdownMenuSubContent>
				<DropdownMenuRadioGroup
					value={language}
					onValueChange={(value) => setLanguage(value as Language)}
				>
					{LANGUAGES.map(({ value, label }) => (
						<DropdownMenuRadioItem key={value} value={value} lang={value}>
							{label}
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
			</DropdownMenuSubContent>
		</DropdownMenuSub>
	);
}
