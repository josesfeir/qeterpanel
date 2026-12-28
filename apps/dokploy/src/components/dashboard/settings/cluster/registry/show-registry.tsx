import { Loader2, Package, Trash2 } from "lucide-react";
import { toast } from "sonner";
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
import { HandleRegistry } from "./handle-registry";

export const ShowRegistry = () => {
	const { mutateAsync, isPending: isRemoving } =
		api.registry.remove.useMutation();
	const { data, isPending, refetch } = api.registry.all.useQuery();
	const { data: permissions } = api.user.getPermissions.useQuery();

	return (
		<div className="w-full">
			<Card className="h-full rounded-md bg-card ring-1 ring-border  max-w-5xl mx-auto">
				<div className="rounded-md bg-card  ">
					<CardHeader className="">
						<CardTitle className="text-xl flex flex-row gap-2">
							{t("Docker Registry")}
						</CardTitle>
						<CardDescription>
							{t("Manage your Docker Registry configurations")}
						</CardDescription>
					</CardHeader>
					<CardContent className="px-3 sm:px-6 space-y-2 py-8 border-t">
						{isPending ? (
							<div className="flex flex-row gap-2 items-center justify-center text-sm text-muted-foreground min-h-[25vh]">
								<span>{t("Loading...")}</span>
								<Loader2 className="animate-spin size-4" />
							</div>
						) : (
							<>
								{data?.length === 0 ? (
									<div className="flex flex-col items-center gap-3  min-h-[25vh] justify-center">
										<Package className="size-8 self-center text-muted-foreground" />
										<span className="text-base text-muted-foreground text-center">
											{t("You don't have any registry configurations")}
										</span>
										{permissions?.registry.create && <HandleRegistry />}
									</div>
								) : (
									<div className="flex flex-col gap-4  min-h-[25vh]">
										<div className="flex flex-col gap-4 rounded-lg ">
											{data?.map((registry, index) => (
												<div
													key={registry.registryId}
													className="flex items-center justify-between bg-muted p-1 w-full rounded-lg"
												>
													<div className="flex items-center justify-between p-3.5 rounded-lg bg-background border  w-full">
														<div className="flex items-center justify-between">
															<div className="flex gap-2 flex-col">
																<span className="text-sm font-medium">
																	{index + 1}. {registry.registryName}
																</span>
																{registry.registryUrl && (
																	<div className="text-xs text-muted-foreground">
																		{registry.registryUrl}
																	</div>
																)}
															</div>
														</div>

														<div className="flex flex-row gap-1">
															<HandleRegistry
																registryId={registry.registryId}
															/>

															{permissions?.registry.delete && (
																<DialogAction
																	title={t("Delete Registry")}
																	description={t(
																		"Are you sure you want to delete this registry configuration?",
																	)}
																	type="destructive"
																	onClick={async () => {
																		await mutateAsync({
																			registryId: registry.registryId,
																		})
																			.then(() => {
																				toast.success(
																					t(
																						"Registry configuration deleted successfully",
																					),
																				);
																				refetch();
																			})
																			.catch(() => {
																				toast.error(
																					t(
																						"Error deleting registry configuration",
																					),
																				);
																			});
																	}}
																>
																	<Button
																		variant="ghost"
																		size="icon"
																		className="group hover:bg-destructive/10 "
																		isLoading={isRemoving}
																	>
																		<Trash2 className="size-4 text-primary group-hover:text-destructive" />
																	</Button>
																</DialogAction>
															)}
														</div>
													</div>
												</div>
											))}
										</div>

										{permissions?.registry.create && (
											<div className="flex flex-row gap-2 flex-wrap w-full justify-end mr-4">
												<HandleRegistry />
											</div>
										)}
									</div>
								)}
							</>
						)}
					</CardContent>
				</div>
			</Card>
		</div>
	);
};
