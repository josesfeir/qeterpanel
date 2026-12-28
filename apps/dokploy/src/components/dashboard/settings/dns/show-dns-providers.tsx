import { Link } from "@tanstack/react-router";
import { EyeIcon, Globe, Loader2, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { dnsProviderIcons } from "~/components/icons/dns-provider-icons";
import { DialogAction } from "~/components/shared/dialog-action";
import { Button } from "~/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "~/components/ui/tooltip";
import { t } from "~/lib/i18n";
import { api } from "~/utils/api";
import { HandleDnsProvider } from "./handle-dns-provider";

const providerLabels: Record<string, string> = {
	cloudflare: "Cloudflare",
	route53: "AWS Route53",
	porkbun: "Porkbun",
	infomaniak: "Infomaniak",
	ovh: "OVHcloud",
};

export const ShowDnsProviders = () => {
	const [removingId, setRemovingId] = useState<string | null>(null);
	const { mutateAsync } = api.dnsProvider.remove.useMutation();
	const { data, isPending, refetch } = api.dnsProvider.all.useQuery();
	const { data: permissions } = api.user.getPermissions.useQuery();

	return (
		<div className="w-full max-w-5xl mx-auto">
			<Card className="h-full rounded-md bg-card ring-1 ring-border">
				<div className="rounded-md bg-card ">
					<div
						data-slot="card-band"
						className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6"
					>
						<CardHeader className="flex-1 p-0">
							<CardTitle className="text-xl flex flex-row gap-2">
								{t("DNS Providers")}
							</CardTitle>
							<CardDescription>
								{t(
									"Connect a DNS provider so QeterPanel can create the A/CNAME record for a domain instead of you setting it up by hand.",
								)}
							</CardDescription>
						</CardHeader>
						{permissions?.dnsProvider.create && <HandleDnsProvider />}
					</div>

					<CardContent className="px-3 sm:px-6 flex min-h-[60vh] flex-col gap-4 border-t py-8">
						{isPending ? (
							<div className="flex flex-1 flex-row items-center justify-center gap-2 text-sm text-muted-foreground">
								<span>{t("Loading...")}</span>
								<Loader2 className="animate-spin size-4" />
							</div>
						) : data?.length === 0 ? (
							<div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
								<Globe className="size-8 text-muted-foreground" />
								<span className="font-medium text-muted-foreground">
									{t("No DNS providers connected")}
								</span>
								<span className="max-w-sm text-center text-sm text-muted-foreground">
									{t(
										"Add Cloudflare or Route53 credentials to manage domain records without leaving QeterPanel.",
									)}
								</span>
							</div>
						) : (
							<ul className="flex flex-col gap-2">
								{data?.map((provider) => {
									const ProviderIcon = dnsProviderIcons[provider.providerType];
									return (
										<li
											key={provider.dnsProviderId}
											className="group relative flex items-center gap-3 rounded-lg border bg-background px-4 py-3 transition-colors duration-150 ease-out hover:border-foreground/20 hover:bg-muted/50 focus-within:border-ring"
										>
											<Link
												to="/dashboard/settings/dns/$dnsProviderId"
												params={{ dnsProviderId: provider.dnsProviderId }}
												aria-label={t("View domains for {name}", {
													name: provider.name,
												})}
												className="absolute inset-0 rounded-lg outline-none"
											/>
											<ProviderIcon className="size-7 shrink-0" />
											<div className="flex min-w-0 flex-col gap-0.5">
												<span className="truncate text-sm font-medium">
													{provider.name}
												</span>
												<span className="text-xs text-muted-foreground">
													{providerLabels[provider.providerType] ??
														provider.providerType}
												</span>
											</div>

											<div className="relative z-10 ml-auto flex flex-row items-center gap-1">
												<Tooltip>
													<TooltipTrigger asChild>
														<Button
															variant="ghost"
															size="icon"
															className="text-muted-foreground"
															asChild
														>
															<Link
																to="/dashboard/settings/dns/$dnsProviderId"
																params={{
																	dnsProviderId: provider.dnsProviderId,
																}}
															>
																<EyeIcon className="size-4" />
																<span className="sr-only">
																	{t("View domains")}
																</span>
															</Link>
														</Button>
													</TooltipTrigger>
													<TooltipContent>{t("View domains")}</TooltipContent>
												</Tooltip>

												{permissions?.dnsProvider.update && (
													<HandleDnsProvider
														dnsProviderId={provider.dnsProviderId}
													/>
												)}
												{permissions?.dnsProvider.delete && (
													<Tooltip>
														<DialogAction
															title={t("Delete DNS Provider")}
															description={t(
																"Domains that rely on this provider to manage their records will need to be updated manually. Are you sure?",
															)}
															type="destructive"
															onClick={async () => {
																setRemovingId(provider.dnsProviderId);
																await mutateAsync({
																	dnsProviderId: provider.dnsProviderId,
																})
																	.then(() => {
																		toast.success(t("DNS provider deleted"));
																		refetch();
																	})
																	.catch(() => {
																		toast.error(
																			t("Error deleting the DNS provider"),
																		);
																	})
																	.finally(() => setRemovingId(null));
															}}
														>
															<TooltipTrigger asChild>
																<Button
																	variant="ghost"
																	size="icon"
																	className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
																	isLoading={
																		removingId === provider.dnsProviderId
																	}
																>
																	<Trash2 className="size-4" />
																	<span className="sr-only">
																		{t("Delete provider")}
																	</span>
																</Button>
															</TooltipTrigger>
														</DialogAction>
														<TooltipContent>
															{t("Delete provider")}
														</TooltipContent>
													</Tooltip>
												)}
											</div>
										</li>
									);
								})}
							</ul>
						)}
					</CardContent>
				</div>
			</Card>
		</div>
	);
};
