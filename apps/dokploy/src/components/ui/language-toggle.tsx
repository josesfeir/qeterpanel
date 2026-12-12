import { Button } from "~/components/ui/button";
import { setLanguage, useLanguage, useT } from "~/lib/i18n";

export function LanguageToggle() {
	const language = useLanguage();
	const t = useT();
	const next = language === "es" ? "en" : "es";

	return (
		<Button
			variant="outline"
			size="icon"
			onClick={() => setLanguage(next)}
			title={t("Change language")}
		>
			<span className="text-xs font-semibold uppercase">{language}</span>
			<span className="sr-only">{t("Change language")}</span>
		</Button>
	);
}
