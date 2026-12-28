import { ExternalLink, PlusIcon } from "lucide-react";
import { AlertBlock } from "~/components/shared/alert-block";
import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "~/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { t } from "~/lib/i18n";
import { AddManager } from "./manager/add-manager";
import { AddWorker } from "./workers/add-worker";

interface Props {
	serverId?: string;
}

export const AddNode = ({ serverId }: Props) => {
	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button className="w-full cursor-pointer space-x-3">
					<PlusIcon className="h-4 w-4" />
					{t("Add Node")}
				</Button>
			</DialogTrigger>
			<DialogContent className="sm:max-w-4xl">
				<DialogHeader>
					<DialogTitle>{t("Add Node")}</DialogTitle>
					<DialogDescription className="flex flex-col gap-2">
						{t(
							"Follow the steps to add a new node to your cluster, before you start using this feature, you need to understand how docker swarm works.",
						)}{" "}
						<a
							href="https://docs.docker.com/engine/swarm/"
							target="_blank"
							className="text-primary flex flex-row gap-2 items-center"
							rel="noopener"
						>
							{t("Docker Swarm")}
							<ExternalLink className="h-4 w-4" />
						</a>
						<a
							href="https://docs.docker.com/engine/swarm/how-swarm-mode-works/nodes/"
							target="_blank"
							className="text-primary flex flex-row gap-2 items-center"
							rel="noopener"
						>
							{t("Architecture")}
							<ExternalLink className="h-4 w-4" />
						</a>
						<AlertBlock type="warning">
							{t(
								"Make sure you use the same architecture as the node you are adding.",
							)}
						</AlertBlock>
					</DialogDescription>
				</DialogHeader>
				<div className="flex flex-col gap-2">
					<Tabs defaultValue="worker">
						<TabsList>
							<TabsTrigger value="worker">{t("Worker")}</TabsTrigger>
							<TabsTrigger value="manager">{t("Manager")}</TabsTrigger>
						</TabsList>
						<TabsContent value="worker" className="pt-4 overflow-hidden">
							<AddWorker serverId={serverId} />
						</TabsContent>
						<TabsContent value="manager" className="pt-4 overflow-hidden">
							<AddManager serverId={serverId} />
						</TabsContent>
					</Tabs>
				</div>
			</DialogContent>
		</Dialog>
	);
};
