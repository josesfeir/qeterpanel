import { createFileRoute, redirect } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { ContainerFreeMonitoring } from "~/components/dashboard/monitoring/free/container/show-free-container-monitoring";
import { ShowPaidMonitoring } from "~/components/dashboard/monitoring/paid/servers/show-paid-monitoring";
import { Card } from "~/components/ui/card";
import { useLocalStorage } from "~/hooks/useLocalStorage";
import { t } from "~/lib/i18n";
import { api } from "~/utils/api";

const BASE_URL = "http://localhost:3001/metrics";

const DEFAULT_TOKEN = "metrics";

export const Route = createFileRoute("/dashboard/monitoring")({
	beforeLoad: async ({ context }) => {
		if (await context.trpc.settings.isCloud.fetch()) {
			throw redirect({ to: "/dashboard/home" });
		}
		const permissions = await context.trpc.user.getPermissions
			.fetch()
			.catch(() => null);
		if (!permissions?.monitoring.read || !permissions.docker.read) {
			throw redirect({ to: "/dashboard/home" });
		}
	},
	component: Dashboard,
});

function Dashboard() {
	const [toggleMonitoring, _setToggleMonitoring] = useLocalStorage(
		"monitoring-enabled",
		false,
	);

	const { data: monitoring, isPending } = api.user.getMetricsToken.useQuery();
	return (
		<div className="space-y-4 pb-10">
			{/* <AlertBlock>
				You are watching the <strong>Free</strong> plan.{" "}
				<a
					href="https://dokploy.com#pricing"
					target="_blank"
					className="underline"
					rel="noreferrer"
				>
					Upgrade
				</a>{" "}
				to get more features.
			</AlertBlock> */}
			{isPending ? (
				<Card className="rounded-md bg-card ring-1 ring-border  mx-auto  items-center">
					<div className="rounded-md bg-card flex  px-4 w-full min-h-[50vh] justify-center items-center text-muted-foreground">
						{t("Loading...")} <Loader2 className="h-4 w-4 animate-spin" />
					</div>
				</Card>
			) : (
				<>
					{/* {monitoring?.enabledFeatures && (
						<div className="flex flex-row border w-fit p-4 rounded-lg items-center gap-2">
							<Label className="text-muted-foreground">Change Monitoring</Label>
							<Switch
								checked={toggleMonitoring}
								onCheckedChange={setToggleMonitoring}
							/>
						</div>
					)} */}
					{toggleMonitoring ? (
						<Card className="rounded-md bg-card ring-1 ring-border  mx-auto">
							<div className="rounded-md bg-card ">
								<ShowPaidMonitoring
									BASE_URL={
										process.env.NODE_ENV === "production"
											? `http://${monitoring?.serverIp}:${monitoring?.metricsConfig?.server?.port}/metrics`
											: BASE_URL
									}
									token={
										process.env.NODE_ENV === "production"
											? monitoring?.metricsConfig?.server?.token
											: DEFAULT_TOKEN
									}
								/>
							</div>
						</Card>
					) : (
						<Card className="h-full rounded-md bg-card ring-1 ring-border">
							<div className="rounded-md bg-card  p-4 sm:p-6">
								<ContainerFreeMonitoring appName="dokploy" />
							</div>
						</Card>
					)}
				</>
			)}
		</div>
	);
}
