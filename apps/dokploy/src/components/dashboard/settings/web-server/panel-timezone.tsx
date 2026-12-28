import { useState } from "react";
import { toast } from "sonner";
import { TimezoneSelect } from "~/components/shared/timezone-select";
import { Button } from "~/components/ui/button";
import { useT } from "~/lib/i18n";
import { api } from "~/utils/api";

export const PanelTimezone = () => {
	const t = useT();
	const utils = api.useUtils();
	const { data: serverTime } = api.server.getServerTime.useQuery();
	const { mutateAsync: updateTimezone } =
		api.settings.updateTimezone.useMutation();
	const [selected, setSelected] = useState<string>();
	const [isSaving, setIsSaving] = useState(false);

	const current = serverTime?.timezone;
	if (!current) return null;

	// The old container keeps answering until Docker replaces it, so wait for the
	// reported timezone to change rather than for the health check.
	const waitForRestart = async () => {
		for (let attempt = 0; attempt < 45; attempt++) {
			await new Promise((resolve) => setTimeout(resolve, 2000));
			const next = await utils.client.server.getServerTime
				.query()
				.catch(() => null);
			if (next && next.timezone !== current) return true;
		}
		return false;
	};

	const handleSave = async () => {
		if (!selected) return;
		setIsSaving(true);
		try {
			await updateTimezone({ timezone: selected });
			if (await waitForRestart()) {
				window.location.reload();
				return;
			}
			toast.error(
				t("The panel is taking longer than expected. Reload the page."),
			);
		} catch (error) {
			toast.error(
				error instanceof Error && error.message
					? t(error.message)
					: t("Error updating the timezone"),
			);
		}
		setIsSaving(false);
	};

	return (
		<div className="flex flex-col gap-2 border-t pt-6">
			<label htmlFor="panel-timezone" className="text-sm font-medium">
				{t("Panel timezone")}
			</label>
			<div className="flex flex-col sm:flex-row gap-2">
				<TimezoneSelect
					id="panel-timezone"
					className="sm:max-w-sm"
					value={selected ?? current}
					onChange={setSelected}
					disabled={isSaving}
				/>
				<Button
					onClick={handleSave}
					isLoading={isSaving}
					disabled={!selected || selected === current}
				>
					{t("Save")}
				</Button>
			</div>
			<p className="text-sm text-muted-foreground">
				{t(
					"Used for the panel clock and automatic backups. Saving restarts the panel for a few seconds; your apps keep running.",
				)}
			</p>
		</div>
	);
};
