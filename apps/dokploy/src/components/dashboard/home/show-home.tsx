import { Link, type LinkProps, linkOptions } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { ArrowRight, Server } from "lucide-react";
import { useMemo } from "react";
import { TreeBar } from "~/components/progress-tree/tree-bar";
import { Contours } from "~/components/shared/contours";
import { SurveyMark } from "~/components/shared/survey-mark";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader } from "~/components/ui/card";
import { useT } from "~/lib/i18n";
import { pluralize } from "~/lib/utils";
import { api } from "~/utils/api";

type DeploymentStatus = "idle" | "running" | "done" | "error";

const statusLabel: Record<DeploymentStatus, string> = {
	done: "Done",
	running: "Running",
	error: "Error",
	idle: "Idle",
};

function getServiceInfo(d: any) {
	const app = d.application;
	const comp = d.compose;
	const serverName: string =
		d.server?.name ?? app?.server?.name ?? comp?.server?.name ?? "QeterPanel";
	if (app?.environment?.project && app.environment) {
		return {
			name: app.name as string,
			environment: app.environment.name as string,
			projectName: app.environment.project.name as string,
			serverName,
			link: linkOptions({
				to: "/dashboard/project/$projectId/environment/$environmentId/services/application/$applicationId",
				params: {
					projectId: app.environment.project.projectId,
					environmentId: app.environment.environmentId,
					applicationId: app.applicationId,
				},
			}),
		};
	}
	if (comp?.environment?.project && comp.environment) {
		return {
			name: comp.name as string,
			environment: comp.environment.name as string,
			projectName: comp.environment.project.name as string,
			serverName,
			link: linkOptions({
				to: "/dashboard/project/$projectId/environment/$environmentId/services/compose/$composeId",
				params: {
					projectId: comp.environment.project.projectId,
					environmentId: comp.environment.environmentId,
					composeId: comp.composeId,
				},
			}),
		};
	}
	return null;
}

function StatCard({
	label,
	value,
	delta,
	to,
}: {
	label: string;
	value: string;
	delta?: string;
	to?: LinkProps["to"];
}) {
	const content = (
		<div
			className={`flex h-full flex-col gap-3 bg-card p-5 ${
				to ? "cursor-pointer transition-colors hover:bg-secondary/60" : ""
			}`}
		>
			<span className="q-label text-label">{label}</span>
			<div className="flex flex-col gap-1">
				<span className="text-4xl font-semibold text-heading tracking-[-0.03em] [font-stretch:80%]">
					{value}
				</span>
				{delta && (
					<span className="text-xs text-muted-foreground">{delta}</span>
				)}
			</div>
		</div>
	);

	if (to) {
		return (
			<Link to={to} className="block h-full">
				{content}
			</Link>
		);
	}

	return content;
}

function StatusListCard({
	label,
	items,
}: {
	label: string;
	items: { status: DeploymentStatus; label: string; count: number }[];
}) {
	return (
		<div className="flex h-full flex-col gap-3 bg-card p-5">
			<span className="q-label text-label">{label}</span>
			<ul className="flex flex-col gap-1.5">
				{items.map((item) => (
					<li key={item.label} className="flex items-center gap-2.5 text-sm">
						<SurveyMark status={item.status} />
						<span className="font-semibold tabular-nums w-8">{item.count}</span>
						<span className="text-muted-foreground">{item.label}</span>
					</li>
				))}
			</ul>
		</div>
	);
}

