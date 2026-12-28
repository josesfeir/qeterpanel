import { createFileRoute, redirect } from "@tanstack/react-router";
import { AddSandbox } from "~/components/dashboard/sandbox/add-sandbox";
import { ShowSandboxes } from "~/components/dashboard/sandbox/show-sandboxes";
import { ServerFilter } from "~/components/shared/server-filter";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { pageTitle } from "~/lib/head";
import { t } from "~/lib/i18n";
import { api } from "~/utils/api";

export const Route = createFileRoute("/dashboard/sandboxes/")({
	validateSearch: (search: Record<string, unknown>): { serverId?: string } => ({
		serverId: typeof search.serverId === "string" ? search.serverId : undefined,
	}),
	loader: async ({ context }) => {
		const sandboxes = await context.trpc.sandbox.list.fetch().catch(() => null);
		if (!sandboxes) {
			throw redirect({ to: "/" });
		}
	},
	head: ({ matches }) => pageTitle(matches, t("Sandboxes")),
	component: SandboxesPage,
});

function SandboxesPage() {
	const { data: permissions } = api.user.getPermissions.useQuery();

	return (
		<div className="pb-10">
			<ServerFilter>
				{(serverId) => (
					<Card className="rounded-md bg-card ring-1 ring-border w-full">
						<div className="rounded-md bg-card ">
							<CardHeader className="flex flex-row flex-wrap justify-between items-center gap-4">
								<div className="flex flex-col gap-1">
									<CardTitle className="text-xl flex items-center gap-2">
										{t("Sandboxes")}
									</CardTitle>
									<CardDescription>
										{t("Ephemeral containers for agents and automations.")}
									</CardDescription>
								</div>
								{permissions?.sandbox.create && (
									<AddSandbox serverId={serverId} />
								)}
							</CardHeader>
							<CardContent className="py-8 border-t px-3 sm:px-6">
								<ShowSandboxes serverId={serverId} />
							</CardContent>
						</div>
					</Card>
				)}
			</ServerFilter>
		</div>
	);
}
