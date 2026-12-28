import { createFileRoute } from "@tanstack/react-router";
import { ShowSessions } from "~/components/dashboard/settings/sessions/show-sessions";
import { pageTitle } from "~/lib/head";
import { t } from "~/lib/i18n";

export const Route = createFileRoute("/dashboard/settings/sessions")({
	loader: async ({ context }) => {
		await context.trpc.user.get.prefetch();
	},
	head: ({ matches }) => pageTitle(matches, t("Sessions")),
	component: Page,
});

function Page() {
	return (
		<div className="flex flex-col gap-4 w-full">
			<ShowSessions />
		</div>
	);
}
