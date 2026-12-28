import copy from "copy-to-clipboard";
import { CopyIcon } from "lucide-react";
import { toast } from "sonner";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { useT } from "~/lib/i18n";
import { api } from "~/utils/api";
import { ShowDokployActions } from "./servers/actions/show-dokploy-actions";
import { ShowStorageActions } from "./servers/actions/show-storage-actions";
import { ShowTraefikActions } from "./servers/actions/show-traefik-actions";
import { ToggleDockerCleanup } from "./servers/actions/toggle-docker-cleanup";
import { PanelTimezone } from "./web-server/panel-timezone";
import { UpdateServer } from "./web-server/update-server";

export const WebServer = () => {
	const t = useT();
	const { data: webServerSettings } =
		api.settings.getWebServerSettings.useQuery();

	const { data: dokployVersion } = api.settings.getDokployVersion.useQuery();

	return (
		<div className="w-full">
			{/* <Card className={cn("rounded-lg w-full bg-transparent p-0", className)}></Card> */}
			<Card className="h-full rounded-md bg-card ring-1 ring-border  max-w-5xl mx-auto">
				<div className="rounded-md bg-card  ">
					<CardHeader className="">
						<CardTitle className="text-xl flex flex-row gap-2">
							{t("Web Server")}
						</CardTitle>
						<CardDescription>
							{t("Reload or clean the web server.")}
						</CardDescription>
					</CardHeader>
					{/* <CardHeader>
						<CardTitle className="text-xl">
							{t("Web Server")}
						</CardTitle>
						<CardDescription>
							{t("Reload or clean the web server.")}
						</CardDescription>
					</CardHeader> */}
					<CardContent className="px-3 sm:px-6 space-y-6 py-6 border-t">
						<div className="grid md:grid-cols-2 gap-4">
							<ShowDokployActions />
							<ShowTraefikActions />
							<ShowStorageActions />

							<UpdateServer />
						</div>

						<div className="flex items-center flex-wrap justify-between gap-4">
							<span className="text-sm text-muted-foreground flex items-center gap-1.5">
								{t("Server IP")}: {webServerSettings?.serverIp}
								{webServerSettings?.serverIp && (
									<CopyIcon
										className="size-3.5 cursor-pointer hover:text-foreground transition-colors"
										onClick={() => {
											copy(webServerSettings.serverIp ?? "");
											toast.success(t("Copied to clipboard"));
										}}
									/>
								)}
							</span>
							<span className="text-sm text-muted-foreground">
								{t("Version")}: {dokployVersion}
							</span>

							<ToggleDockerCleanup />
						</div>

						<PanelTimezone />
					</CardContent>
				</div>
			</Card>
		</div>
	);
};
