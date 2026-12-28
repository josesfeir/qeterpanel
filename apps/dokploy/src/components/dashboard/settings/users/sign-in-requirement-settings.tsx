import { useState } from "react";
import { toast } from "sonner";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "~/components/ui/alert-dialog";
import { Label } from "~/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "~/components/ui/select";
import { t } from "~/lib/i18n";
import { pluralize } from "~/lib/utils";
import { api } from "~/utils/api";

type Requirement = "none" | "two_factor" | "passkey";

const DESCRIPTIONS: Record<Requirement, string> = {
	get none() {
		return t("Members can sign in with any method enabled on this server.");
	},
	get two_factor() {
		return t(
			"Members who have a password must set up two-factor authentication before they can use this organization. Members without a password (SSO or social sign-in only) are not affected. Existing API keys keep working.",
		);
	},
	get passkey() {
		return t(
			"Members must sign in with a passkey or with this organization's SSO to use this organization. Password and social sign-ins are blocked until they sign in again with a passkey. Existing API keys keep working.",
		);
	},
};

export const SignInRequirementSettings = () => {
	const utils = api.useUtils();
	const { data: organization } = api.organization.active.useQuery();
	const { data: compliance } = api.organization.signInCompliance.useQuery();
	const { mutateAsync, isPending } =
		api.organization.updateSignInRequirement.useMutation();
	const [pending, setPending] = useState<Requirement | null>(null);

	const current = (organization?.signInRequirement ?? "none") as Requirement;

	const apply = async (requirement: Requirement) => {
		try {
			await mutateAsync({ requirement });
			await Promise.all([
				utils.organization.active.invalidate(),
				utils.organization.signInCompliance.invalidate(),
			]);
			toast.success(t("Sign-in requirement updated"));
		} catch (error) {
			toast.error(
				error instanceof Error
					? t(error.message)
					: t("Error updating the sign-in requirement"),
			);
		}
	};

	const onChange = (value: string) => {
		const requirement = value as Requirement;
		if (requirement === current) return;
		if (requirement === "none") {
			void apply(requirement);
			return;
		}
		setPending(requirement);
	};

	const affected =
		pending && compliance
			? compliance.filter((m) =>
					pending === "two_factor" ? !m.meetsTwoFactor : !m.meetsPasskey,
				)
			: [];
	const notCovered =
		pending === "two_factor" && compliance
			? compliance.filter((m) => !m.hasPassword)
			: [];
	const affectedKeys = affected.reduce((sum, m) => sum + m.apiKeysCount, 0);

	return (
		<div className="flex items-start justify-between gap-6">
			<div className="flex flex-col gap-1">
				<Label htmlFor="sign-in-requirement">{t("Sign-in requirement")}</Label>
				<p className="text-sm text-muted-foreground">{DESCRIPTIONS[current]}</p>
			</div>
			<Select
				value={current}
				onValueChange={onChange}
				disabled={isPending || !organization}
			>
				<SelectTrigger id="sign-in-requirement" className="w-56 shrink-0">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectItem value="none">{t("None")}</SelectItem>
					<SelectItem value="two_factor">
						{t("Two-factor authentication")}
					</SelectItem>
					<SelectItem value="passkey">{t("Passkey")}</SelectItem>
				</SelectContent>
			</Select>

			<AlertDialog
				open={pending !== null}
				onOpenChange={(open) => {
					if (!open) setPending(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							{pending === "passkey"
								? t("Require passkey sign-in?")
								: t("Require two-factor authentication?")}
						</AlertDialogTitle>
						<AlertDialogDescription asChild>
							<div className="flex flex-col gap-3 text-sm">
								<p>{pending ? DESCRIPTIONS[pending] : null}</p>
								{affected.length > 0 ? (
									<div>
										<p className="font-medium text-foreground">
											{t(
												pending === "passkey"
													? "{members} will be asked to register a passkey or use SSO:"
													: "{members} will be asked to set up two-factor authentication:",
												{ members: pluralize(affected.length, "member") },
											)}
										</p>
										<ul className="list-disc pl-5">
											{affected.map((m) => (
												<li key={m.userId}>
													{m.email}
													{m.apiKeysCount > 0
														? ` (${pluralize(m.apiKeysCount, "API key")})`
														: ""}
												</li>
											))}
										</ul>
									</div>
								) : (
									<p>
										{pending === "passkey"
											? t(
													"All members have a passkey or this organization's SSO.",
												)
											: t("All members already meet this requirement.")}
									</p>
								)}
								{pending === "passkey" && (
									<p>
										{t(
											"Sessions started any other way are blocked right away, including current ones: members sign in again with their passkey or SSO.",
										)}
									</p>
								)}
								{affectedKeys > 0 && (
									<p>
										{t(
											"API keys keep working. Revoke them if those members should lose access until they comply.",
										)}
									</p>
								)}
								{notCovered.length > 0 && (
									<p>
										{t(
											"{members} without a password (SSO or social) not affected.",
											{ members: pluralize(notCovered.length, "member") },
										)}
									</p>
								)}
								{pending === "passkey" && (
									<p>
										{t(
											"Keep two-factor authentication enabled on your own account: it is how you register a new passkey if you lose yours.",
										)}
									</p>
								)}
							</div>
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>{t("Cancel")}</AlertDialogCancel>
						<AlertDialogAction
							onClick={() => {
								if (pending) void apply(pending);
								setPending(null);
							}}
						>
							{t("Confirm")}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
};
