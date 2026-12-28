import { CheckIcon } from "lucide-react";
import type { ReactNode } from "react";
import { GithubIcon } from "~/components/icons/data-tools-icons";
import { Contours } from "~/components/shared/contours";
import { Logo } from "~/components/shared/logo";
import { t } from "~/lib/i18n";

export interface ShellStep {
	id: string;
	title: string;
	onSelect?: () => void;
}

interface Props {
	steps: ShellStep[];
	currentIndex: number;
	onSkip?: () => void;
	skipLabel?: string;
	children: ReactNode;
}

export const OnboardingShell = ({
	steps,
	currentIndex,
	onSkip,
	skipLabel = t("Skip all"),
	children,
}: Props) => (
	<div className="fixed inset-0 z-50 flex flex-col md:flex-row bg-background text-foreground">
		<aside className="relative shrink-0 md:w-[300px] lg:w-[340px] overflow-hidden q-legend bg-sidebar text-sidebar-foreground/70">
			<Contours className="text-sidebar-foreground opacity-[0.12]" />

			<div className="relative flex md:h-full flex-col p-6 lg:p-8">
				<div className="flex items-center justify-between md:block">
					<div className="flex items-center gap-2.5 text-sidebar-foreground">
						<Logo className="size-7 text-sidebar-foreground" />
						<span className="text-lg font-semibold tracking-tight">
							QeterPanel
						</span>
					</div>
					{onSkip && (
						<button
							type="button"
							onClick={onSkip}
							className="q-label text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors md:hidden"
						>
							{skipLabel}
						</button>
					)}
				</div>

				<ol className="hidden md:flex flex-col gap-0.5 mt-12">
					{steps.map((step, index) => {
						const isDone = index < currentIndex;
						const isCurrent = index === currentIndex;
						return (
							<li
								key={step.id}
								className="flex gap-3.5"
								aria-current={isCurrent ? "step" : undefined}
							>
								<div className="flex flex-col items-center">
									<span
										className={`flex items-center justify-center font-mono text-[11px] tabular-nums size-5 rounded-full ${
											isCurrent
												? "bg-sidebar-foreground text-sidebar font-semibold"
												: isDone
													? "text-sidebar-foreground"
													: "text-sidebar-foreground/70"
										}`}
									>
										{isDone ? (
											<CheckIcon className="size-3" />
										) : (
											String(index + 1).padStart(2, "0")
										)}
									</span>
									{index < steps.length - 1 && (
										<span
											className={`w-px flex-1 min-h-7 my-1.5 ${
												isDone
													? "bg-sidebar-foreground/60"
													: "bg-sidebar-foreground/20"
											}`}
										/>
									)}
								</div>
								{isDone && step.onSelect ? (
									<button
										type="button"
										onClick={step.onSelect}
										className="text-sm font-medium transition-colors pb-6 last:pb-0 text-sidebar-foreground hover:text-sidebar-foreground text-left"
									>
										{step.title}
									</button>
								) : (
									<p
										className={`text-sm font-medium transition-colors pb-6 last:pb-0 ${
											isCurrent
												? "text-white"
												: isDone
													? "text-sidebar-foreground"
													: "text-sidebar-foreground/70"
										}`}
									>
										{step.title}
									</p>
								)}
							</li>
						);
					})}
				</ol>

				<div className="hidden md:flex flex-col gap-4 mt-auto pt-8 border-t border-sidebar-border">
					{onSkip && (
						<button
							type="button"
							onClick={onSkip}
							className="w-fit q-label text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors"
						>
							{skipLabel} →
						</button>
					)}
					<div className="flex items-center gap-3 text-sidebar-foreground/60">
						<a
							href="https://github.com/josesfeir/qeterpanel"
							target="_blank"
							className="hover:text-sidebar-foreground transition-colors"
							rel="noopener"
						>
							<GithubIcon />
						</a>
					</div>
				</div>
			</div>
		</aside>

		<div className="flex-1 overflow-y-auto">
			<div className="mx-auto w-full max-w-4xl px-6 py-14 lg:py-20">
				{children}
			</div>
		</div>
	</div>
);
