"use client";

import type { AuditLog } from "@dokploy/server/db/schema";
import {
	type ColumnDef,
	flexRender,
	getCoreRowModel,
	getSortedRowModel,
	type SortingState,
	useReactTable,
	type VisibilityState,
} from "@tanstack/react-table";
import { endOfDay, format } from "date-fns";
import { CalendarIcon, ChevronDown, X } from "lucide-react";
import React from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "~/components/ui/button";
import { Calendar } from "~/components/ui/calendar";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Input } from "~/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "~/components/ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "~/components/ui/table";
import { t } from "~/lib/i18n";
import {
	type AuditLogQueryFilters,
	ExportAuditLogs,
} from "./export-audit-logs";

const ACTION_OPTIONS = [
	{
		value: "create",
		get label() {
			return t("Created");
		},
	},
	{
		value: "update",
		get label() {
			return t("Updated");
		},
	},
	{
		value: "delete",
		get label() {
			return t("Deleted");
		},
	},
	{
		value: "deploy",
		get label() {
			return t("Deployed");
		},
	},
	{
		value: "cancel",
		get label() {
			return t("Cancelled");
		},
	},
	{
		value: "redeploy",
		get label() {
			return t("Redeployed");
		},
	},
	{
		value: "login",
		get label() {
			return t("Login");
		},
	},
	{
		value: "logout",
		get label() {
			return t("Logout");
		},
	},
	{
		value: "download",
		get label() {
			return t("Downloaded");
		},
	},
];

const RESOURCE_OPTIONS = [
	{
		value: "project",
		get label() {
			return t("Projects");
		},
	},
	{
		value: "service",
		get label() {
			return t("Applications / Services");
		},
	},
	{
		value: "environment",
		get label() {
			return t("Environments");
		},
	},
	{
		value: "deployment",
		get label() {
			return t("Deployments");
		},
	},
	{
		value: "user",
		get label() {
			return t("Users");
		},
	},
	{
		value: "customRole",
		get label() {
			return t("Custom Roles");
		},
	},
	{
		value: "domain",
		get label() {
			return t("Domains");
		},
	},
	{
		value: "certificate",
		get label() {
			return t("Certificates");
		},
	},
	{
		value: "registry",
		get label() {
			return t("Registries");
		},
	},
	{
		value: "server",
		get label() {
			return t("Remote Servers");
		},
	},
	{
		value: "sshKey",
		get label() {
			return t("SSH Keys");
		},
	},
	{
		value: "gitProvider",
		get label() {
			return t("Git Providers");
		},
	},
	{
		value: "notification",
		get label() {
			return t("Notifications");
		},
	},
	{
		value: "settings",
		get label() {
			return t("Settings");
		},
	},
	{
		value: "session",
		get label() {
			return t("Sessions (Login/Logout)");
		},
	},
];

const PAGE_SIZE_OPTIONS = [25, 50, 100, 200];

type AuditAction =
	| "create"
	| "update"
	| "delete"
	| "deploy"
	| "cancel"
	| "redeploy"
	| "login"
	| "logout"
	| "download";
type AuditResourceType =
	| "project"
	| "service"
	| "environment"
	| "deployment"
	| "user"
	| "customRole"
	| "domain"
	| "certificate"
	| "registry"
	| "server"
	| "sshKey"
	| "gitProvider"
	| "notification"
	| "settings"
	| "session";

export interface AuditLogFilters {
	userEmail: string;
	resourceName: string;
	action: AuditAction | "";
	resourceType: AuditResourceType | "";
	dateRange: DateRange | undefined;
}

interface DataTableProps {
	columns: ColumnDef<AuditLog>[];
	data: AuditLog[];
	total: number;
	exportLimit?: number;
	pageIndex: number;
	pageSize: number;
	filters: AuditLogFilters;
	appliedFilters: AuditLogQueryFilters;
	onPageChange: (page: number) => void;
	onPageSizeChange: (size: number) => void;
	onFilterChange: <K extends keyof AuditLogFilters>(
		key: K,
		value: AuditLogFilters[K],
	) => void;
	isLoading?: boolean;
}

