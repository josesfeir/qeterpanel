import { lazy, Suspense, useState } from "react";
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
import { DropdownMenuItem } from "~/components/ui/dropdown-menu";
import { t } from "~/lib/i18n";

const Terminal = lazy(() =>
	import("./docker-terminal").then((e) => ({ default: e.DockerTerminal })),
);

interface Props {
	containerId: string;
	serverId?: string;
	children?: React.ReactNode;
	serviceId?: string;
}

export const DockerTerminalModal = ({
	children,
	containerId,
	serverId,
	serviceId,
}: Props) => {
	const [mainDialogOpen, setMainDialogOpen] = useState(false);
	const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

	const handleMainDialogOpenChange = (open: boolean) => {
		if (!open) {
			setConfirmDialogOpen(true);
		} else {
			setMainDialogOpen(true);
		}
	};

	const handleConfirm = () => {
		setConfirmDialogOpen(false);
		setMainDialogOpen(false);
	};

	const handleCancel = () => {
		setConfirmDialogOpen(false);
	};
	return (
		<Dialog open={mainDialogOpen} onOpenChange={handleMainDialogOpenChange}>
			<DialogTrigger asChild>
				<DropdownMenuItem
					className="w-full cursor-pointer space-x-3"
					onSelect={(e) => e.preventDefault()}
				>
					{children}
				</DropdownMenuItem>
			</DialogTrigger>
			<DialogContent
				className="sm:max-w-7xl"
				onEscapeKeyDown={(event) => event.preventDefault()}
			>
				<DialogHeader>
					<DialogTitle>{t("Docker Terminal")}</DialogTitle>
					<DialogDescription>
						{t("Easy way to access to docker container")}
					</DialogDescription>
				</DialogHeader>

				<Suspense>
					<Terminal
						id="terminal"
						containerId={containerId}
						serverId={serverId || ""}
						serviceId={serviceId}
					/>
				</Suspense>
				<Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
					<DialogContent onEscapeKeyDown={(event) => event.preventDefault()}>
						<DialogHeader>
							<DialogTitle>
								{t("Are you sure you want to close the terminal?")}
							</DialogTitle>
							<DialogDescription>
								{t(
									"By clicking the confirm button, the terminal will be closed.",
								)}
							</DialogDescription>
						</DialogHeader>
						<DialogFooter>
							<Button variant="outline" onClick={handleCancel}>
								{t("Cancel")}
							</Button>
							<Button onClick={handleConfirm}>{t("Confirm")}</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</DialogContent>
		</Dialog>
	);
};
