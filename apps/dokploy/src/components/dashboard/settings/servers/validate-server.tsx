import { Loader2, PcCase, RefreshCw } from "lucide-react";
import { useState } from "react";
import { AlertBlock } from "~/components/shared/alert-block";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { t } from "~/lib/i18n";
import { api } from "~/utils/api";
import { StatusRow } from "./gpu-support";

interface Props {
	serverId: string;
}

export const ValidateServer = ({ serverId }: Props) => {
	const [isRefreshing, setIsRefreshing] = useState(false);
	const { data, refetch, error, isPending, isError } =
		api.server.validate.useQuery(
			{ serverId },
			{
				enabled: !!serverId,
			},
		);
	const { data: server } = api.server.one.useQuery(
		{ serverId },
		{
			enabled: !!serverId,
		},
	);
	const isBuildServer = server?.serverType === "build";
	const _utils = api.useUtils();
	return (
		<CardContent className="p-0">
			<div className="flex flex-col gap-4">
				<Card className="bg-background">
					<CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
						<div className="flex flex-row gap-2 justify-between w-full  max-sm:flex-col">
							<div className="flex flex-col gap-1">
								<div className="flex items-center gap-2">
									<PcCase className="size-5" />
									<CardTitle className="text-xl">
										{t("Setup Validation")}
									</CardTitle>
								</div>
								<CardDescription>
									{t("Check if your server is ready for deployment")}
								</CardDescription>
							</div>
							<Button
								isLoading={isRefreshing}
								onClick={async () => {
									setIsRefreshing(true);
									await refetch();
									setIsRefreshing(false);
								}}
							>
								<RefreshCw className="size-4" />
								{t("Refresh")}
							</Button>
						</div>
						<div className="flex items-center gap-2 w-full">
							{isError && (
								<AlertBlock type="error" className="w-full">
									{t(error.message)}
								</AlertBlock>
							)}
						</div>
					</CardHeader>

					<CardContent className="flex flex-col gap-4">
						{isPending ? (
							<div className="flex items-center justify-center text-muted-foreground py-4">
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								<span>{t("Checking Server configuration")}</span>
							</div>
						) : (
							<div className="grid w-full gap-4">
								<div className="border rounded-lg p-4">
									<h3 className="text-lg font-semibold mb-1">{t("Status")}</h3>
									<p className="text-sm text-muted-foreground mb-4">
										{isBuildServer
											? t("Shows the build server configuration status")
											: t("Shows the server configuration status")}
									</p>
									<div className="grid gap-2.5">
										<StatusRow
											label={t("Docker Installed")}
											isEnabled={data?.docker?.enabled}
											description={
												data?.docker?.enabled
													? t("Installed: {version}", {
															version: data?.docker?.version,
														})
													: undefined
											}
										/>
										{!isBuildServer && (
											<StatusRow
												label={t("RClone Installed")}
												isEnabled={data?.rclone?.enabled}
												description={
													data?.rclone?.enabled
														? t("Installed: {version}", {
																version: data?.rclone?.version,
															})
														: undefined
												}
											/>
										)}
										<StatusRow
											label={t("Nixpacks Installed")}
											isEnabled={data?.nixpacks?.enabled}
											description={
												data?.nixpacks?.enabled
													? t("Installed: {version}", {
															version: data?.nixpacks?.version,
														})
													: undefined
											}
										/>
										<StatusRow
											label={t("Buildpacks Installed")}
											isEnabled={data?.buildpacks?.enabled}
											description={
												data?.buildpacks?.enabled
													? t("Installed: {version}", {
															version: data?.buildpacks?.version,
														})
													: undefined
											}
										/>
										<StatusRow
											label={t("Railpack Installed")}
											isEnabled={data?.railpack?.enabled}
											description={
												data?.railpack?.enabled
													? t("Installed: {version}", {
															version: data?.railpack?.version,
														})
													: undefined
											}
										/>
										{!isBuildServer && (
											<>
												<StatusRow
													label={t("Docker Swarm Initialized")}
													isEnabled={data?.isSwarmInstalled}
													description={
														data?.isSwarmInstalled
															? t("Initialized")
															: t("Not Initialized")
													}
												/>
												<StatusRow
													label={t("QeterPanel Network Created")}
													isEnabled={data?.isDokployNetworkInstalled}
													description={
														data?.isDokployNetworkInstalled
															? t("Created")
															: t("Not Created")
													}
												/>
												<StatusRow
													label={t("Traefik Installed")}
													isEnabled={data?.traefik?.enabled}
													description={
														data?.traefik?.enabled
															? t("Installed: {version}", {
																	version: data?.traefik?.version,
																})
															: undefined
													}
												/>
											</>
										)}
										<StatusRow
											label={t("Main Directory Created")}
											isEnabled={data?.isMainDirectoryInstalled}
											description={
												data?.isMainDirectoryInstalled
													? t("Created")
													: t("Not Created")
											}
										/>
										<StatusRow
											label={t("Privilege Mode")}
											isEnabled={
												data?.privilegeMode === "root" ||
												data?.privilegeMode === "sudo"
											}
											description={
												data?.privilegeMode === "root"
													? t("Running as root")
													: data?.privilegeMode === "sudo"
														? t("Running with sudo")
														: t("No sudo access (required for non-root)")
											}
										/>
										<StatusRow
											label={t("Docker Group")}
											isEnabled={data?.dockerGroupMember}
											description={
												data?.dockerGroupMember
													? t("User is in docker group")
													: t("User is not in docker group")
											}
										/>
									</div>
								</div>
							</div>
						)}
					</CardContent>
				</Card>
			</div>
		</CardContent>
	);
};
