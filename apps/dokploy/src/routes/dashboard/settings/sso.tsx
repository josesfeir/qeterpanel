import { createFileRoute, redirect } from "@tanstack/react-router";
import { ToggleEnforceSSO } from "~/components/dashboard/settings/servers/actions/toggle-enforce-sso";
import { ToggleRemoteServersOnly } from "~/components/dashboard/settings/servers/actions/toggle-remote-servers-only";
import { EnterpriseFeatureGate } from "~/components/proprietary/enterprise-feature-gate";
import { ForwardAuthServers } from "~/components/proprietary/sso/forward-auth-servers";
import { SSOSettings } from "~/components/proprietary/sso/sso-settings";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { pageTitle } from "~/lib/head";
import { t } from "~/lib/i18n";

export const Route = createFileRoute("/dashboard/settings/sso")({
	beforeLoad: async ({ context }) => {
		const user = await context.trpc.user.get.fetch().catch(() => null);
		if ((user?.role ?? "member") === "member") {
			throw redirect({ to: "/dashboard/settings/profile" });
		}
	},
	loader: async ({ context }) => {
		const isCloud = await context.trpc.settings.isCloud.fetch();
		return { isCloud };
	},
	head: ({ matches }) => pageTitle(matches, "SSO"),
	component: Page,
});

function Page() {
	const { isCloud } = Route.useLoaderData();
	return (
		<div className="w-full">
			<div className="h-full rounded-xl max-w-5xl mx-auto flex flex-col gap-4">
				<Card className="h-full rounded-md bg-card ring-1 ring-border mx-auto w-full">
					<div className="rounded-md bg-card ">
						<EnterpriseFeatureGate
							lockedProps={{
								title: t("Enterprise SSO"),
								description: t(
									"Single sign-on (SSO) with OIDC and SAML is part of QeterPanel Enterprise. Add a valid license to configure it.",
								),
								ctaLabel: t("Go to License"),
							}}
						>
							<SSOSettings />
						</EnterpriseFeatureGate>
					</div>
				</Card>
				<Card className="h-full rounded-md bg-card ring-1 ring-border mx-auto w-full">
					<div className="rounded-md bg-card ">
						<EnterpriseFeatureGate
							lockedProps={{
								title: t("Application Authentication"),
								description: t(
									"Protect deployed applications behind an OIDC SSO gate (oauth2-proxy). Part of QeterPanel Enterprise.",
								),
								ctaLabel: t("Go to License"),
							}}
						>
							<ForwardAuthServers />
						</EnterpriseFeatureGate>
					</div>
				</Card>
				{!isCloud && (
					<Card className="h-full rounded-md bg-card ring-1 ring-border mx-auto w-full">
						<div className="rounded-md bg-card ">
							<EnterpriseFeatureGate
								lockedProps={{
									title: t("Self-hosted Restrictions"),
									description: t(
										"Deployment and authentication restrictions are part of QeterPanel Enterprise. Add a valid license to configure them.",
									),
									ctaLabel: t("Go to License"),
								}}
							>
								<CardHeader>
									<CardTitle className="text-xl">
										{t("Self-hosted Restrictions")}
									</CardTitle>
									<CardDescription>
										{t(
											"Control deployment targets and authentication behavior.",
										)}
									</CardDescription>
								</CardHeader>
								<CardContent className="flex flex-col gap-4">
									<ToggleRemoteServersOnly />
									<ToggleEnforceSSO />
								</CardContent>
							</EnterpriseFeatureGate>
						</div>
					</Card>
				)}
			</div>
		</div>
	);
}
