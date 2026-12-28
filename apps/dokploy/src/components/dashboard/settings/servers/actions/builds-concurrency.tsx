import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { useT } from "~/lib/i18n";
import { api } from "~/utils/api";

const MAX_CONCURRENCY = 100;

interface Props {
	/**
	 * When provided, configures concurrency for that remote server. When
	 * omitted, configures the local QeterPanel web server.
	 */
	serverId?: string;
	/** Optional title override (e.g. the server name in a list). */
	label?: string;
}

/**
 * Control to set the number of concurrent builds, either for a remote server
 * (`serverId` provided) or the local web server (omitted). Not shown in cloud.
 */
export const BuildsConcurrency = ({ serverId, label }: Props) => {
	const t = useT();
	const { data: isCloud } = api.settings.isCloud.useQuery();

	const serverQuery = api.server.one.useQuery(
		{ serverId: serverId ?? "" },
		{ enabled: !!serverId },
	);
	const webServerQuery = api.settings.getWebServerSettings.useQuery(undefined, {
		enabled: !serverId,
	});

	const current = serverId
		? serverQuery.data?.buildsConcurrency
		: webServerQuery.data?.buildsConcurrency;
	const refetch = serverId ? serverQuery.refetch : webServerQuery.refetch;

	const updateServer = api.server.updateBuildsConcurrency.useMutation();
	const updateWebServer = api.settings.updateBuildsConcurrency.useMutation();
	const isPending = serverId
		? updateServer.isPending
		: updateWebServer.isPending;

	const [value, setValue] = useState("1");

	useEffect(() => {
		if (current) {
			setValue(String(current));
		}
	}, [current]);

	// Concurrent builds are a self-hosted feature; not shown in cloud.
	if (isCloud) return null;

	const clamp = (n: number) => Math.min(MAX_CONCURRENCY, Math.max(1, n));

	const handleSave = async () => {
		const parsed = clamp(Number.parseInt(value, 10) || 1);
		setValue(String(parsed));
		try {
			if (serverId) {
				await updateServer.mutateAsync({ serverId, buildsConcurrency: parsed });
			} else {
				await updateWebServer.mutateAsync({ buildsConcurrency: parsed });
			}
			await refetch();
			toast.success(t("Builds concurrency updated"));
		} catch {
			toast.error(t("Error updating builds concurrency"));
		}
	};

	const hasChanges = Number(value) !== (current ?? 1);

	return (
		<div className="flex flex-col gap-3 rounded-lg border p-3">
			<div className="flex flex-row items-center justify-between gap-4">
				<div className="space-y-0.5">
					<div className="flex items-center gap-2">
						<p className="text-sm font-medium">
							{label ?? serverQuery.data?.name ?? t("QeterPanel Server")}
						</p>
						<span className="text-xs text-muted-foreground rounded border px-1.5 py-0.5">
							{serverId
								? (serverQuery.data?.ipAddress ?? t("remote server"))
								: t("local host")}
						</span>
					</div>
				</div>
				<div className="flex items-center gap-2">
					<Input
						type="number"
						min={1}
						max={MAX_CONCURRENCY}
						value={value}
						onChange={(e) => setValue(e.target.value)}
						className="w-20"
					/>
					<Button
						type="button"
						size="sm"
						onClick={handleSave}
						isLoading={isPending}
						disabled={!hasChanges}
					>
						{t("Save")}
					</Button>
				</div>
			</div>
		</div>
	);
};
