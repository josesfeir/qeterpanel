import { createFileRoute } from "@tanstack/react-router";
import { Button } from "~/components/ui/button";
import { authClient } from "~/lib/auth-client";
import { t } from "~/lib/i18n";

export const Route = createFileRoute("/accept-invitation/$acceptInvitation")({
	component: AcceptInvitation,
});

function AcceptInvitation() {
	const { acceptInvitation: invitationId } = Route.useParams();

	// const { data: organization } = api.organization.getById.useQuery({
	//     id: id as string
	// })

	return (
		<div>
			<Button
				onClick={async () => {
					const result = await authClient.organization.acceptInvitation({
						invitationId,
					});
					console.log(result);
				}}
			>
				{t("Accept Invitation")}
			</Button>
		</div>
	);
}
