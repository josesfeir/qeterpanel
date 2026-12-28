import { AlertBlock } from "~/components/shared/alert-block";
import { Badge } from "~/components/ui/badge";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "~/components/ui/table";
import { t } from "~/lib/i18n";
import { api } from "~/utils/api";
import { ErrorState, LoadingState, SectionHeader } from "./section-header";

const RISK_BADGES = {
	critical: {
		variant: "red",
		get label() {
			return t("Critical");
		},
	},
	high: {
		variant: "orange",
		get label() {
			return t("High");
		},
	},
	medium: {
		variant: "yellow",
		get label() {
			return t("Review");
		},
	},
	info: {
		variant: "blank",
		get label() {
			return t("Expected");
		},
	},
} as const;

interface Props {
	serverId: string;
}

export const ExposedPortsTab = ({ serverId }: Props) => {
	const { data, isPending, isError, error, refetch, isRefetching } =
		api.serverSecurity.exposedPorts.useQuery({ serverId }, { retry: false });

	if (isPending)
		return <LoadingState label={t("Scanning listening ports...")} />;
	if (isError)
		return (
			<ErrorState
				message={t(error.message)}
				onRetry={() => refetch()}
				isRetrying={isRefetching}
			/>
		);

	const ports = data?.ports ?? [];
	const ufw = data?.ufw;
	const risky = ports.filter(
		(port) => port.risk === "critical" || port.risk === "high",
	);
	const hasDockerPorts = ports.some((port) => port.dockerName);

	return (
		<div className="flex flex-col gap-4">
			<SectionHeader
				title={t("Exposed Ports")}
				description={t("Ports listening on a public interface of this server.")}
				onRefresh={() => refetch()}
				isRefreshing={isRefetching}
			/>

			<div className="flex flex-wrap items-center gap-3 rounded-lg border p-4 text-sm">
				<span className="font-medium">{t("Firewall (UFW)")}</span>
				{!ufw?.installed ? (
					<Badge variant="blank">{t("Not installed")}</Badge>
				) : (
					<>
						<Badge variant={ufw.active ? "green" : "red"}>
							{ufw.active ? t("Active") : t("Inactive")}
						</Badge>
						{ufw.active && ufw.defaultIncoming && (
							<span className="text-muted-foreground">
								{t("Default incoming:")}{" "}
								<span className="font-medium text-foreground">
									{ufw.defaultIncoming}
								</span>
							</span>
						)}
					</>
				)}
			</div>

			{risky.length > 0 && (
				<AlertBlock type="error">
					{risky.length} {t("sensitive")}{" "}
					{risky.length === 1 ? t("port is") : t("ports are")}{" "}
					{t(
						"reachable from outside. Unless they are meant to be public, stop publishing them or restrict access with a firewall at your cloud provider.",
					)}
				</AlertBlock>
			)}
			{hasDockerPorts && (
				<AlertBlock type="warning">
					{t(
						"Ports published by Docker bypass UFW rules: blocking them in UFW does not make them private.",
					)}
				</AlertBlock>
			)}

			<div className="rounded-lg border">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>{t("Port")}</TableHead>
							<TableHead>{t("Service")}</TableHead>
							<TableHead>{t("Process")}</TableHead>
							<TableHead>{t("Listening on")}</TableHead>
							<TableHead>{t("Risk")}</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{ports.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={5}
									className="text-center text-muted-foreground"
								>
									{t("No public ports found")}
								</TableCell>
							</TableRow>
						) : (
							ports.map((port) => {
								const badge = RISK_BADGES[port.risk];
								return (
									<TableRow key={`${port.protocol}/${port.port}`}>
										<TableCell className="font-mono">
											{port.port}/{port.protocol}
										</TableCell>
										<TableCell>{port.label ?? t("Unknown")}</TableCell>
										<TableCell>
											<div className="flex flex-col">
												<span>{port.dockerName ?? port.process ?? "-"}</span>
												{port.dockerName && (
													<span className="text-xs text-muted-foreground">
														Docker
													</span>
												)}
											</div>
										</TableCell>
										<TableCell className="font-mono text-xs">
											{port.addresses.join(", ")}
										</TableCell>
										<TableCell>
											<Badge variant={badge.variant}>{badge.label}</Badge>
										</TableCell>
									</TableRow>
								);
							})
						)}
					</TableBody>
				</Table>
			</div>
		</div>
	);
};
