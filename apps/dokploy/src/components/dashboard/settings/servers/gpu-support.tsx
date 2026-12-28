import { CheckCircle2, Cpu, Loader2, RefreshCw, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertBlock } from "~/components/shared/alert-block";
import { DialogAction } from "~/components/shared/dialog-action";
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

interface GPUSupportProps {
	serverId?: string;
}

export function GPUSupport({ serverId }: GPUSupportProps) {
	const [isLoading, setIsLoading] = useState(false);
	const [isRefreshing, setIsRefreshing] = useState(false);
	const utils = api.useContext();

	const {
		data: gpuStatus,
		isLoading: isChecking,
		refetch,
	} = api.settings.checkGPUStatus.useQuery(
		{ serverId },
		{
			enabled: serverId !== undefined,
		},
	);

	const setupGPU = api.settings.setupGPU.useMutation({
		onMutate: () => {
			setIsLoading(true);
		},
		onSuccess: async () => {
			toast.success(t("GPU support enabled successfully"));
			setIsLoading(false);
			await utils.settings.checkGPUStatus.invalidate({ serverId });
		},
		onError: (error) => {
			toast.error(
				t(error.message) ||
					t("Failed to enable GPU support. Please check server logs."),
			);
			setIsLoading(false);
		},
	});

	const handleRefresh = async () => {
		setIsRefreshing(true);
		try {
			await utils.settings.checkGPUStatus.invalidate({ serverId });
			await refetch();
		} catch {
			toast.error(t("Failed to refresh GPU status"));
		} finally {
			setIsRefreshing(false);
		}
	};
	useEffect(() => {
		handleRefresh();
	}, []);

	const handleEnableGPU = async () => {
		if (serverId === undefined) {
			toast.error(t("No server selected"));
			return;
		}

		try {
			await setupGPU.mutateAsync({ serverId });
		} catch {
			// Error handling is done in mutation's onError
		}
	};

	return (
		<CardContent className="p-0">
			<div className="flex flex-col gap-4">
				<Card className="bg-background">
					<CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
						<div className="flex flex-row gap-2 justify-between w-full items-end max-sm:flex-col">
							<div className="flex flex-col gap-1">
								<div className="flex items-center gap-2">
									<Cpu className="size-5" />
									<CardTitle className="text-xl">
										{t("GPU Configuration")}
									</CardTitle>
								</div>
								<CardDescription>
									{t("Configure and monitor GPU support")}
								</CardDescription>
							</div>
							<div className="flex items-center gap-2">
								<DialogAction
									title={t("Enable GPU Support?")}
									description={t(
										"This will enable GPU support for Docker Swarm on this server. Make sure you have the required hardware and drivers installed.",
									)}
									onClick={handleEnableGPU}
								>
									<Button
										isLoading={isLoading}
										disabled={isLoading || serverId === undefined || isChecking}
									>
										{isLoading
											? t("Loading...")
											: gpuStatus?.swarmEnabled
												? t("Reconfigure GPU")
												: t("Enable GPU")}
									</Button>
								</DialogAction>
								<Button
									size="icon"
									onClick={handleRefresh}
									disabled={isChecking || isRefreshing}
								>
									<RefreshCw
										className={`h-5 w-5 ${isChecking || isRefreshing ? "animate-spin" : ""}`}
									/>
								</Button>
							</div>
						</div>
					</CardHeader>

					<CardContent className="flex flex-col gap-4">
						<AlertBlock type="info">
							<div className="font-medium mb-2">
								{t("System Requirements:")}
							</div>
							<ul className="list-disc list-inside text-sm space-y-1">
								<li>{t("NVIDIA GPU hardware must be physically installed")}</li>
								<li>
									{t(
										"NVIDIA drivers must be installed and running (check with nvidia-smi)",
									)}
								</li>
								<li>
									{t(
										"NVIDIA Container Runtime must be installed (nvidia-container-runtime)",
									)}
								</li>
								<li>{t("User must have sudo/administrative privileges")}</li>
								<li>{t("System must support CUDA for GPU acceleration")}</li>
							</ul>
						</AlertBlock>

						{isChecking ? (
							<div className="flex items-center justify-center text-muted-foreground py-4">
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								<span>{t("Checking GPU status...")}</span>
							</div>
						) : (
							<div className="grid gap-4">
								{/* Prerequisites Section */}
								<div className="border rounded-lg p-4">
									<h3 className="text-lg font-semibold mb-1">
										{t("Prerequisites")}
									</h3>
									<p className="text-sm text-muted-foreground mb-4">
										{t("Shows all software checks and available hardware")}
									</p>
									<div className="grid gap-2.5">
										<StatusRow
											label={t("NVIDIA Driver")}
											isEnabled={gpuStatus?.driverInstalled}
											description={
												gpuStatus?.driverVersion
													? t("Installed (v{driverVersion})", {
															driverVersion: gpuStatus.driverVersion,
														})
													: t("Not Installed")
											}
										/>
										<StatusRow
											label={t("GPU Model")}
											value={gpuStatus?.gpuModel || "Not Detected"}
											showIcon={false}
										/>
										<StatusRow
											label={t("GPU Memory")}
											value={gpuStatus?.memoryInfo || "Not Available"}
											showIcon={false}
										/>
										<StatusRow
											label={t("Available GPUs")}
											value={gpuStatus?.availableGPUs || 0}
											showIcon={false}
										/>
										<StatusRow
											label={t("CUDA Support")}
											isEnabled={gpuStatus?.cudaSupport}
											description={
												gpuStatus?.cudaVersion
													? t("Available (v{cudaVersion})", {
															cudaVersion: gpuStatus.cudaVersion,
														})
													: t("Not Available")
											}
										/>
										<StatusRow
											label={t("NVIDIA Container Runtime")}
											isEnabled={gpuStatus?.runtimeInstalled}
											description={
												gpuStatus?.runtimeInstalled
													? t("Installed")
													: t("Not Installed")
											}
										/>
									</div>
								</div>

								{/* Configuration Status */}
								<div className="border rounded-lg p-4">
									<h3 className="text-lg font-semibold mb-1">
										{t("Docker Swarm GPU Status")}
									</h3>
									<p className="text-sm text-muted-foreground mb-4">
										{t(
											"Shows the configuration state that changes with the Enable GPU",
										)}
									</p>
									<div className="grid gap-2.5">
										<StatusRow
											label={t("Runtime Configuration")}
											isEnabled={gpuStatus?.runtimeConfigured}
											description={
												gpuStatus?.runtimeConfigured
													? t("Default Runtime")
													: t("Not Default Runtime")
											}
										/>
										<StatusRow
											label={t("Swarm GPU Support")}
											isEnabled={gpuStatus?.swarmEnabled}
											description={
												gpuStatus?.swarmEnabled
													? t("Enabled ({gpus} GPU)", {
															gpus: gpuStatus.gpuResources,
														})
													: t("Not Enabled")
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
}

interface StatusRowProps {
	label: string;
	isEnabled?: boolean;
	description?: string;
	value?: string | number;
	showIcon?: boolean;
}

export function StatusRow({
	label,
	isEnabled,
	description,
	value,
	showIcon = true,
}: StatusRowProps) {
	return (
		<div className="flex items-center justify-between">
			<span className="text-sm">{label}</span>
			<div className="flex items-center gap-2">
				{showIcon ? (
					<>
						<span
							className={`text-sm ${isEnabled ? "text-ok-text" : "text-destructive"}`}
						>
							{description || (isEnabled ? t("Installed") : t("Not Installed"))}
						</span>
						{isEnabled ? (
							<CheckCircle2 className="size-4 text-ok-text" />
						) : (
							<XCircle className="size-4 text-destructive" />
						)}
					</>
				) : (
					<span className="text-sm text-muted-foreground">{value}</span>
				)}
			</div>
		</div>
	);
}