export const ShowHome = () => {
	const t = useT();
	const { data: auth } = api.user.get.useQuery();
	const { data: homeStats } = api.project.homeStats.useQuery();
	const { data: permissions } = api.user.getPermissions.useQuery();
	const canReadDeployments = !!permissions?.deployment.read;
	const canReadLogs = !!permissions?.logs.read;
	const { data: deployments } = api.deployment.allCentralized.useQuery(
		undefined,
		{
			enabled: canReadDeployments,
			refetchInterval: 10000,
		},
	);

	const firstName = auth?.user?.firstName?.trim();

	const totals = homeStats ?? {
		projects: 0,
		environments: 0,
		applications: 0,
		compose: 0,
		databases: 0,
		services: 0,
	};
	const statusBreakdown = homeStats?.status ?? {
		running: 0,
		error: 0,
		idle: 0,
	};

	const recentDeployments = useMemo(() => {
		if (!deployments) return [];
		return [...deployments]
			.sort(
				(a, b) =>
					new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
			)
			.slice(0, 10);
	}, [deployments]);

	const deployStats = useMemo(() => {
		const now = Date.now();
		const weekMs = 7 * 24 * 60 * 60 * 1000;
		const lastStart = now - weekMs;
		const prevStart = now - 2 * weekMs;

		const last: NonNullable<typeof deployments> = [];
		const prev: NonNullable<typeof deployments> = [];
		for (const d of deployments ?? []) {
			const t = new Date(d.createdAt).getTime();
			if (t >= lastStart) last.push(d);
			else if (t >= prevStart) prev.push(d);
		}

		const lastCount = last.length;
		const prevCount = prev.length;
		let delta: string | undefined;
		if (prevCount > 0) {
			const pct = Math.round(((lastCount - prevCount) / prevCount) * 100);
			delta = `${pct >= 0 ? "+" : ""}${pct}% ${t("vs previous 7 days")}`;
		} else if (lastCount > 0) {
			delta = t("no prior data");
		} else {
			delta = t("no activity yet");
		}

		return { value: String(lastCount), delta };
	}, [deployments, t]);

	return (
		<div className="w-full">
			<Card className="h-full rounded-md bg-card ring-1 ring-border min-h-[85vh]">
				<CardHeader className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
					<h1 className="text-2xl font-semibold tracking-[-0.02em] [font-stretch:92%]">
						{firstName ? `${t("Hello")}, ${firstName}` : t("Hello")}
					</h1>
					<Button asChild variant="secondary" className="w-fit">
						<Link to="/dashboard/projects">
							{t("Go to projects")}
							<ArrowRight className="size-4" />
						</Link>
					</Button>
				</CardHeader>
				<CardContent className="flex flex-col gap-6 pt-6">
					<TreeBar />
					<div className="grid grid-cols-1 gap-px overflow-hidden rounded-md border bg-border sm:grid-cols-2 lg:grid-cols-4">
						<StatCard
							label={t("Projects")}
							value={String(totals.projects)}
							delta={`${totals.environments} ${t(totals.environments === 1 ? "environment" : "environments")}`}
							to="/dashboard/projects"
						/>
						<StatCard
							label={t("Services")}
							value={String(totals.services)}
							delta={`${pluralize(totals.applications, "app")} · ${totals.compose} compose · ${pluralize(totals.databases, "database")}`}
						/>
						<StatCard
							label={t("Deployments in 7 days")}
							value={deployStats.value}
							delta={deployStats.delta}
						/>
						<StatusListCard
							label={t("Status")}
							items={[
								{
									status: "done",
									label: t("running"),
									count: statusBreakdown.running,
								},
								{
									status: "error",
									label: t("errored"),
									count: statusBreakdown.error,
								},
								{
									status: "idle",
									label: t("idle"),
									count: statusBreakdown.idle,
								},
							]}
						/>
					</div>

					<div className="overflow-hidden rounded-md border">
						<div className="flex items-center justify-between px-5 py-4 border-b">
							<h2 className="q-label">{t("Recent deployments")}</h2>
							{canReadDeployments && (
								<Link
									to="/dashboard/overview"
									search={{ tab: "deployments" }}
									className="text-xs text-muted-foreground hover:text-foreground transition-colors"
								>
									{t("View all")} →
								</Link>
							)}
						</div>
						{!canReadDeployments ? (
							<div className="relative min-h-[320px] flex flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground p-10">
								<Contours className="opacity-[0.12]" />
								<SurveyMark status="idle" className="size-4" />
								<span>
									{t("You do not have permission to view deployments.")}
								</span>
							</div>
						) : recentDeployments.length === 0 ? (
							<div className="relative min-h-[320px] flex flex-col items-center justify-center gap-3 text-center text-sm text-muted-foreground p-10">
								<Contours className="opacity-[0.12]" />
								<SurveyMark status="idle" className="size-4" />
								<span>{t("No deployments yet.")}</span>
							</div>
						) : (
							<ul className="divide-y">
								{recentDeployments.map((d) => {
									const info = getServiceInfo(d);
									if (!info) return null;
									const status = (d.status ?? "idle") as DeploymentStatus;
									return (
										<li
											key={d.deploymentId}
											className="flex items-center hover:bg-muted/40 transition-colors"
										>
											<Link
												{...info.link}
												className="flex flex-1 min-w-0 items-center gap-4 py-4 pl-5 last:pr-5"
											>
												<SurveyMark status={status} />
												<div className="flex flex-col min-w-0 flex-1">
													<span className="text-sm truncate">{info.name}</span>
													<span className="text-xs text-muted-foreground truncate">
														{info.projectName} · {info.environment}
													</span>
												</div>
												<span className="text-xs text-muted-foreground w-36 hidden lg:flex items-center justify-end gap-1.5 truncate">
													<Server className="size-3 shrink-0" />
													<span className="truncate">{info.serverName}</span>
												</span>
												<span className="text-xs text-muted-foreground w-20 text-right hidden sm:inline">
													{t(statusLabel[status] ?? "Idle")}
												</span>
												<span className="text-xs text-muted-foreground w-24 text-right hidden md:inline">
													{formatDistanceToNow(new Date(d.createdAt), {
														addSuffix: true,
													})}
												</span>
											</Link>
											{canReadLogs && (
												<Link
													{...info.link}
													search={{ tab: "logs" }}
													className="py-4 pl-4 pr-5 text-xs text-muted-foreground hover:text-foreground transition-colors"
												>
													{t("Logs")} →
												</Link>
											)}
										</li>
									);
								})}
							</ul>
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
};
