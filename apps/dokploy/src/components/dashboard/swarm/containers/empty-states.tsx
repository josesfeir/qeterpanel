import { Link } from "@tanstack/react-router";
import {
	AlertCircle,
	AlertTriangle,
	ExternalLink,
	Info,
	RefreshCw,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { t } from "~/lib/i18n";
import type { ContainerInfo } from "./types";

export const DocLinks = () => (
	<div className="flex flex-col gap-1 pt-2 border-t mt-2">
		<p className="text-xs font-medium text-muted-foreground">
			{t("Helpful resources:")}
		</p>
		<div className="flex flex-wrap gap-x-4 gap-y-1">
			<a
				href="https://github.com/josesfeir/qeterpanel/blob/main/docs/ayuda.md"
				target="_blank"
				rel="noopener noreferrer"
				className="text-xs text-primary underline underline-offset-4 inline-flex items-center gap-1"
			>
				{t("QeterPanel Documentation")}
				<ExternalLink className="h-3 w-3" />
			</a>
			<a
				href="https://docs.docker.com/engine/swarm/"
				target="_blank"
				rel="noopener noreferrer"
				className="text-xs text-primary underline underline-offset-4 inline-flex items-center gap-1"
			>
				{t("Docker Swarm Guide")}
				<ExternalLink className="h-3 w-3" />
			</a>
			<Link
				to="/dashboard/docker"
				search={{ tab: "swarm", subtab: "nodes" }}
				className="text-xs text-primary underline underline-offset-4 inline-flex items-center gap-1"
			>
				{t("Cluster Settings")}
			</Link>
		</div>
	</div>
);

interface SwarmNotAvailableProps {
	errorMessage?: string;
	onRetry: () => void;
}

export const SwarmNotAvailable = ({
	errorMessage,
	onRetry,
}: SwarmNotAvailableProps) => (
	<div className="flex flex-col gap-4 py-6 max-w-2xl mx-auto">
		<Alert variant="destructive">
			<AlertTriangle className="h-4 w-4" />
			<AlertTitle>{t("Swarm Not Available")}</AlertTitle>
			<AlertDescription>
				{t("Could not reach Docker Swarm.")}{" "}
				{errorMessage && (
					<span className="block mt-1 text-xs opacity-80">{errorMessage}</span>
				)}
			</AlertDescription>
		</Alert>
		<div className="space-y-3 text-sm text-muted-foreground">
			<p>
				{t(
					"This feature requires Docker Swarm to be initialized and active. To get started:",
				)}
			</p>
			<ol className="list-decimal list-inside space-y-2 ml-1">
				<li>
					{t("Initialize Swarm on your server:")}{" "}
					<code className="bg-muted px-1.5 py-0.5 rounded text-xs">
						docker swarm init
					</code>
				</li>
				<li>
					{t("Verify it's active:")}{" "}
					<code className="bg-muted px-1.5 py-0.5 rounded text-xs">
						docker info | grep Swarm
					</code>
				</li>
				<li>
					{t("Check the")}{" "}
					<Link
						to="/dashboard/docker"
						search={{ tab: "swarm", subtab: "nodes" }}
						className="text-primary underline underline-offset-4"
					>
						{t("Cluster Settings")}
					</Link>{" "}
					{t("page to manage your swarm nodes")}
				</li>
			</ol>
			<DocLinks />
		</div>
		<Button variant="outline" size="sm" className="w-fit" onClick={onRetry}>
			<RefreshCw className="h-4 w-4 mr-2" />
			{t("Retry")}
		</Button>
	</div>
);

interface ServicesErrorProps {
	errorMessage?: string;
	onRetry: () => void;
}

export const ServicesError = ({
	errorMessage,
	onRetry,
}: ServicesErrorProps) => (
	<div className="flex flex-col gap-4 py-6 max-w-2xl mx-auto">
		<Alert variant="destructive">
			<AlertTriangle className="h-4 w-4" />
			<AlertTitle>{t("Failed to Load Services")}</AlertTitle>
			<AlertDescription>
				{t("Swarm is reachable but service listing failed.")}{" "}
				{errorMessage && (
					<span className="block mt-1 text-xs opacity-80">{errorMessage}</span>
				)}
			</AlertDescription>
		</Alert>
		<div className="space-y-3 text-sm text-muted-foreground">
			<p>{t("This could be caused by:")}</p>
			<ul className="list-disc list-inside space-y-1 ml-1">
				<li>{t("Permission issues running Docker commands on the server")}</li>
				<li>{t("Docker daemon not responding")}</li>
				<li>
					{t("Network connectivity issues to a remote server — check")}{" "}
					<Link
						to="/dashboard/docker"
						search={{ tab: "swarm", subtab: "nodes" }}
						className="text-primary underline underline-offset-4"
					>
						{t("Cluster Settings")}
					</Link>
				</li>
			</ul>
		</div>
		<Button variant="outline" size="sm" className="w-fit" onClick={onRetry}>
			<RefreshCw className="h-4 w-4 mr-2" />
			{t("Retry")}
		</Button>
	</div>
);

interface NoServicesProps {
	nodeCount: number;
	onRefresh: () => void;
}

export const NoServices = ({ nodeCount, onRefresh }: NoServicesProps) => (
	<div className="flex flex-col gap-4 py-6 max-w-2xl mx-auto">
		<Alert>
			<Info className="h-4 w-4" />
			<AlertTitle>{t("No Swarm Services Found")}</AlertTitle>
			<AlertDescription>
				{t("Docker Swarm is active with")}{" "}
				<strong>
					{nodeCount} {t("node(s)")}
				</strong>
				{t(", but there are no application services running in the swarm.")}
			</AlertDescription>
		</Alert>
		<div className="space-y-3 text-sm text-muted-foreground">
			<p>
				{t("This view shows containers deployed as")}{" "}
				<strong>{t("Swarm services")}</strong>
				{t(". Standalone or Docker Compose containers won't appear here.")}
			</p>
			<p>
				{t("To see containers in this view, make sure your applications are:")}
			</p>
			<ol className="list-decimal list-inside space-y-2 ml-1">
				<li>
					<strong>{t("Deployed as Swarm services")}</strong>{" "}
					{t(
						"— Applications in QeterPanel deploy to Swarm by default. Docker Compose projects need to use",
					)}{" "}
					<code className="bg-muted px-1.5 py-0.5 rounded text-xs">Stack</code>{" "}
					{t("type (not")}{" "}
					<code className="bg-muted px-1.5 py-0.5 rounded text-xs">
						Docker Compose
					</code>
					{t(") to run as Swarm services.")}
				</li>
				<li>
					<strong>{t("Using a registry")}</strong>{" "}
					{t(
						"(for multi-node setups) — Worker nodes need to pull images from a shared registry. Configure one in",
					)}{" "}
					<Link
						to="/dashboard/docker"
						search={{ tab: "swarm", subtab: "nodes" }}
						className="text-primary underline underline-offset-4"
					>
						{t("Cluster Settings")}
					</Link>
					.
				</li>
				<li>
					<strong>{t("Successfully built and deployed")}</strong>{" "}
					{t("— Check your project's deployment logs for errors.")}
				</li>
			</ol>
			<DocLinks />
		</div>
		<Button variant="outline" size="sm" className="w-fit" onClick={onRefresh}>
			<RefreshCw className="h-4 w-4 mr-2" />
			{t("Refresh")}
		</Button>
	</div>
);

interface NoRunningContainersProps {
	serviceCount: number;
	containers: ContainerInfo[];
	onRefresh: () => void;
}

export const NoRunningContainers = ({
	serviceCount,
	containers,
	onRefresh,
}: NoRunningContainersProps) => {
	const hasErrors = containers.some((c) => c.Error && c.Error.trim() !== "");
	return (
		<div className="flex flex-col gap-4 py-6 max-w-2xl mx-auto">
			<Alert>
				<AlertTriangle className="h-4 w-4" />
				<AlertTitle>{t("No Running Containers")}</AlertTitle>
				<AlertDescription>
					{t("Found")}{" "}
					<strong>
						{serviceCount} {t("service(s)")}
					</strong>{" "}
					{t("in the swarm, but none have running containers.")}
				</AlertDescription>
			</Alert>
			{hasErrors && (
				<Alert variant="destructive">
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>{t("Container Errors Detected")}</AlertTitle>
					<AlertDescription>
						<ul className="list-disc list-inside space-y-1 mt-1">
							{containers
								.filter((c) => c.Error && c.Error.trim() !== "")
								.slice(0, 5)
								.map((c) => (
									<li key={c.ID} className="text-xs">
										<strong>{c.Name}</strong>: {c.Error}
									</li>
								))}
						</ul>
					</AlertDescription>
				</Alert>
			)}
			<div className="space-y-3 text-sm text-muted-foreground">
				<p>{t("This can happen when:")}</p>
				<ul className="list-disc list-inside space-y-2 ml-1">
					<li>{t("Services are scaled to 0 replicas")}</li>
					<li>
						{t(
							"Containers are failing to start — check deployment logs for errors",
						)}
					</li>
					<li>
						{t("Images can't be pulled on worker nodes — verify your")}{" "}
						<Link
							to="/dashboard/docker"
							search={{ tab: "swarm", subtab: "nodes" }}
							className="text-primary underline underline-offset-4"
						>
							{t("registry configuration")}
						</Link>
					</li>
					<li>
						{t(
							"Node constraints prevent scheduling — check placement rules in your app's Cluster settings",
						)}
					</li>
				</ul>
				<DocLinks />
			</div>
			<Button variant="outline" size="sm" className="w-fit" onClick={onRefresh}>
				<RefreshCw className="h-4 w-4 mr-2" />
				{t("Refresh")}
			</Button>
		</div>
	);
};
