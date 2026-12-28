import { useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { ShowDeploymentsTable } from "~/components/dashboard/deployments/show-deployments-table";
import { ShowQueueTable } from "~/components/dashboard/deployments/show-queue-table";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { t } from "~/lib/i18n";

const SUBTAB_VALUES = ["deployments", "queue"] as const;
type SubtabValue = (typeof SUBTAB_VALUES)[number];
const DEFAULT_SUBTAB: SubtabValue = "deployments";

function isValidSubtab(t: string): t is SubtabValue {
	return SUBTAB_VALUES.includes(t as SubtabValue);
}

export const ShowOverviewDeployments = () => {
	const navigate = useNavigate();
	const search = useSearch({ strict: false });
	const subtab =
		typeof search.subtab === "string" && isValidSubtab(search.subtab)
			? search.subtab
			: DEFAULT_SUBTAB;

	const [globalFilter, setGlobalFilter] = useState("");
	const [statusFilter, setStatusFilter] = useState<string>("all");
	const [typeFilter, setTypeFilter] = useState<string>("all");

	const setSubtab = (value: string) => {
		if (!isValidSubtab(value)) return;
		navigate({
			to: ".",
			search: (prev) => ({
				...prev,
				subtab: value === DEFAULT_SUBTAB ? undefined : value,
			}),
			replace: true,
		});
	};

	return (
		<Card className="h-full rounded-md bg-card ring-1 ring-border min-h-[45vh]">
			<div className="rounded-md bg-card  h-full">
				<CardHeader>
					<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<CardTitle className="text-xl font-bold flex items-center gap-2">
								{t("Deployments")}
							</CardTitle>
							<CardDescription>
								{t("All application and compose deployments in one place.")}
							</CardDescription>
						</div>
					</div>
					<Tabs
						value={subtab}
						onValueChange={setSubtab}
						className="w-full min-w-0"
					>
						<div className="flex flex-col lg:flex-row lg:items-center gap-y-4 gap-x-3 mt-2">
							<TabsList className="self-start shrink-0">
								<TabsTrigger value="deployments">
									{t("Deployments")}
								</TabsTrigger>
								<TabsTrigger value="queue">{t("Queue")}</TabsTrigger>
							</TabsList>
							{subtab === "deployments" && (
								<div className="flex flex-wrap lg:flex-nowrap items-center gap-2 lg:ml-auto">
									<Input
										placeholder={t(
											"Search by name, project, environment, server...",
										)}
										value={globalFilter}
										onChange={(e) => setGlobalFilter(e.target.value)}
										className="max-w-xs"
									/>
									<Select value={statusFilter} onValueChange={setStatusFilter}>
										<SelectTrigger className="w-[140px]">
											<SelectValue placeholder={t("Status")} />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="all">{t("All statuses")}</SelectItem>
											<SelectItem value="running">{t("Running")}</SelectItem>
											<SelectItem value="done">{t("Done")}</SelectItem>
											<SelectItem value="error">{t("Error")}</SelectItem>
											<SelectItem value="cancelled">
												{t("Cancelled")}
											</SelectItem>
										</SelectContent>
									</Select>
									<Select value={typeFilter} onValueChange={setTypeFilter}>
										<SelectTrigger className="w-[140px]">
											<SelectValue placeholder={t("Type")} />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="all">{t("All types")}</SelectItem>
											<SelectItem value="application">
												{t("Application")}
											</SelectItem>
											<SelectItem value="compose">{t("Compose")}</SelectItem>
										</SelectContent>
									</Select>
								</div>
							)}
						</div>
						<TabsContent value="deployments" className="mt-0 min-w-0 pt-4">
							<ShowDeploymentsTable
								globalFilter={globalFilter}
								statusFilter={statusFilter}
								typeFilter={typeFilter}
							/>
						</TabsContent>
						<TabsContent value="queue" className="mt-0 pt-4">
							<ShowQueueTable />
						</TabsContent>
					</Tabs>
				</CardHeader>
			</div>
		</Card>
	);
};
