import { Link } from "@tanstack/react-router";
import type React from "react";
import { useT } from "~/lib/i18n";
import { useWhitelabelingPublic } from "~/utils/hooks/use-whitelabeling";
import { GithubIcon } from "../icons/data-tools-icons";
import { Contours } from "../shared/contours";
import { Logo } from "../shared/logo";
import { Button } from "../ui/button";

interface Props {
	children: React.ReactNode;
	/** Overrides the default quote in the left panel (desktop only). */
	leftPanel?: React.ReactNode;
}
export const OnboardingLayout = ({ children, leftPanel }: Props) => {
	const t = useT();
	const { config: whitelabeling } = useWhitelabelingPublic();
	const appName = whitelabeling?.appName || "QeterPanel";
	const appDescription =
		whitelabeling?.appDescription ||
		t("Your projects, on your servers, with no limits.");
	const logoUrl =
		whitelabeling?.loginLogoUrl || whitelabeling?.logoUrl || undefined;
	const logoLightUrl =
		whitelabeling?.loginLogoLightUrl ||
		whitelabeling?.logoLightUrl ||
		undefined;

	return (
		<div className="container relative min-h-svh flex-col items-center justify-center flex lg:max-w-none lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:px-0 w-full">
			<div className="q-legend relative hidden h-full flex-col overflow-hidden bg-sidebar p-10 text-sidebar-foreground lg:flex">
				<Contours className="text-sidebar-foreground opacity-[0.16]" />
				<Link
					to="/"
					className="relative z-20 flex items-center gap-3 text-lg font-semibold tracking-[-0.01em]"
				>
					<Logo
						className="size-10 text-sidebar-foreground"
						logoUrl={logoUrl}
						logoLightUrl={logoLightUrl}
					/>
					{appName}
				</Link>
				<div className="relative z-20 mt-auto">
					{leftPanel ?? (
						<div className="max-w-sm border border-sidebar-foreground/30 bg-sidebar p-5">
							<p className="text-xl font-medium leading-snug [text-wrap:balance]">
								{appDescription}
							</p>
							<div className="mt-5 flex items-end justify-between gap-6 border-t border-sidebar-foreground/20 pt-3">
								<span className="q-label text-sidebar-foreground/70">
									{appName}
								</span>
								<span aria-hidden="true" className="flex items-end gap-0">
									<span className="h-1.5 w-6 border border-sidebar-foreground/70 bg-sidebar-foreground/70" />
									<span className="h-1.5 w-6 border border-sidebar-foreground/70" />
									<span className="h-1.5 w-6 border border-sidebar-foreground/70 bg-sidebar-foreground/70" />
								</span>
							</div>
						</div>
					)}
				</div>
			</div>
			<div className="flex min-h-svh w-full flex-col">
				<div className="flex w-full flex-1 flex-col justify-center space-y-6 max-w-lg mx-auto py-8">
					{children}
				</div>
				<div className="mx-auto flex w-full max-w-lg items-center justify-center gap-1 pb-6 text-muted-foreground sm:justify-end">
					<Button variant="ghost" size="icon" asChild>
						<a
							href="https://github.com/josesfeir/qeterpanel"
							aria-label={t("Source code on GitHub")}
						>
							<GithubIcon />
						</a>
					</Button>
				</div>
			</div>
		</div>
	);
};
