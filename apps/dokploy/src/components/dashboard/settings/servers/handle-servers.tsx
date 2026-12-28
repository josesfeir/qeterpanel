import { standardSchemaResolver as zodResolver } from "@hookform/resolvers/standard-schema";
import { Link } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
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
import { DropdownMenuItem } from "~/components/ui/dropdown-menu";
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "~/components/ui/form";
import { Input } from "~/components/ui/input";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import { Switch } from "~/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Textarea } from "~/components/ui/textarea";
import { t } from "~/lib/i18n";
import { api } from "~/utils/api";
import { ConnectServer, useConnectServer } from "./connect-server";
import { SetupServer } from "./setup-server";

const Schema = z.object({
	name: z.string().min(1, {
		message: "Name is required",
	}),
	description: z.string().optional(),
	ipAddress: z.string().min(1, {
		message: "IP Address is required",
	}),
	port: z.number().optional(),
	username: z.string().optional(),
	sshKeyId: z.string().min(1, {
		message: "SSH Key is required",
	}),
	serverType: z.enum(["deploy", "build"]).default("deploy"),
	enableDockerCleanup: z.boolean().default(true),
});

type Schema = z.infer<typeof Schema>;

interface Props {
	serverId?: string;
	children?: React.ReactNode;
}

export const HandleServers = ({ serverId, children }: Props) => {
	const utils = api.useUtils();
	const [isOpen, setIsOpen] = useState(false);
	const [setupServerId, setSetupServerId] = useState<string | null>(null);
	const connectSession = useConnectServer();
	const { data: canCreateMoreServers, refetch } =
		api.stripe.canCreateMoreServers.useQuery();

	const { data, refetch: refetchServer } = api.server.one.useQuery(
		{
			serverId: serverId || "",
		},
		{
			enabled: !!serverId,
		},
	);

	const isCloudServer = !!data?.isCloudServer;
	const { data: sshKeys } = api.sshKey.all.useQuery();
	const { data: auth } = api.user.get.useQuery();
	const { mutateAsync, error, isPending, isError } = serverId
		? api.server.update.useMutation()
		: api.server.create.useMutation();
	const form = useForm({
		defaultValues: {
			description: "",
			name: "",
			ipAddress: "",
			port: 22,
			username: "root",
			sshKeyId: "",
			serverType: "deploy",
			enableDockerCleanup: true,
		},
		resolver: zodResolver(Schema),
	});

	useEffect(() => {
		form.reset({
			description: data?.description || "",
			name: data?.name || "",
			ipAddress: data?.ipAddress || "",
			port: data?.port || 22,
			username: data?.username || "root",
			sshKeyId: data?.sshKeyId || "",
			serverType: data?.serverType || "deploy",
			enableDockerCleanup: data?.enableDockerCleanup ?? true,
		});
	}, [form, form.reset, form.formState.isSubmitSuccessful, data]);

	useEffect(() => {
		refetch();
	}, [isOpen]);

	const onSubmit = async (data: Schema) => {
		await mutateAsync({
			name: data.name,
			description: data.description || "",
			ipAddress: data.ipAddress?.trim() || "",
			port: data.port || 22,
			username: data.username || "root",
			sshKeyId: data.sshKeyId || "",
			serverType: data.serverType || "deploy",
			enableDockerCleanup: data.enableDockerCleanup,
			serverId: serverId || "",
		})
			.then(async (_data) => {
				await utils.server.all.invalidate();
				refetchServer();
				toast.success(serverId ? t("Server Updated") : t("Server Created"));
				setIsOpen(false);
			})
			.catch(() => {
				toast.error(
					serverId
						? t("Error updating a server")
						: t("Error creating a server"),
				);
			});
	};

	const manualForm = (
		<>
			{!canCreateMoreServers && (
				<AlertBlock type="warning" className="mt-4">
					{t("You cannot create more servers,")}{" "}
					<Link to="/dashboard/settings/billing" className="text-primary">
						{t("Please upgrade your plan")}
					</Link>
				</AlertBlock>
			)}
			{isError && <AlertBlock type="error">{t(error?.message)}</AlertBlock>}
			<Form {...form}>
				<form
					id="hook-form-add-server"
					onSubmit={form.handleSubmit(onSubmit)}
					className="grid w-full gap-4"
				>
					<div className="flex flex-col gap-4 ">
						<FormField
							control={form.control}
							name="name"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("Name")}</FormLabel>
									<FormControl>
										<Input placeholder={t("Hostinger Server")} {...field} />
									</FormControl>

									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
					<FormField
						control={form.control}
						name="description"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("Description")}</FormLabel>
								<FormControl>
									<Textarea
										placeholder={t("This server is for databases...")}
										className="resize-none"
										{...field}
									/>
								</FormControl>

								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="serverType"
						render={({ field }) => {
							const serverTypeValue = form.watch("serverType");
							return (
								<FormItem>
									<FormLabel>{t("Server Type")}</FormLabel>
									<Select
										onValueChange={field.onChange}
										defaultValue={field.value}
									>
										<SelectTrigger>
											<SelectValue placeholder={t("Select a server type")} />
										</SelectTrigger>
										<SelectContent>
											<SelectGroup>
												<SelectItem value="deploy">
													{t("Deploy Server")}
												</SelectItem>
												<SelectItem value="build">
													{t("Build Server")}
												</SelectItem>
												<SelectLabel>{t("Server Type")}</SelectLabel>
											</SelectGroup>
										</SelectContent>
									</Select>
									<FormMessage />
									{serverTypeValue === "deploy" && (
										<AlertBlock type="info" className="mt-2">
											{t(
												"Deploy servers are used to run your applications, databases, and services. They handle the deployment and execution of your projects.",
											)}
										</AlertBlock>
									)}
									{serverTypeValue === "build" && (
										<AlertBlock type="info" className="mt-2">
											{t(
												"Build servers are dedicated to building your applications. They handle the compilation and build process, offloading this work from your deployment servers. Build servers won't appear in deployment options.",
											)}
										</AlertBlock>
									)}
								</FormItem>
							);
						}}
					/>
					{isCloudServer && (
						<AlertBlock type="info">
							{t(
								"This is a Cloud Server, so its IP, port, username and SSH key are managed by QeterPanel Cloud.",
							)}{" "}
							{auth?.role === "owner" && (
								<Link
									to="/dashboard/settings/cloud-servers"
									className="underline"
								>
									{t("Manage it in Billing → Cloud Servers")}
								</Link>
							)}
						</AlertBlock>
					)}
					<FormField
						control={form.control}
						name="sshKeyId"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("Select a SSH Key")}</FormLabel>
								<Select
									onValueChange={field.onChange}
									defaultValue={field.value}
									disabled={isCloudServer}
								>
									<SelectTrigger>
										<SelectValue placeholder={t("Select a SSH Key")} />
									</SelectTrigger>
									<SelectContent>
										<SelectGroup>
											{sshKeys?.map((sshKey) => (
												<SelectItem
													key={sshKey.sshKeyId}
													value={sshKey.sshKeyId}
												>
													{sshKey.name}
												</SelectItem>
											))}
											<SelectLabel>
												{t("Registries (")}
												{sshKeys?.length})
											</SelectLabel>
										</SelectGroup>
									</SelectContent>
								</Select>
								<FormMessage />
							</FormItem>
						)}
					/>
					<div className="grid grid-cols-2 gap-4">
						<FormField
							control={form.control}
							name="ipAddress"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("IP Address")}</FormLabel>
									<FormControl>
										<Input
											placeholder="192.168.1.100"
											{...field}
											disabled={isCloudServer}
										/>
									</FormControl>

									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="port"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("Port")}</FormLabel>
									<FormControl>
										<Input
											placeholder="22"
											{...field}
											disabled={isCloudServer}
											onChange={(e) => {
												const value = e.target.value;
												if (value === "") {
													field.onChange(0);
												} else {
													const number = Number.parseInt(value, 10);
													if (!Number.isNaN(number)) {
														field.onChange(number);
													}
												}
											}}
										/>
									</FormControl>

									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<FormField
						control={form.control}
						name="username"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("Username")}</FormLabel>
								<FormControl>
									<Input
										placeholder="root"
										{...field}
										disabled={isCloudServer}
									/>
								</FormControl>
								<FormDescription>
									{t(
										'Use "root" or a non-root user with passwordless sudo access.',
									)}
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="enableDockerCleanup"
						render={({ field }) => (
							<FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
								<div className="space-y-0.5">
									<FormLabel>{t("Enable Docker Cleanup")}</FormLabel>
									<FormDescription>
										{t(
											"Automatically prune unused Docker images daily. Keeps disk usage in check on this remote server.",
										)}
									</FormDescription>
								</div>
								<FormControl>
									<Switch
										checked={field.value}
										onCheckedChange={field.onChange}
									/>
								</FormControl>
							</FormItem>
						)}
					/>
				</form>

				<DialogFooter>
					<Button
						isLoading={isPending}
						disabled={!canCreateMoreServers && !serverId}
						form="hook-form-add-server"
						type="submit"
					>
						{serverId ? t("Update") : t("Create")}
					</Button>
				</DialogFooter>
			</Form>
		</>
	);

	return (
		<>
			<Dialog open={isOpen} onOpenChange={setIsOpen}>
				{children ? (
					<DialogTrigger asChild>{children}</DialogTrigger>
				) : serverId ? (
					<DialogTrigger asChild>
						<DropdownMenuItem
							className="w-full cursor-pointer "
							onSelect={(e) => {
								e.preventDefault();
							}}
						>
							{t("Edit Server")}
						</DropdownMenuItem>
					</DialogTrigger>
				) : (
					<DialogTrigger asChild>
						<Button className="cursor-pointer space-x-3">
							<PlusIcon className="h-4 w-4" />
							{t("Create Server")}
						</Button>
					</DialogTrigger>
				)}
				<DialogContent
					className="sm:max-w-3xl "
					onCloseAutoFocus={(e) => e.preventDefault()}
				>
					<DialogHeader>
						<DialogTitle>
							{serverId ? t("Edit") : t("Create")} {t("Server")}
						</DialogTitle>
						<DialogDescription>
							{serverId ? t("Edit") : t("Create")}{" "}
							{t("a server to deploy your applications remotely.")}
						</DialogDescription>
					</DialogHeader>
					{!isCloudServer && (
						<div>
							<p className="text-primary text-sm font-medium">
								{t(
									"You may need to purchase or rent a Virtual Private Server (VPS) to proceed. We recommend using one of these heavily tested providers:",
								)}
							</p>
							<ul className="list-inside list-disc pl-4 text-sm text-muted-foreground mt-4">
								<li>
									<a
										href="https://www.hostinger.com/vps-hosting?REFERRALCODE=1SIUMAURICI97"
										className="text-link underline"
									>
										{t("Hostinger - Get 20% Discount")}
									</a>
								</li>
								<li>
									<a
										href=" https://app.americancloud.com/register?ref=dokploy"
										className="text-link underline"
									>
										{t("American Cloud - Get $20 Credits")}
									</a>
								</li>
								<li>
									<a
										href="https://m.do.co/c/db24efd43f35"
										className="text-link underline"
									>
										{t("DigitalOcean - Get $200 Credits")}
									</a>
								</li>
								<li>
									<a
										href="https://hetzner.cloud/?ref=vou4fhxJ1W2D"
										className="text-link underline"
									>
										{t("Hetzner - Get €20 Credits")}
									</a>
								</li>
								<li>
									<a
										href="https://www.vultr.com/?ref=9679828"
										className="text-link underline"
									>
										{t("Vultr")}
									</a>
								</li>
								<li>
									<a
										href="https://www.linode.com/es/pricing/#compute-shared"
										className="text-link underline"
									>
										{t("Linode")}
									</a>
								</li>
							</ul>
							<AlertBlock className="mt-4 px-4">
								{t(
									"You are free to use whatever provider, but we recommend to use one of the above, to avoid issues.",
								)}
							</AlertBlock>
						</div>
					)}
					{serverId ? (
						manualForm
					) : (
						<Tabs defaultValue="command">
							<TabsList className="grid w-full grid-cols-2">
								<TabsTrigger value="command">{t("Run a command")}</TabsTrigger>
								<TabsTrigger value="manual">{t("Manual (SSH)")}</TabsTrigger>
							</TabsList>
							<TabsContent
								value="command"
								forceMount
								className="pt-2 data-[state=inactive]:hidden"
							>
								<ConnectServer
									session={connectSession}
									onClose={() => setIsOpen(false)}
									onCompleteSetup={(id) => {
										setIsOpen(false);
										setSetupServerId(id);
									}}
								/>
							</TabsContent>
							<TabsContent value="manual" className="grid gap-4 pt-2">
								{manualForm}
							</TabsContent>
						</Tabs>
					)}
				</DialogContent>
			</Dialog>
			{setupServerId && (
				<SetupServer
					serverId={setupServerId}
					open
					defaultTab="deployments"
					onOpenChange={(open) => {
						if (!open) {
							setSetupServerId(null);
							utils.server.all.invalidate();
						}
					}}
				/>
			)}
		</>
	);
};
