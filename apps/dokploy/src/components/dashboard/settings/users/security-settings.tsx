import { toast } from "sonner";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "~/components/ui/card";
import { Label } from "~/components/ui/label";
import { Switch } from "~/components/ui/switch";
import { t } from "~/lib/i18n";
import { api } from "~/utils/api";
import { SignInRequirementSettings } from "./sign-in-requirement-settings";

export const SecuritySettings = () => {
	const { data: organization, refetch } = api.organization.active.useQuery();
	const { mutateAsync, isPending } =
		api.organization.updateSensitiveActionVerification.useMutation();

	const handleToggle = async (enabled: boolean) => {
		try {
			await mutateAsync({ enabled });
			await refetch();
			toast.success(
				enabled
					? t("Identity verification enabled")
					: t("Identity verification disabled"),
			);
		} catch (error) {
			toast.error(
				error instanceof Error
					? t(error.message)
					: t("Error updating identity verification"),
			);
		}
	};

	return (
		<div className="w-full">
			<Card className="h-full rounded-md bg-card ring-1 ring-border max-w-5xl mx-auto">
				<div className="rounded-md bg-card ">
					<CardHeader>
						<CardTitle className="text-xl flex flex-row gap-2">
							{t("Security")}
						</CardTitle>
						<CardDescription>
							{t("Security settings for this organization.")}
						</CardDescription>
					</CardHeader>
					<CardContent className="py-6 border-t">
						<div className="flex items-start justify-between gap-6">
							<div className="flex flex-col gap-1">
								<Label htmlFor="sensitive-action-verification">
									{t("Require identity verification for sensitive actions")}
								</Label>
								<p className="text-sm text-muted-foreground">
									{t(
										"Members must confirm their identity (password, passkey or signing in again) before deleting resources or changing access. Verification lasts 5 minutes. API keys are not affected.",
									)}
								</p>
							</div>
							<Switch
								id="sensitive-action-verification"
								checked={!!organization?.requireSensitiveActionVerification}
								onCheckedChange={handleToggle}
								disabled={isPending || !organization}
							/>
						</div>
					</CardContent>
					<CardContent className="py-6 border-t">
						<SignInRequirementSettings />
					</CardContent>
				</div>
			</Card>
		</div>
	);
};
