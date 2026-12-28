import { createFileRoute, redirect } from "@tanstack/react-router";
import { ShowBackups } from "~/components/dashboard/database/backups/show-backups";
import { WebDomain } from "~/components/dashboard/settings/web-domain";
import { WebServer } from "~/components/dashboard/settings/web-server";
import { Card } from "~/components/ui/card";
import { pageTitle } from "~/lib/head";
import { t } from "~/lib/i18n";
import { api } from "~/utils/api";

export const Route = createFileRoute("/dashboard/settings/server")({
	beforeLoad: async ({ context }) => {
		const isCloud = await context.trpc.settings.isCloud.fetch();
		if (isCloud) {
			throw redirect({ to: "/dashboard/home" });
		}
		const user = await context.trpc.user.get.fetch().catch(() => null);
		if ((user?.role ?? "member") === "member") {
			throw redirect({ to: "/dashboard/settings/profile" });
		}
	},
	head: ({ matches }) => pageTitle(matches, t("Server")),
	component: Page,
});

function Page() {
	const { data: user } = api.user.get.useQuery();
	return (
		<div className="w-full">
			<div className="h-full rounded-xl  max-w-5xl mx-auto flex flex-col gap-4">
				<WebDomain />
				<WebServer />
				<div className="w-full flex flex-col gap-4">
					<Card className="h-full rounded-md bg-card ring-1 ring-border p-4  mx-auto w-full">
						<ShowBackups
							id={user?.userId ?? ""}
							databaseType="web-server"
							backupType="database"
						/>
					</Card>
				</div>
			</div>
		</div>
	);
}
