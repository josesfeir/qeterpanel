import { useNavigate } from "@tanstack/react-router";
import {
	BookIcon,
	DatabaseIcon,
	GitMergeIcon,
	GlobeIcon,
	UsersIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import ConfettiExplosion from "react-confetti-explosion";
import { Button } from "~/components/ui/button";
import { t } from "~/lib/i18n";

interface Props {
	projectId?: string;
	environmentId?: string;
	onFinish: () => void | Promise<void>;
}

const features = [
	{
		icon: DatabaseIcon,
		get title() {
			return t("Databases");
		},
		get description() {
			return t("Postgres, MySQL, MongoDB, Redis and more, one click away.");
		},
	},
	{
		icon: GlobeIcon,
		get title() {
			return t("Custom domains");
		},
		get description() {
			return t("Attach your own domains and get automatic HTTPS.");
		},
	},
	{
		icon: GitMergeIcon,
		title: "CI/CD",
		get description() {
			return t("Auto-deploy on every push from GitHub, GitLab or Bitbucket.");
		},
	},
	{
		icon: UsersIcon,
		get title() {
			return t("Team collaboration");
		},
		get description() {
			return t("Invite teammates with fine-grained permissions.");
		},
	},
];

export const CompleteStep = ({ projectId, environmentId, onFinish }: Props) => {
	const navigate = useNavigate();
	const [showConfetti, setShowConfetti] = useState(false);
	const [isFinishing, setIsFinishing] = useState(false);

	useEffect(() => {
		setShowConfetti(true);
	}, []);

	const handleFinish = async () => {
		setIsFinishing(true);
		await onFinish();
		navigate(
			projectId && environmentId
				? {
						to: "/dashboard/project/$projectId/environment/$environmentId",
						params: { projectId, environmentId },
					}
				: { to: "/dashboard/projects" },
		);
	};

	return (
		<div className="flex flex-col gap-10">
			<div className="fixed inset-x-0 top-0 flex justify-center pointer-events-none">
				{showConfetti && (
					<ConfettiExplosion
						duration={3000}
						force={0.35}
						particleCount={200}
						width={1200}
						zIndex={60}
					/>
				)}
			</div>

			<div className="flex flex-col gap-4">
				<span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
					{t("Done")}
				</span>
				<h1
					className={
						"font-fraunces text-4xl sm:text-5xl leading-[1.05] tracking-tight"
					}
				>
					{t("You're all set.")}
				</h1>
				<p className="text-muted-foreground text-lg max-w-md leading-relaxed">
					{t(
						"This is just the beginning — here's some of what else you can do.",
					)}
				</p>
			</div>

			<dl className="flex flex-col divide-y">
				{features.map((feature, index) => (
					<div key={feature.title} className="flex gap-6 py-5 first:pt-0">
						<dt className="font-mono text-xs text-muted-foreground pt-1 shrink-0 w-6">
							{String(index + 1).padStart(2, "0")}
						</dt>
						<dd className="flex flex-col gap-1">
							<span className="font-medium flex items-center gap-2">
								<feature.icon className="size-4 text-muted-foreground" />
								{feature.title}
							</span>
							<span className="text-sm text-muted-foreground">
								{feature.description}
							</span>
						</dd>
					</div>
				))}
			</dl>

			<div className="flex items-center gap-4">
				<Button
					size="lg"
					className="w-fit px-8"
					isLoading={isFinishing}
					onClick={handleFinish}
				>
					{t("Go to my project")}
				</Button>
				<Button variant="ghost" asChild>
					<a
						href="https://github.com/josesfeir/qeterpanel/blob/main/docs/ayuda.md"
						target="_blank"
						className="flex items-center gap-1.5"
						rel="noopener"
					>
						<BookIcon size={14} />
						{t("Read the docs")}
					</a>
				</Button>
			</div>
		</div>
	);
};