export function DataTable({
	columns,
	data,
	total,
	exportLimit,
	pageIndex,
	pageSize,
	filters,
	appliedFilters,
	onPageChange,
	onPageSizeChange,
	onFilterChange,
	isLoading,
}: DataTableProps) {
	const [sorting, setSorting] = React.useState<SortingState>([
		{ id: "createdAt", desc: true },
	]);
	const [columnVisibility, setColumnVisibility] =
		React.useState<VisibilityState>({});

	const table = useReactTable({
		data,
		columns,
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		onColumnVisibilityChange: setColumnVisibility,
		manualPagination: true,
		manualFiltering: true,
		rowCount: total,
		state: {
			sorting,
			columnVisibility,
		},
	});

	const pageCount = Math.ceil(total / pageSize);
	const hasFilters =
		filters.userEmail ||
		filters.resourceName ||
		filters.action ||
		filters.resourceType ||
		filters.dateRange;

	return (
		<div className="flex flex-col gap-4 w-full">
			<div className="flex items-center gap-2 flex-wrap">
				<Input
					placeholder={t("Filter by user...")}
					value={filters.userEmail}
					onChange={(e) => onFilterChange("userEmail", e.target.value)}
					className="max-w-xs"
				/>
				<Input
					placeholder={t("Filter by name...")}
					value={filters.resourceName}
					onChange={(e) => onFilterChange("resourceName", e.target.value)}
					className="max-w-xs"
				/>
				<Select
					value={filters.action || "__all__"}
					onValueChange={(value) =>
						onFilterChange(
							"action",
							value === "__all__" ? "" : (value as AuditAction),
						)
					}
				>
					<SelectTrigger className="w-[160px]">
						<SelectValue placeholder={t("All actions")} />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="__all__">{t("All actions")}</SelectItem>
						{ACTION_OPTIONS.map((opt) => (
							<SelectItem key={opt.value} value={opt.value}>
								{opt.label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
				<Select
					value={filters.resourceType || "__all__"}
					onValueChange={(value) =>
						onFilterChange(
							"resourceType",
							value === "__all__" ? "" : (value as AuditResourceType),
						)
					}
				>
					<SelectTrigger className="w-[200px]">
						<SelectValue placeholder={t("All resources")} />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="__all__">{t("All resources")}</SelectItem>
						{RESOURCE_OPTIONS.map((opt) => (
							<SelectItem key={opt.value} value={opt.value}>
								{opt.label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
				<Popover>
					<PopoverTrigger asChild>
						<Button
							variant="outline"
							size="sm"
							className="h-9 gap-1.5 text-sm font-normal"
						>
							<CalendarIcon className="h-4 w-4" />
							{filters.dateRange?.from ? (
								filters.dateRange.to ? (
									`${format(filters.dateRange.from, "MMM d")} – ${format(filters.dateRange.to, "MMM d, yyyy")}`
								) : (
									format(filters.dateRange.from, "MMM d, yyyy")
								)
							) : (
								<span className="text-muted-foreground">{t("Date range")}</span>
							)}
						</Button>
					</PopoverTrigger>
					<PopoverContent className="w-auto p-0" align="start">
						<Calendar
							mode="range"
							selected={filters.dateRange}
							onSelect={(range) =>
								onFilterChange(
									"dateRange",
									range?.to ? { ...range, to: endOfDay(range.to) } : range,
								)
							}
							numberOfMonths={2}
							autoFocus
						/>
					</PopoverContent>
				</Popover>
				{hasFilters && (
					<Button
						variant="ghost"
						size="sm"
						onClick={() => {
							onFilterChange("userEmail", "");
							onFilterChange("resourceName", "");
							onFilterChange("action", "");
							onFilterChange("resourceType", "");
							onFilterChange("dateRange", undefined);
						}}
						className="text-muted-foreground"
					>
						<X className="h-4 w-4 mr-1" />
						{t("Clear")}
					</Button>
				)}
				<div className="ml-auto flex items-center gap-2">
					<ExportAuditLogs
						filters={appliedFilters}
						total={total}
						exportLimit={exportLimit}
					/>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="outline">
								{t("Columns")} <ChevronDown className="ml-2 h-4 w-4" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							{table
								.getAllColumns()
								.filter((col) => col.getCanHide())
								.map((col) => (
									<DropdownMenuCheckboxItem
										key={col.id}
										className="capitalize"
										checked={col.getIsVisible()}
										onCheckedChange={(value) => col.toggleVisibility(!!value)}
									>
										{col.id}
									</DropdownMenuCheckboxItem>
								))}
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</div>

			<div className="rounded-md border overflow-auto">
				<Table>
					<TableHeader>
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow key={headerGroup.id}>
								{headerGroup.headers.map((header) => (
									<TableHead key={header.id}>
										{header.isPlaceholder
											? null
											: flexRender(
													header.column.columnDef.header,
													header.getContext(),
												)}
									</TableHead>
								))}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{isLoading ? (
							<TableRow>
								<TableCell
									colSpan={columns.length}
									className="h-24 text-center text-muted-foreground"
								>
									{t("Loading...")}
								</TableCell>
							</TableRow>
						) : table.getRowModel().rows.length ? (
							table.getRowModel().rows.map((row) => (
								<TableRow key={row.id}>
									{row.getVisibleCells().map((cell) => (
										<TableCell key={cell.id}>
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext(),
											)}
										</TableCell>
									))}
								</TableRow>
							))
						) : (
							<TableRow>
								<TableCell
									colSpan={columns.length}
									className="h-24 text-center text-muted-foreground"
								>
									{t("No audit logs found.")}
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</div>

			<div className="flex items-center justify-between text-sm text-muted-foreground">
				<span>
					{total} {total === 1 ? t("entry") : t("entries")} {t("total")}
				</span>
				<div className="flex items-center gap-3">
					<div className="flex items-center gap-2">
						<span className="text-sm whitespace-nowrap">
							{t("Rows per page")}
						</span>
						<Select
							value={String(pageSize)}
							onValueChange={(value) => onPageSizeChange(Number(value))}
						>
							<SelectTrigger className="w-[80px] h-8">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{PAGE_SIZE_OPTIONS.map((size) => (
									<SelectItem key={size} value={String(size)}>
										{size}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<span className="whitespace-nowrap">
						{t("Page")} {pageIndex + 1} {t("of")} {Math.max(1, pageCount)}
					</span>
					<div className="flex gap-2">
						<Button
							variant="outline"
							size="sm"
							onClick={() => onPageChange(pageIndex - 1)}
							disabled={pageIndex === 0}
						>
							{t("Previous")}
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => onPageChange(pageIndex + 1)}
							disabled={pageIndex + 1 >= pageCount}
						>
							{t("Next")}
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}
