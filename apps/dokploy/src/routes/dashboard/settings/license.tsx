import { createFileRoute, redirect } from "@tanstack/react-router";
import { LicenseKeySettings } from "~/components/proprietary/license-keys/license-key";
import { Card } from "~/components/ui/card";
import { pageTitle } from "~/lib/head";
import { t } from "~/lib/i18n";

export const Route = createFileRoute("/dashboard/settings/license")({
	beforeLoad: async ({ context }) => {
		const user = await context.trpc.user.get.fetch().catch(() => null);
		if (user?.role !== "owner") {
			throw redirect({ to: "/dashboard/settings/profile" });
		}
	},
	head: ({ matches }) => pageTitle(matches, t("License")),
	component: Page,
});

function Page() {
	return (
		<div className="w-full">
			<div className="h-full rounded-xl max-w-5xl mx-auto flex flex-col gap-4">
				<Card className="h-full rounded-md bg-card ring-1 ring-border mx-auto w-full">
					<div className="rounded-md bg-card ">
						<div className="p-4 sm:p-6">
							<LicenseKeySettings />
						</div>
					</div>
				</Card>
			</div>
		</div>
	);
}
