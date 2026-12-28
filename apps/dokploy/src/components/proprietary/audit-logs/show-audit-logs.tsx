import { ClipboardList } from "lucide-react";
import React from "react";
import { EnterpriseFeatureGate } from "~/components/proprietary/enterprise-feature-gate";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { t } from "~/lib/i18n";
import { api } from "~/utils/api";
import { columns } from "./columns";
import { type AuditLogFilters, DataTable } from "./data-table";
import type { AuditLogQueryFilters } from "./export-audit-logs";

function AuditLogsContent() {
	const [pageIndex, setPageIndex] = React.useState(0);
	const [pageSize, setPageSize] = React.useState(50);
	const [filters, setFilters] = React.useState<AuditLogFilters>({
		userEmail: "",
		resourceName: "",
		action: "",
		resourceType: "",
		dateRange: undefined,
	});

	const [debouncedText, setDebouncedText] = React.useState({
		userEmail: "",
		resourceName: "",
	});

	React.useEffect(() => {
		const t = setTimeout(() => {
			setDebouncedText({
				userEmail: filters.userEmail,
				resourceName: filters.resourceName,
			});
			setPageIndex(0);
		}, 400);
		return () => clearTimeout(t);
	}, [filters.userEmail, filters.resourceName]);

	const handleFilterChange = <K extends keyof AuditLogFilters>(
		key: K,
		value: AuditLogFilters[K],
	) => {
		setFilters((prev) => ({ ...prev, [key]: value }));
		if (key !== "userEmail" && key !== "resourceName") {
			setPageIndex(0);
		}
	};

	const handlePageSizeChange = (size: number) => {
		setPageSize(size);
		setPageIndex(0);
	};

	const appliedFilters: AuditLogQueryFilters = {
		userEmail: debouncedText.userEmail || undefined,
		resourceName: debouncedText.resourceName || undefined,
		action: filters.action || undefined,
		resourceType: filters.resourceType || undefined,
		from: filters.dateRange?.from,
		to: filters.dateRange?.to,
	};

	const { data, isLoading } = api.auditLog.all.useQuery({
		...appliedFilters,
		limit: pageSize,
		offset: pageIndex * pageSize,
	});

	return (
		<DataTable
			columns={columns}
			data={data?.logs ?? []}
			total={data?.total ?? 0}
			exportLimit={data?.exportLimit}
			pageIndex={pageIndex}
			pageSize={pageSize}
			filters={filters}
			appliedFilters={appliedFilters}
			onPageChange={setPageIndex}
			onPageSizeChange={handlePageSizeChange}
			onFilterChange={handleFilterChange}
			isLoading={isLoading}
		/>
	);
}

export function ShowAuditLogs() {
	return (
		<Card className="h-full bg-sidebar p-1.5 sm:p-2.5 rounded-xl max-w-6xl w-full mx-auto">
			<div className="rounded-xl bg-background shadow-md ">
				<EnterpriseFeatureGate
					lockedProps={{
						title: t("Audit Logs"),
						description: t(
							"Get full visibility into every action performed across your organization. Audit logs are available as part of Dokploy Enterprise.",
						),
						ctaLabel: t("Manage License"),
					}}
				>
					<CardHeader>
						<CardTitle className="text-xl flex flex-row gap-2">
							<ClipboardList className="h-5 w-5 text-muted-foreground self-center" />
							{t("Audit Logs")}
						</CardTitle>
						<CardDescription>
							{t(
								"Track all actions performed by members in your organization.",
							)}
						</CardDescription>
					</CardHeader>
					<CardContent className="px-3 sm:px-6 space-y-2 py-8 border-t">
						<AuditLogsContent />
					</CardContent>
				</EnterpriseFeatureGate>
			</div>
		</Card>
	);
}
