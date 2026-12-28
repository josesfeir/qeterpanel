import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AlertBlock } from "~/components/shared/alert-block";
import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "~/components/ui/dialog";
import { t } from "~/lib/i18n";
import { pluralize } from "~/lib/utils";
import { api } from "~/utils/api";
import { ServerServicesList, useServerServices } from "./server-services-list";

interface Props {
	serverId: string;
	serverName: string;
	children: React.ReactNode;
}

export const DeleteServerModal = ({
	serverId,
	serverName,
	children,
}: Props) => {
	const [open, setOpen] = useState(false);
	const utils = api.useUtils();

	const { services, isLoading, deletingId, deleteService } = useServerServices(
		serverId,
		open,
	);
	const { mutateAsync: deleteServer, isPending: isDeletingServer } =
		api.server.remove.useMutation();

	const canDelete = (services?.length ?? 0) === 0;

	const handleDeleteServer = async () => {
		try {
			const result = await deleteServer({ serverId });
			toast.success(
				t("Server {serverName} deleted successfully", { serverName }),
			);
			if (result?.vectorAgentRemovalWarning) {
				toast.error(
					t(
						"Couldn't reach this host to remove the Vector logs and metrics agent; if it was deployed it may still be running: {vectorAgentRemovalWarning}",
						{ vectorAgentRemovalWarning: result.vectorAgentRemovalWarning },
					),
				);
			}
			setOpen(false);
			utils.server.all.invalidate();
		} catch (error: any) {
			toast.error(t(error.message));
		}
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>{children}</DialogTrigger>
			<DialogContent
				className="max-w-lg"
				onCloseAutoFocus={(e) => e.preventDefault()}
			>
				<DialogHeader>
					<DialogTitle>{t("Delete Server")}</DialogTitle>
					<DialogDescription>
						{t('This will permanently delete "')}
						{serverName}
						{t('" and all associated data.')}
					</DialogDescription>
				</DialogHeader>

				{isLoading ? (
					<div className="flex justify-center py-6">
						<Loader2 className="size-5 animate-spin text-muted-foreground" />
					</div>
				) : canDelete ? (
					<AlertBlock type="info">
						{t(
							"No services are associated with this server. You can delete it safely.",
						)}
					</AlertBlock>
				) : (
					<div className="flex flex-col gap-3">
						<AlertBlock type="warning">
							{t(
								"This server has {services} associated. Delete them before removing the server.",
								{ services: pluralize(services?.length ?? 0, "service") },
							)}
						</AlertBlock>
						<ServerServicesList
							services={services ?? []}
							deletingId={deletingId}
							onDelete={deleteService}
						/>
					</div>
				)}

				<DialogFooter>
					<Button variant="outline" onClick={() => setOpen(false)}>
						{t("Cancel")}
					</Button>
					<Button
						variant="destructive"
						disabled={!canDelete || isDeletingServer}
						onClick={handleDeleteServer}
					>
						{t("Delete Server")}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
