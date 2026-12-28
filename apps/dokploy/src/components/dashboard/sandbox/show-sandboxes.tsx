import { Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { Box, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DateTooltip } from "~/components/shared/date-tooltip";
import { DialogAction } from "~/components/shared/dialog-action";
import { Button } from "~/components/ui/button";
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
import { SandboxStatusBadge } from "./sandbox-status-badge";

export const formatExpiresIn = (expiresAt: Date | null, status: string) => {
	if (status !== "running" || !expiresAt) return "—";
	if (expiresAt.getTime() <= Date.now()) return "expired";
	return formatDistanceToNow(expiresAt, { addSuffix: true });
};

interface Props {
	serverId?: string;
}

export const ShowSandboxes = ({ serverId }: Props) => {
	const utils = api.useUtils();
	const { data: permissions } = api.user.getPermissions.useQuery();
	const { data: sandboxes, isLoading } = api.sandbox.list.useQuery(
		{ serverId: serverId ?? null },
		{ refetchInterval: 10_000 },
	);
	const { mutateAsync: kill } = api.sandbox.kill.useMutation();

	if (isLoading) {
		return (
			<div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
				{t("Loading...")}
			</div>
		);
	}

	if (!sandboxes || sandboxes.length === 0) {
		return (
			<div className="flex min-h-[40vh] w-full flex-col items-center justify-center gap-2">
				<Box className="size-8 text-muted-foreground" />
				<span className="font-medium text-muted-foreground">
					{t(
						"No sandboxes on this server yet. Create one from the UI or through the API.",
					)}
				</span>
			</div>
		);
	}

	return (
		<div className="rounded-lg border overflow-x-auto">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t("Name")}</TableHead>
						<TableHead>{t("Image")}</TableHead>
						<TableHead>{t("Status")}</TableHead>
						<TableHead>{t("CPU / RAM")}</TableHead>
						<TableHead>{t("Expires")}</TableHead>
						<TableHead>{t("Created")}</TableHead>
						<TableHead className="text-right">{t("Actions")}</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{sandboxes.map((sandbox) => (
						<TableRow key={sandbox.sandboxId}>
							<TableCell className="font-medium">
								<Link
									to="/dashboard/sandboxes/$sandboxId"
									params={{ sandboxId: sandbox.sandboxId }}
									className="hover:underline"
								>
									{sandbox.name}
								</Link>
							</TableCell>
							<TableCell className="font-mono text-xs">
								{sandbox.image}
							</TableCell>
							<TableCell>
								<SandboxStatusBadge status={sandbox.status} />
							</TableCell>
							<TableCell className="text-sm">
								{sandbox.cpu} {t("vCPU /")} {sandbox.memoryMb} {t("MB")}
							</TableCell>
							<TableCell className="text-sm text-muted-foreground">
								{formatExpiresIn(sandbox.expiresAt, sandbox.status)}
							</TableCell>
							<TableCell className="text-sm">
								<DateTooltip date={sandbox.createdAt} />
							</TableCell>
							<TableCell className="text-right">
								{sandbox.status === "running" &&
									permissions?.sandbox.create && (
										<DialogAction
											title={t("Kill sandbox")}
											description={t(
												'The container for "{name}" will be stopped and removed.',
												{ name: sandbox.name },
											)}
											onClick={async () => {
												await kill({ sandboxId: sandbox.sandboxId })
													.then(() => {
														toast.success(t("Sandbox killed"));
														utils.sandbox.list.invalidate();
													})
													.catch(() =>
														toast.error(t("Error killing the sandbox")),
													);
											}}
										>
											<Button variant="ghost" size="icon">
												<Trash2 className="size-4 text-destructive" />
											</Button>
										</DialogAction>
									)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
};
