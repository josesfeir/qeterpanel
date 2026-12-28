"use client";

import { BotIcon, Loader2, Trash2 } from "lucide-react";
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
import { HandleAi } from "./handle-ai";
import { HandleAiProviders } from "./handle-ai-providers";

export const AiForm = () => {
	const { data: aiConfigs, refetch, isPending } = api.ai.getAll.useQuery();
	const { mutateAsync, isPending: isRemoving } = api.ai.delete.useMutation();
	const { data: permissions } = api.user.getPermissions.useQuery();
	const { data: currentUser } = api.user.get.useQuery();

	const isOrgAdmin =
		currentUser?.role === "owner" || currentUser?.role === "admin";

	return (
		<div className="w-full">
			<Card className="h-full rounded-md bg-card ring-1 ring-border  max-w-5xl mx-auto">
				<div className="rounded-md bg-card  ">
					<CardHeader className="flex flex-row gap-2 justify-between">
						<div>
							<CardTitle className="text-xl flex flex-row gap-2">
								{t("AI Settings")}
							</CardTitle>
							<CardDescription>
								{t("Manage your AI configurations")}
							</CardDescription>
						</div>
						<div className="flex flex-row gap-2">
							{isOrgAdmin && <HandleAiProviders />}
							{permissions?.ai.create && aiConfigs && aiConfigs?.length > 0 && (
								<HandleAi />
							)}
						</div>
					</CardHeader>
					<CardContent className="px-3 sm:px-6 space-y-2 py-8 border-t">
						{isPending ? (
							<div className="flex flex-row gap-2 items-center justify-center text-sm text-muted-foreground min-h-[25vh]">
								<span>{t("Loading...")}</span>
								<Loader2 className="animate-spin size-4" />
							</div>
						) : (
							<>
								{aiConfigs?.length === 0 ? (
									<div className="flex flex-col items-center gap-3  min-h-[25vh] justify-center">
										<BotIcon className="size-8 self-center text-muted-foreground" />
										<span className="text-base text-muted-foreground text-center">
											{t("You don't have any AI configurations")}
										</span>
										{permissions?.ai.create && <HandleAi />}
									</div>
								) : (
									<div className="flex flex-col gap-4 rounded-lg min-h-[25vh]">
										{aiConfigs?.map((config) => (
											<div
												key={config.aiId}
												className="flex items-center justify-between bg-muted p-1 w-full rounded-lg"
											>
												<div className="flex items-center justify-between p-3.5 rounded-lg bg-background border  w-full">
													<div>
														<span className="text-sm font-medium">
															{config.name}
														</span>
														<CardDescription>{config.model}</CardDescription>
													</div>
													<div className="flex justify-between items-center">
														{permissions?.ai.update && (
															<HandleAi aiId={config.aiId} />
														)}
														{permissions?.ai.delete && (
															<DialogAction
																title={t("Delete AI")}
																description={t(
																	"Are you sure you want to delete this AI?",
																)}
																type="destructive"
																onClick={async () => {
																	await mutateAsync({
																		aiId: config.aiId,
																	})
																		.then(() => {
																			toast.success(
																				t("AI deleted successfully"),
																			);
																			refetch();
																		})
																		.catch(() => {
																			toast.error(t("Error deleting AI"));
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
								)}
							</>
						)}
					</CardContent>
				</div>
			</Card>
		</div>
	);
};
