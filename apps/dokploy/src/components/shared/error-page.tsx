import { Link } from "@tanstack/react-router";
import { Logo } from "~/components/shared/logo";
import { buttonVariants } from "~/components/ui/button";
import { useT } from "~/lib/i18n";
import { useWhitelabelingPublic } from "~/utils/hooks/use-whitelabeling";

interface Props {
	statusCode?: number;
}

export function ErrorPage({ statusCode }: Props) {
	// Rendered outside the route that follows language changes, so it subscribes itself.
	const t = useT();
	const displayStatusCode = statusCode || 500;
	const { config: whitelabeling } = useWhitelabelingPublic();
	const appName = whitelabeling?.appName || "QeterPanel";
	const logoUrl = whitelabeling?.logoUrl || undefined;
	const logoLightUrl = whitelabeling?.logoLightUrl || undefined;
	const errorTitle = whitelabeling?.errorPageTitle;
	const errorDescription = whitelabeling?.errorPageDescription;

	return (
		<div className="h-screen">
			<div className="max-w-200 flex flex-col mx-auto size-full">
				<header className="mb-auto flex justify-center z-50 w-full py-4">
					<nav className="px-4 sm:px-6 lg:px-8" aria-label={t("Global")}>
						<Link to="/" className="flex flex-row items-center gap-2">
							<Logo logoUrl={logoUrl} logoLightUrl={logoLightUrl} />
							<span className="font-medium text-sm">{appName}</span>
						</Link>
					</nav>
				</header>
				<main id="content">
					<div className="text-center py-10 px-4 sm:px-6 lg:px-8">
						<h1 className="block text-7xl font-bold text-primary sm:text-9xl">
							{displayStatusCode}
						</h1>
						<p className="mt-3 text-muted-foreground">
							{errorTitle
								? errorTitle
								: statusCode === 404
									? t("Sorry, we couldn't find your page.")
									: t("Oops, something went wrong.")}
						</p>
						{errorDescription && (
							<p className="mt-2 text-muted-foreground text-sm">
								{errorDescription}
							</p>
						)}
						<div className="mt-5 flex flex-col justify-center items-center gap-2 sm:flex-row sm:gap-3">
							<Link
								to="/dashboard/home"
								className={buttonVariants({
									variant: "secondary",
									className: "flex flex-row gap-2",
								})}
							>
								<svg
									className="shrink-0 size-4"
									xmlns="http://www.w3.org/2000/svg"
									width="24"
									height="24"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									strokeLinecap="round"
									strokeLinejoin="round"
								>
									<path d="m15 18-6-6 6-6" />
								</svg>
								{t("Go to homepage")}
							</Link>
						</div>
					</div>
				</main>

				<footer className="mt-auto text-center py-5">
					<div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
						<p className="text-sm text-muted-foreground">
							{whitelabeling?.footerText ? (
								whitelabeling.footerText
							) : (
								<a
									href="https://github.com/josesfeir/qeterpanel/issues"
									target="_blank"
									rel="noreferrer"
									className="underline hover:text-primary transition-colors"
								>
									{t("Submit Log in issue on Github")}
								</a>
							)}
						</p>
					</div>
				</footer>
			</div>
		</div>
	);
}
