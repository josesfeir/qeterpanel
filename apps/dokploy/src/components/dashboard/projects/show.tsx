import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
	AlertTriangle,
	ArrowUpDown,
	Loader2,
	MoreHorizontalIcon,
	Search,
	TrashIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { BreadcrumbSidebar } from "~/components/shared/breadcrumb-sidebar";
import { Contours } from "~/components/shared/contours";
import { DateTooltip } from "~/components/shared/date-tooltip";
import { FocusShortcutInput } from "~/components/shared/focus-shortcut-input";
import { SurveyMark } from "~/components/shared/survey-mark";
import { TagBadge } from "~/components/shared/tag-badge";
import { TagFilter } from "~/components/shared/tag-filter";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import { useT } from "~/lib/i18n";
import { api } from "~/utils/api";
import { useDebounce } from "~/utils/hooks/use-debounce";
import { ExportProject } from "../project/export-import/export-project";
import { ImportProject } from "../project/export-import/import-project";
import { HandleProject } from "./handle-project";
import { ProjectEnvironment } from "./project-environment";

export const ShowProjects = () => {
	const t = useT();
	const utils = api.useUtils();
	const navigate = useNavigate();
	const search = useSearch({ strict: false });
	const urlQuery = typeof search.q === "string" ? search.q : "";
	const { data: isCloud } = api.settings.isCloud.useQuery();
	const { data, isPending } = api.project.all.useQuery();
	const { data: auth } = api.user.get.useQuery();
	const canTransfer = auth?.role === "owner" || auth?.role === "admin";
	const { data: permissions } = api.user.getPermissions.useQuery();
	const { mutateAsync } = api.project.remove.useMutation();
	const { data: availableTags } = api.tag.all.useQuery();

	const [searchQuery, setSearchQuery] = useState(urlQuery);
	const debouncedSearchQuery = useDebounce(searchQuery, 500);

	const [sortBy, setSortBy] = useState<string>(() => {
		if (typeof window !== "undefined") {
			return localStorage.getItem("projectsSort") || "createdAt-desc";
		}
		return "createdAt-desc";
	});

	const [selectedTagIds, setSelectedTagIds] = useState<string[]>(() => {
		if (typeof window !== "undefined") {
			const saved = localStorage.getItem("projectsTagFilter");
			return saved ? JSON.parse(saved) : [];
		}
		return [];
	});

	useEffect(() => {
		localStorage.setItem("projectsSort", sortBy);
	}, [sortBy]);

	useEffect(() => {
		localStorage.setItem("projectsTagFilter", JSON.stringify(selectedTagIds));
	}, [selectedTagIds]);

	useEffect(() => {
		if (!availableTags) return;
		const validIds = new Set(availableTags.map((t) => t.tagId));
		setSelectedTagIds((prev) => {
			const filtered = prev.filter((id) => validIds.has(id));
			return filtered.length === prev.length ? prev : filtered;
		});
	}, [availableTags]);

	useEffect(() => {
		if (urlQuery !== searchQuery) {
			setSearchQuery(urlQuery);
		}
	}, [urlQuery]);

	useEffect(() => {
		if (debouncedSearchQuery === urlQuery) return;
		navigate({
			to: ".",
			search: (prev) => ({ ...prev, q: debouncedSearchQuery || undefined }),
			replace: true,
		});
	}, [debouncedSearchQuery]);

	const filteredProjects = useMemo(() => {
		if (!data) return [];

		let filtered = data.filter(
			(project) =>
				project.name
					.toLowerCase()
					.includes(debouncedSearchQuery.toLowerCase()) ||
				project.description
					?.toLowerCase()
					.includes(debouncedSearchQuery.toLowerCase()),
		);

		// Filter by selected tags (OR logic: show projects with ANY selected tag)
		if (selectedTagIds.length > 0) {
			filtered = filtered.filter((project) =>
				project.projectTags?.some((pt) =>
					selectedTagIds.includes(pt.tag.tagId),
				),
			);
		}

		// Then sort the filtered results
		const [field, direction] = sortBy.split("-");
		return [...filtered].sort((a, b) => {
			let comparison = 0;
			switch (field) {
				case "name":
					comparison = a.name.localeCompare(b.name);
					break;
				case "createdAt":
					comparison =
						new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
					break;
				case "services": {
					const aTotalServices = a.environments.reduce((total, env) => {
						return (
							total +
							(env.applications?.length || 0) +
							(env.libsql?.length || 0) +
							(env.mariadb?.length || 0) +
							(env.mongo?.length || 0) +
							(env.mysql?.length || 0) +
							(env.postgres?.length || 0) +
							(env.redis?.length || 0) +
							(env.compose?.length || 0)
						);
					}, 0);
					const bTotalServices = b.environments.reduce((total, env) => {
						return (
							total +
							(env.applications?.length || 0) +
							(env.libsql?.length || 0) +
							(env.mariadb?.length || 0) +
							(env.mongo?.length || 0) +
							(env.mysql?.length || 0) +
							(env.postgres?.length || 0) +
							(env.redis?.length || 0) +
							(env.compose?.length || 0)
						);
					}, 0);
					comparison = aTotalServices - bTotalServices;
					break;
				}
				default:
					comparison = 0;
			}
			return direction === "asc" ? comparison : -comparison;
		});
	}, [data, debouncedSearchQuery, sortBy, selectedTagIds]);

	return (
		<>
			<BreadcrumbSidebar
				list={[{ name: t("Projects"), href: "/dashboard/projects" }]}
			/>
			<div className="w-full">
				<Card className="h-full rounded-md bg-card ring-1 ring-border">
					<div>
						<div
							data-slot="card-band"
							className="flex justify-between gap-4 w-full items-center flex-wrap p-4 sm:p-6"
						>
							<CardHeader className="flex-1 p-0">
								<CardTitle className="text-2xl font-semibold tracking-[-0.02em] [font-stretch:92%]">
									{t("Projects")}
								</CardTitle>
								<CardDescription>
									{t("Create and manage your projects")}
								</CardDescription>
							</CardHeader>
							{permissions?.project.create && (
								<div className="flex gap-2">
									{canTransfer && <ImportProject />}
									<HandleProject />
								</div>
							)}
						</div>

						<CardContent className="space-y-2 px-3 sm:px-6 py-8 border-t gap-4 flex flex-col min-h-[60vh]">
							{isPending ? (
								<div className="flex flex-row gap-2 items-center justify-center text-sm text-muted-foreground min-h-[60vh]">
									<span>{t("Loading...")}</span>
									<Loader2 className="animate-spin size-4" />
								</div>
							) : (
								<>
									<div className="flex max-sm:flex-col gap-4 items-center w-full">
										<div className="flex-1 relative max-sm:w-full">
											<FocusShortcutInput
												placeholder={t("Filter projects...")}
												value={searchQuery}
												onChange={(e) => setSearchQuery(e.target.value)}
												autoComplete="off"
												className="pr-10"
											/>

											<Search className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
										</div>
										<div className="flex items-center gap-2">
											<TagFilter
												tags={
													availableTags?.map((tag) => ({
														id: tag.tagId,
														name: tag.name,
														color: tag.color || undefined,
													})) || []
												}
												selectedTags={selectedTagIds}
												onTagsChange={setSelectedTagIds}
											/>
											<div className="flex items-center gap-2 min-w-48 max-sm:w-full">
												<ArrowUpDown className="size-4 text-muted-foreground" />
												<Select value={sortBy} onValueChange={setSortBy}>
													<SelectTrigger className="w-full">
														<SelectValue placeholder={t("Sort by...")} />
													</SelectTrigger>
													<SelectContent>
														<SelectItem value="name-asc">
															{t("Name (A-Z)")}
														</SelectItem>
														<SelectItem value="name-desc">
															{t("Name (Z-A)")}
														</SelectItem>
														<SelectItem value="createdAt-desc">
															{t("Newest first")}
														</SelectItem>
														<SelectItem value="createdAt-asc">
															{t("Oldest first")}
														</SelectItem>
														<SelectItem value="services-desc">
															{t("Most services")}
														</SelectItem>
														<SelectItem value="services-asc">
															{t("Least services")}
														</SelectItem>
													</SelectContent>
												</Select>
											</div>
										</div>
									</div>
									{filteredProjects?.length === 0 && (
										<div className="relative mt-6 flex h-[50vh] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-md border">
											<Contours className="text-primary opacity-[0.12]" />
											<SurveyMark status="idle" className="relative size-5" />
											<span className="relative text-center font-medium text-muted-foreground">
												{t("No projects found")}
											</span>
										</div>
									)}
									<div className="w-full grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] overflow-hidden rounded-md border empty:hidden">
										{filteredProjects?.map((project) => {
											const emptyServices = project?.environments
												.map(
													(env) =>
														env.applications.length === 0 &&
														env.compose.length === 0 &&
														env.libsql.length === 0 &&
														env.mariadb.length === 0 &&
														env.mongo.length === 0 &&
														env.mysql.length === 0 &&
														env.postgres.length === 0 &&
														env.redis.length === 0,
												)
												.every(Boolean);

											const totalServices = project?.environments
												.map(
													(env) =>
														env.applications.length +
														env.compose.length +
														env.libsql.length +
														env.mariadb.length +
														env.mongo.length +
														env.mysql.length +
														env.postgres.length +
														env.redis.length,
												)
												.reduce((acc, curr) => acc + curr, 0);

											// Find default environment from accessible environments, or fall back to first accessible environment
											const accessibleEnvironment =
												project?.environments.find((env) => env.isDefault) ||
												project?.environments?.[0];

											const hasNoEnvironments = !accessibleEnvironment;

											return (
												<div
													key={project.projectId}
													className="w-full bg-card outline-1 outline-border"
												>
													<Link
														to="/dashboard/project/$projectId/environment/$environmentId"
														params={{
															projectId: project.projectId,
															environmentId:
																accessibleEnvironment?.environmentId ?? "",
														}}
														disabled={hasNoEnvironments}
													>
														<Card className="group relative flex h-full w-full flex-col rounded-none bg-transparent ring-0 transition-colors duration-150 hover:bg-secondary/60 dark:hover:bg-secondary">
															<CardHeader>
																<CardTitle className="flex items-center justify-between gap-2 overflow-clip">
																	<span className="flex flex-col gap-1.5 ">
																		<div className="flex items-center gap-2">
																			<SurveyMark
																				status={emptyServices ? "idle" : "done"}
																				className="size-3"
																			/>
																			<span className="text-base font-semibold leading-none">
																				{project.name}
																			</span>
																		</div>

																		<span className="text-sm text-muted-foreground break-normal">
																			{project.description}
																		</span>

																		{project.projectTags &&
																			project.projectTags.length > 0 && (
																				<div className="flex flex-wrap gap-1.5 mt-2">
																					{project.projectTags.map((pt) => (
																						<TagBadge
																							key={pt.tag.tagId}
																							name={pt.tag.name}
																							color={pt.tag.color}
																						/>
																					))}
																				</div>
																			)}

																		{hasNoEnvironments && (
																			<div className="flex flex-row gap-2 items-center rounded-sm bg-[#b5a078]/15 p-2 mt-2">
																				<AlertTriangle className="size-4 text-foreground shrink-0" />
																				<span className="text-xs text-foreground">
																					{t(
																						"You have access to this project but no environments are available",
																					)}
																				</span>
																			</div>
																		)}
																	</span>
																	<div className="flex self-start space-x-1">
																		<DropdownMenu>
																			<DropdownMenuTrigger asChild>
																				<Button
																					variant="ghost"
																					size="icon"
																					className="px-2"
																				>
																					<MoreHorizontalIcon className="size-5" />
																				</Button>
																			</DropdownMenuTrigger>
																			<DropdownMenuContent
																				className="w-[200px] space-y-2 overflow-y-auto max-h-[280px]"
																				onClick={(e) => e.stopPropagation()}
																			>
																				<DropdownMenuLabel className="font-normal">
																					{t("Actions")}
																				</DropdownMenuLabel>
																				<div
																					onClick={(e) => e.stopPropagation()}
																				>
																					<ProjectEnvironment
																						projectId={project.projectId}
																					/>
																				</div>
																				<div
																					onClick={(e) => e.stopPropagation()}
																				>
																					<HandleProject
																						projectId={project.projectId}
																					/>
																				</div>
																				<div
																					onClick={(e) => e.stopPropagation()}
																				>
																					{canTransfer && (
																						<ExportProject
																							projectId={project.projectId}
																							environments={
																								project.environments
																							}
																						/>
																					)}
																				</div>

																				<div
																					onClick={(e) => e.stopPropagation()}
																				>
																					{permissions?.project.delete && (
																						<AlertDialog>
																							<AlertDialogTrigger className="w-full">
																								<DropdownMenuItem
																									className="w-full cursor-pointer  space-x-3"
																									onSelect={(e) =>
																										e.preventDefault()
																									}
																								>
																									<TrashIcon className="size-4" />
																									<span>{t("Delete")}</span>
																								</DropdownMenuItem>
																							</AlertDialogTrigger>
																							<AlertDialogContent>
																								<AlertDialogHeader>
																									<AlertDialogTitle>
																										{t(
																											"Are you sure to delete this project?",
																										)}
																									</AlertDialogTitle>
																									{!emptyServices ? (
																										<div className="flex flex-row gap-4 rounded-sm bg-[#b5a078]/15 p-2">
																											<AlertTriangle className="text-foreground" />
																											<span className="text-sm text-foreground">
																												{t(
																													"You have active services, please delete them first",
																												)}
																											</span>
																										</div>
																									) : (
																										<AlertDialogDescription>
																											{t(
																												"This action cannot be undone",
																											)}
																										</AlertDialogDescription>
																									)}
																								</AlertDialogHeader>
																								<AlertDialogFooter>
																									<AlertDialogCancel>
																										{t("Cancel")}
																									</AlertDialogCancel>
																									<AlertDialogAction
																										disabled={!emptyServices}
																										onClick={async () => {
																											await mutateAsync({
																												projectId:
																													project.projectId,
																											})
																												.then(() => {
																													toast.success(
																														t(
																															"Project deleted successfully",
																														),
																													);
																												})
																												.catch(() => {
																													toast.error(
																														t(
																															"Error deleting this project",
																														),
																													);
																												})
																												.finally(() => {
																													utils.project.all.invalidate();
																												});
																										}}
																									>
																										{t("Delete")}
																									</AlertDialogAction>
																								</AlertDialogFooter>
																							</AlertDialogContent>
																						</AlertDialog>
																					)}
																				</div>
																			</DropdownMenuContent>
																		</DropdownMenu>
																	</div>
																</CardTitle>
															</CardHeader>
															<CardFooter className="pt-4 mt-auto">
																<div className="q-label flex w-full flex-row flex-wrap items-center justify-between gap-2 border-t border-dashed pt-3 text-muted-foreground">
																	<span>
																		{totalServices}{" "}
																		{totalServices === 1
																			? t("service")
																			: t("services")}
																		{" · "}
																		{project.environments.length}{" "}
																		{project.environments.length === 1
																			? t("environment")
																			: t("environments")}
																	</span>
																	<DateTooltip date={project.createdAt}>
																		{t("Created")}
																	</DateTooltip>
																</div>
															</CardFooter>
														</Card>
													</Link>
												</div>
											);
										})}
									</div>
								</>
							)}
						</CardContent>
					</div>
				</Card>
			</div>
		</>
	);
};
