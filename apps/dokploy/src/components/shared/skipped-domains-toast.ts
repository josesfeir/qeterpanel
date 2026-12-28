import { toast } from "sonner";
import { t } from "~/lib/i18n";

export const warnSkippedDomains = (skippedDomains: string[]) => {
	if (skippedDomains.length === 0) return;
	toast.warning(t("Some template domains were not created"), {
		description: t(
			"Your role does not allow them. Add a domain from the allowed list in the Domains tab.",
		),
	});
};
