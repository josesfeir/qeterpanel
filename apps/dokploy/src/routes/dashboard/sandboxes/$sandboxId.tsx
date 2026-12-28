import {
	createFileRoute,
	Link,
	redirect,
	useNavigate,
} from "@tanstack/react-router";
import { ArrowLeft, Skull, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ExtendSandboxTimeout } from "~/components/dashboard/sandbox/extend-sandbox-timeout";
import { SandboxConsole } from "~/components/dashboard/sandbox/sandbox-console";
import { SandboxStatusBadge } from "~/components/dashboard/sandbox/sandbox-status-badge";
import { formatExpiresIn } from "~/components/dashboard/sandbox/show-sandboxes";
import { DateTooltip } from "~/components/shared/date-tooltip";
import { DialogAction } from "~/components/shared/dialog-action";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { pageTitle } from "~/lib/head";
import { t } from "~/lib/i18n";
import { api } from "~/utils/api";

export const Route = createFileRoute("/dashboard/sandboxes/$sandboxId")({
	loader: async ({ context, params }) => {
		const sandbox = await context.trpc.sandbox.one
			.fetch({ sandboxId: params.sandboxId })
			.catch(() => null);
		if (!sandbox) {
			throw redirect({ to: "/" });
		}
		return { name: sandbox.name };
	},
	head: ({ matches, loaderData }) =>
		pageTitle(matches, t("Sandbox: {name}", { name: loaderData?.name })),
	component: SandboxPage,
});

const Field = ({ label, value }: { label: string; value: React.ReactNode }) => (
	<div className="flex flex-col gap-1">
		<span className="text-xs uppercase tracking-wide text-muted-foreground">
			{label}
		</span>
		<span className="text-sm font-medium break-all">{value}</span>
	</div>
);

function SandboxPage() {
	const { sandboxId } = Route.useParams();
	const navigate = useNavigate();
	const utils = api.useUtils();
	const { data, refetch } = api.sandbox.one.useQuery(
		{ sandboxId },
		{ refetchInterval: 10_000 },
	);
	const { data: permissions } = api.user.getPermissions.useQuery();
	const { mutateAsync: kill, isPending: isKilling } =
		api.sandbox.kill.useMutation();
	const { mutateAsync: remove } = api.sandbox.remove.useMutation();
	const listHref = "/dashboard/sandboxes";
	const isRunning = data?.status === "running";

	return (
		<div className="pb-10">
			<Card className="rounded-md bg-card ring-1 ring-border w-full">
				<div className="rounded-md bg-card ">
					<CardHeader className="flex flex-row flex-wrap justify-between items-start gap-4">
						<div className="flex flex-col gap-2">
							<CardTitle className="text-xl flex items-center gap-2">
								{data?.name}
								{data && <SandboxStatusBadge status={data.status} />}
							</CardTitle>
							<span className="text-sm text-muted-foreground font-mono">
								{data?.sandboxId}
							</span>
						</div>
						<div className="flex flex-col items-end gap-2">
							<Badge>{data?.server?.name || t("QeterPanel Server")}</Badge>
							<div className="flex flex-wrap gap-2 justify-end">
								<Link to={listHref}>
									<Button variant="outline">
										<ArrowLeft className="size-4" />
										{t("Sandboxes")}
									</Button>
								</Link>
								{isRunning && permissions?.sandbox.create && (
									<ExtendSandboxTimeout
										sandboxId={sandboxId}
										currentTimeoutMs={data?.timeoutMs ?? 300_000}
									/>
								)}
								{isRunning && permissions?.sandbox.create && (
									<DialogAction
										title={t("Kill sandbox")}
										description={t(
											"The container will be stopped and removed. Files inside it are lost.",
										)}
										onClick={async () => {
											await kill({ sandboxId })
												.then(async () => {
													toast.success(t("Sandbox killed"));
													await refetch();
												})
												.catch(() =>
													toast.error(t("Error killing the sandbox")),
												);
										}}
									>
										<Button variant="destructive" isLoading={isKilling}>
											<Skull className="size-4" />
											{t("Kill")}
										</Button>
									</DialogAction>
								)}
								{permissions?.sandbox.delete && (
									<DialogAction
										title={t("Delete sandbox")}
										description={t(
											"Removes the sandbox record (and its container if still running).",
										)}
										onClick={async () => {
											await remove({ sandboxId })
												.then(async () => {
													toast.success(t("Sandbox deleted"));
													await utils.sandbox.list.invalidate();
													navigate({ to: listHref });
												})
												.catch(() =>
													toast.error(t("Error deleting the sandbox")),
												);
										}}
									>
										<Button variant="ghost" size="icon">
											<Trash2 className="size-4 text-destructive" />
										</Button>
									</DialogAction>
								)}
							</div>
						</div>
					</CardHeader>
					<CardContent className="flex flex-col gap-6 py-8 border-t px-3 sm:px-6">
						<Card className="bg-background">
							<CardHeader>
								<CardTitle className="text-xl">{t("Details")}</CardTitle>
							</CardHeader>
							<CardContent className="grid grid-cols-2 md:grid-cols-4 gap-6">
								<Field label={t("Image")} value={data?.image} />
								<Field
									label={t("Template")}
									value={data?.template ?? "custom"}
								/>
								<Field label="CPU" value={`${data?.cpu} vCPU`} />
								<Field label={t("Memory")} value={`${data?.memoryMb} MB`} />
								<Field label={t("PIDs limit")} value={data?.pidsLimit} />
								<Field label={t("Network")} value={data?.networkMode} />
								<Field
									label={t("Runtime")}
									value={data?.runtime ?? "default"}
								/>
								<Field label={t("Workdir")} value={data?.workdir} />
								<Field
									label={t("User")}
									value={data?.user ?? "image default"}
								/>
								<Field
									label={t("Timeout")}
									value={`${Math.round((data?.timeoutMs ?? 0) / 60_000)} min`}
								/>
								<Field
									label={t("Expires")}
									value={
										data ? formatExpiresIn(data.expiresAt, data.status) : "—"
									}
								/>
								<Field
									label={t("Hard limit")}
									value={
										data ? (
											<DateTooltip date={data.deadlineAt.toISOString()} />
										) : (
											"—"
										)
									}
								/>
								<Field
									label={t("Created")}
									value={data ? <DateTooltip date={data.createdAt} /> : "—"}
								/>
								<Field
									label={t("Container")}
									value={
										<span className="font-mono text-xs">
											{data?.containerId?.slice(0, 12) ?? "—"}
										</span>
									}
								/>
							</CardContent>
						</Card>
						{permissions?.sandbox.create && (
							<SandboxConsole
								sandboxId={sandboxId}
								enabled={isRunning}
								workdir={data?.workdir ?? "/"}
							/>
						)}
					</CardContent>
				</div>
			</Card>
		</div>
	);
}
