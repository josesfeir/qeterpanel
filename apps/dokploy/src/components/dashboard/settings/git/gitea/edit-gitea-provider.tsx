import { standardSchemaResolver as zodResolver } from "@hookform/resolvers/standard-schema";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { PenBoxIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "~/components/ui/dialog";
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
import { t } from "~/lib/i18n";
import { api } from "~/utils/api";
import { getGiteaOAuthUrl } from "~/utils/gitea-utils";
import { useUrl } from "~/utils/hooks/use-url";

const formSchema = z.object({
	name: z.string().min(1, "Name is required"),
	giteaUrl: z.string().min(1, "Gitea URL is required"),
	giteaInternalUrl: z
		.union([z.string().url(), z.literal("")])
		.optional()
		.transform((v) => (v === "" ? undefined : v)),
	clientId: z.string().min(1, "Client ID is required"),
	clientSecret: z.string().min(1, "Client Secret is required"),
});

interface Props {
	giteaId: string;
}

export const EditGiteaProvider = ({ giteaId }: Props) => {
	const navigate = useNavigate();
	const { connected, error } = useSearch({ strict: false });
	const [open, setOpen] = useState(false);
	const {
		data: gitea,
		isLoading,
		refetch,
	} = api.gitea.one.useQuery({ giteaId });
	const { mutateAsync, isPending: isUpdating } = api.gitea.update.useMutation();
	const { mutateAsync: testConnection, isPending: isTesting } =
		api.gitea.testConnection.useMutation();
	const url = useUrl();
	const utils = api.useUtils();

	useEffect(() => {
		if (connected) {
			toast.success(t("Successfully connected to Gitea"), {
				description: t("Your Gitea provider has been authorized."),
				id: "gitea-connection-success",
			});
			refetch();
			navigate({
				to: "/dashboard/settings/git-providers",
				search: {},
				replace: true,
			});
		}

		if (error) {
			toast.error(t("Gitea Connection Failed"), {
				description: decodeURIComponent(error as string),
				id: "gitea-connection-error",
			});
			navigate({
				to: "/dashboard/settings/git-providers",
				search: {},
				replace: true,
			});
		}
	}, [connected, error, navigate, refetch]);

	const form = useForm({
		resolver: zodResolver(formSchema),
		defaultValues: {
			name: "",
			giteaUrl: "https://gitea.com",
			giteaInternalUrl: "",
			clientId: "",
			clientSecret: "",
		},
	});

	useEffect(() => {
		if (gitea) {
			form.reset({
				name: gitea.gitProvider?.name || "",
				giteaUrl: gitea.giteaUrl || "https://gitea.com",
				giteaInternalUrl: gitea.giteaInternalUrl || "",
				clientId: gitea.clientId || "",
				clientSecret: gitea.clientSecret || "",
			});
		}
	}, [gitea, form]);

	const onSubmit = async (values: z.infer<typeof formSchema>) => {
		await mutateAsync({
			giteaId: giteaId,
			gitProviderId: gitea?.gitProvider?.gitProviderId || "",
			name: values.name,
			giteaUrl: values.giteaUrl,
			giteaInternalUrl: values.giteaInternalUrl ?? null,
			clientId: values.clientId,
			clientSecret: values.clientSecret,
		})
			.then(async () => {
				await utils.gitProvider.getAll.invalidate();
				toast.success(t("Gitea provider updated successfully"));
				await refetch();
				setOpen(false);
			})
			.catch(() => {
				toast.error(t("Error updating Gitea provider"));
			});
	};

	const handleTestConnection = async () => {
		try {
			const result = await testConnection({ giteaId });
			toast.success(t("Gitea Connection Verified"), {
				description: result,
			});
		} catch (error: any) {
			const authUrl = getGiteaOAuthUrl(giteaId);

			toast.error(t("Gitea Not Connected"), {
				description:
					t(error.message) ||
					t("Please complete the OAuth authorization process."),
				action: {
					label: t("Authorize Now"),
					onClick: () => window.open(authUrl, "_blank"),
				},
			});
		}
	};

	if (isLoading) {
		return (
			<Button variant="ghost" size="icon" disabled>
				<PenBoxIcon className="h-4 w-4 text-muted-foreground" />
			</Button>
		);
	}

	// Function to handle dialog open state
	const handleOpenChange = (newOpen: boolean) => {
		setOpen(newOpen);
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<Button variant="ghost" size="icon" className="group hover:bg-info/10">
					<PenBoxIcon className="size-3.5 text-primary group-hover:text-info" />
				</Button>
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{t("Edit Gitea Provider")}</DialogTitle>
					<DialogDescription>
						{t("Update your Gitea provider details.")}
					</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
						<FormField
							control={form.control}
							name="name"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("Name")}</FormLabel>
									<FormControl>
										<Input
											placeholder={t("My Gitea")}
											{...field}
											autoFocus={false}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="giteaUrl"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("Gitea URL")}</FormLabel>
									<FormControl>
										<Input placeholder="https://gitea.example.com" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="giteaInternalUrl"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("Internal URL (Optional)")}</FormLabel>
									<FormControl>
										<Input
											placeholder="http://gitea:3000"
											{...field}
											value={field.value ?? ""}
										/>
									</FormControl>
									<FormDescription>
										{t(
											"Use when Gitea runs on the same instance as QeterPanel. Used for OAuth token exchange to reach Gitea via internal network (e.g. Docker service name).",
										)}
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="clientId"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("Client ID")}</FormLabel>
									<FormControl>
										<Input placeholder={t("Client ID")} {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="clientSecret"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("Client Secret")}</FormLabel>
									<FormControl>
										<Input
											type="password"
											placeholder={t("Client Secret")}
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="flex justify-end gap-2">
							<Button
								type="button"
								variant="outline"
								onClick={handleTestConnection}
								isLoading={isTesting}
							>
								{t("Test Connection")}
							</Button>

							<Button
								type="button"
								variant="outline"
								onClick={() => window.open(getGiteaOAuthUrl(giteaId), "_blank")}
							>
								{t("Connect to Gitea")}
							</Button>

							<Button type="submit" isLoading={isUpdating}>
								{t("Save")}
							</Button>
						</div>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};
