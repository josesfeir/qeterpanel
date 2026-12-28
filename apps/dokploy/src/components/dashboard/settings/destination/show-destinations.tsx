import { FolderUp, Loader2, Lock, Trash2 } from "lucide-react";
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
import { getLanguage, t } from "~/lib/i18n";
import { api } from "~/utils/api";
import { HandleDestinations } from "./handle-destinations";

export const ShowDestinations = () => {
	const { data, isPending, refetch } = api.destination.all.useQuery();
	const { mutateAsync, isPending: isRemoving } =
		api.destination.remove.useMutation();
	const { data: permissions } = api.user.getPermissions.useQuery();
	return (
		<div className="w-full">
			<Card className="h-full rounded-md bg-card ring-1 ring-border  max-w-5xl mx-auto">
				<div className="rounded-md bg-card  ">
					<CardHeader className="">
						<CardTitle className="text-xl flex flex-row gap-2">
							{t("S3 Destinations")}
						</CardTitle>
						<CardDescription>
							{t(
								"Add your providers like AWS S3, Cloudflare R2, Wasabi, DigitalOcean Spaces etc.",
							)}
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
										<FolderUp className="size-8 self-center text-muted-foreground" />
										<span className="text-base text-muted-foreground">
											{t(
												"To create a backup it is required to set at least 1 provider.",
											)}
										</span>
										{permissions?.destination.create && <HandleDestinations />}
									</div>
								) : (
									<div className="flex flex-col gap-4  min-h-[25vh]">
										<div className="flex flex-col gap-4 rounded-lg ">
											{data?.map((destination, index) => (
												<div
													key={destination.destinationId}
													className="flex items-center justify-between bg-muted p-1 w-full rounded-lg"
												>
													<div className="flex items-center justify-between p-3.5 rounded-lg bg-background border  w-full">
														<div className="flex flex-col gap-1">
															<span className="flex items-center gap-1.5 text-sm">
																{index + 1}. {destination.name}
																{destination.encryptionEnabled && (
																	<Lock
																		className="size-3.5 text-muted-foreground"
																		aria-label={t("Encrypted")}
																	/>
																)}
															</span>
															<span className="text-xs text-muted-foreground">
																{t("Created at:")}{" "}
																{new Date(
																	destination.createdAt,
																).toLocaleDateString(getLanguage())}
															</span>
														</div>
														<div className="flex flex-row gap-1">
															<HandleDestinations
																destinationId={destination.destinationId}
															/>
															{permissions?.destination.delete && (
																<DialogAction
																	title={t("Delete Destination")}
																	description={
																		destination.encryptionKey === null
																			? t(
																					"Are you sure you want to delete this destination?",
																				)
																			: t(
																					"This destination has an encryption key. Deleting it removes the only copy of the key stored in QeterPanel, and encrypted backups cannot be restored without it. Make sure the key is stored elsewhere.",
																				)
																	}
																	type="destructive"
																	onClick={async () => {
																		await mutateAsync({
																			destinationId: destination.destinationId,
																		})
																			.then(() => {
																				toast.success(
																					t("Destination deleted successfully"),
																				);
																				refetch();
																			})
																			.catch(() => {
																				toast.error(
																					t("Error deleting destination"),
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

										{permissions?.destination.create && (
											<div className="flex flex-row gap-2 flex-wrap w-full justify-end mr-4">
												<HandleDestinations />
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
