import { standardSchemaResolver as zodResolver } from "@hookform/resolvers/standard-schema";
import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { GiteaIcon } from "~/components/icons/data-tools-icons";
import { AlertBlock } from "~/components/shared/alert-block";
import { Button } from "~/components/ui/button";
import { CardContent } from "~/components/ui/card";
import {
	Dialog,
	DialogContent,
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
import {
	type GiteaProviderResponse,
	getGiteaOAuthUrl,
} from "~/utils/gitea-utils";
import { useUrl } from "~/utils/hooks/use-url";

const Schema = z.object({
	name: z.string().min(1, {
		message: "Name is required",
	}),
	giteaUrl: z.string().min(1, {
		message: "Gitea URL is required",
	}),
	giteaInternalUrl: z
		.union([z.string().url(), z.literal("")])
		.optional()
		.transform((v) => (v === "" ? undefined : v)),
	clientId: z.string().min(1, {
		message: "Client ID is required",
	}),
	clientSecret: z.string().min(1, {
		message: "Client Secret is required",
	}),
	redirectUri: z.string().min(1, {
		message: "Redirect URI is required",
	}),
	organizationName: z.string().optional(),
});

type Schema = z.infer<typeof Schema>;

export const AddGiteaProvider = () => {
	const [isOpen, setIsOpen] = useState(false);

	const urlObj = useUrl();
	const baseUrl =
		typeof urlObj === "string" ? urlObj : (urlObj as any)?.url || "";

	const { mutateAsync, error, isError } = api.gitea.create.useMutation();
	const webhookUrl = `${baseUrl}/api/providers/gitea/callback`;

	const form = useForm({
		defaultValues: {
			clientId: "",
			clientSecret: "",
			redirectUri: webhookUrl,
			name: "",
			giteaUrl: "https://gitea.com",
			giteaInternalUrl: "",
		},
		resolver: zodResolver(Schema),
	});

	const giteaUrl = form.watch("giteaUrl");

	useEffect(() => {
		form.reset({
			clientId: "",
			clientSecret: "",
			redirectUri: webhookUrl,
			name: "",
			giteaUrl: "https://gitea.com",
			giteaInternalUrl: "",
		});
	}, [form, webhookUrl, isOpen]);

	const onSubmit = async (data: Schema) => {
		try {
			// Send the form data to create the Gitea provider
			const result = (await mutateAsync({
				clientId: data.clientId,
				clientSecret: data.clientSecret,
				name: data.name,
				redirectUri: data.redirectUri,
				giteaUrl: data.giteaUrl,
				giteaInternalUrl: data.giteaInternalUrl || undefined,
				organizationName: data.organizationName,
			})) as unknown as GiteaProviderResponse;

			// Check if we have a giteaId from the response
			if (!result || !result.giteaId) {
				toast.error(t("Failed to get Gitea ID from response"));
				return;
			}

			window.open(getGiteaOAuthUrl(result.giteaId), "_blank");

			toast.success(t("Gitea provider created successfully"));
			setIsOpen(false);
		} catch (error: unknown) {
			if (error instanceof Error) {
				toast.error(
					t("Error configuring Gitea: {message}", { message: error.message }),
				);
			} else {
				toast.error(t("An unknown error occurred."));
			}
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>
				<Button
					variant="default"
					className="flex items-center space-x-1 bg-ok text-white hover:bg-ok"
				>
					<GiteaIcon />
					<span>Gitea</span>
				</Button>
			</DialogTrigger>
			<DialogContent className="sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						{t("Gitea Provider")} <GiteaIcon className="size-5" />
					</DialogTitle>
				</DialogHeader>

				{isError && <AlertBlock type="error">{t(error?.message)}</AlertBlock>}
				<Form {...form}>
					<form
						id="hook-form-add-gitea"
						onSubmit={form.handleSubmit(onSubmit)}
						className="grid w-full gap-1"
					>
						<CardContent className="p-0">
							<div className="flex flex-col gap-4">
								<p className="text-muted-foreground text-sm">
									{t(
										"To integrate your Gitea account, you need to create a new application in your Gitea settings. Follow these steps:",
									)}
								</p>
								<ol className="list-decimal list-inside text-sm text-muted-foreground">
									<li className="flex flex-row gap-2 items-center">
										{t("Go to your Gitea settings")}{" "}
										<a
											href={`${giteaUrl}/user/settings/applications`}
											target="_blank"
											rel="noopener"
										>
											<ExternalLink className="w-fit text-primary size-4" />
										</a>
									</li>
									<li>
										{t("Navigate to Applications")} {"->"}{" "}
										{t("Create new OAuth2 Application")}
									</li>
									<li>
										{t("Create a new application with the following details:")}
										<ul className="list-disc list-inside ml-4">
											<li>{t("Name: QeterPanel")}</li>
											<li>
												{t("Redirect URI:")}{" "}
												<span className="text-primary">{webhookUrl}</span>{" "}
											</li>
										</ul>
									</li>
									<li>
										{t(
											"After creating, you'll receive an ID and Secret, copy them and paste them below.",
										)}
									</li>
								</ol>
								<FormField
									control={form.control}
									name="name"
									render={({ field }) => (
										<FormItem>
											<FormLabel>{t("Name")}</FormLabel>
											<FormControl>
												<Input
													placeholder={t("Random Name eg(my-personal-account)")}
													{...field}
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
												<Input placeholder="https://gitea.com/" {...field} />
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
									name="redirectUri"
									render={({ field }) => (
										<FormItem>
											<FormLabel>{t("Redirect URI")}</FormLabel>
											<FormControl>
												<Input
													disabled
													placeholder={t("Random Name eg(my-personal-account)")}
													{...field}
												/>
											</FormControl>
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

								<Button isLoading={form.formState.isSubmitting}>
									{t("Configure Gitea App")}
								</Button>
							</div>
						</CardContent>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};
