import { toast } from "sonner";
import { UpdateServerIp } from "~/components/dashboard/settings/web-server/update-server-ip";
import { Button } from "~/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { useT } from "~/lib/i18n";
import { api } from "~/utils/api";
import { ShowModalLogs } from "../../web-server/show-modal-logs";
import { TerminalModal } from "../../web-server/terminal-modal";
import { TogglePanelPort } from "../../web-server/toggle-panel-port";
import { GPUSupportModal } from "../gpu-support-modal";

export const ShowDokployActions = () => {
	const t = useT();
	const { mutateAsync: reloadServer, isPending } =
		api.settings.reloadServer.useMutation();

	const { mutateAsync: cleanAllDeploymentQueue } =
		api.settings.cleanAllDeploymentQueue.useMutation();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild disabled={isPending}>
				<Button isLoading={isPending} variant="outline">
					{t("Server")}
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-56" align="start">
				<DropdownMenuLabel>{t("Actions")}</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<DropdownMenuItem
						onClick={async () => {
							await reloadServer()
								.then(async () => {
									toast.success(t("Server Reloaded"));
								})
								.catch(() => {
									toast.success(t("Server Reloaded"));
								});
						}}
						className="cursor-pointer"
					>
						<span>{t("Reload")}</span>
					</DropdownMenuItem>
					<TerminalModal serverId="local">
						<span>{t("Terminal")}</span>
					</TerminalModal>
					<ShowModalLogs appName="dokploy">
						<DropdownMenuItem
							className="cursor-pointer"
							onSelect={(e) => e.preventDefault()}
						>
							{t("View Logs")}
						</DropdownMenuItem>
					</ShowModalLogs>
					<GPUSupportModal />
					<UpdateServerIp>
						<DropdownMenuItem
							className="cursor-pointer"
							onSelect={(e) => e.preventDefault()}
						>
							{t("Update Server IP")}
						</DropdownMenuItem>
					</UpdateServerIp>
					<TogglePanelPort />

					<DropdownMenuItem
						className="cursor-pointer"
						onClick={async () => {
							await cleanAllDeploymentQueue()
								.then(() => {
									toast.success(t("Deployment queue cleaned"));
								})
								.catch(() => {
									toast.error(t("Error cleaning deployment queue"));
								});
						}}
					>
						{t("Clean all deployment queue")}
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
