import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { isOnboardingActive } from "~/components/dashboard/onboarding/onboarding-lock";
import { Button } from "~/components/ui/button";
import { useT } from "~/lib/i18n";
import { cn } from "~/lib/utils";
import { api } from "~/utils/api";
import { Ori } from "./ori";
import { useTree } from "./tree-data";

interface TourStep {
	/** data-tour of the element to light up; without it the text goes in the centre. */
	target?: string;
	text: string;
}

/** One step per menu entry; people only see the ones in their own menu. */
const SECTIONS: TourStep[] = [
	{
		target: "/dashboard/projects",
		text: "Projects: each one holds its environments, and inside them your apps, databases and Compose stacks. This is where you create and deploy.",
	},
	{
		target: "/dashboard/overview",
		text: "Overview: all your services, domains, backups and deployments in one list, whatever project they belong to.",
	},
	{
		target: "/dashboard/monitoring",
		text: "Monitoring: how much processor, memory and disk your server is using.",
	},
	{
		target: "/dashboard/schedules",
		text: "Schedules: tasks that run on their own at the time you choose.",
	},
	{
		target: "/dashboard/settings/git-providers",
		text: "Git: connect GitHub, GitLab, Bitbucket or Gitea to deploy straight from your code.",
	},
	{
		target: "/dashboard/settings/destinations",
		text: "S3 Destinations: where your backups are stored. Set one up before you need it.",
	},
	{
		target: "/dashboard/settings/notifications",
		text: "Notifications: get a message when a deployment or a backup fails.",
	},
];

const TOUR_EVENT = "qeter:tour";
export const startTour = () => window.dispatchEvent(new Event(TOUR_EVENT));

/** On phones the menu is closed, so its entries fall back to the button that opens it. */
const findTarget = (name?: string) => {
	if (!name) return null;
	const candidates = [
		...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`),
		...(name.startsWith("/")
			? document.querySelectorAll<HTMLElement>('[data-sidebar="trigger"]')
			: []),
	];
	return (
		candidates.find((el) => {
			const rect = el.getBoundingClientRect();
			return rect.width > 0 && rect.height > 0;
		}) ?? null
	);
};

const prefersReducedMotion = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const OriTour = ({
	steps,
	onClose,
}: {
	steps: TourStep[];
	onClose: () => void;
}) => {
	const t = useT();
	const [index, setIndex] = useState(0);
	const [rect, setRect] = useState<DOMRect | null>(null);
	const [typed, setTyped] = useState(0);
	const nextRef = useRef<HTMLButtonElement>(null);
	const { target, text } = steps[index]!;
	const last = index === steps.length - 1;
	const done = typed >= text.length;

	useEffect(() => {
		let el: HTMLElement | null = null;
		let tries = 0;
		let timer = 0;
		const measure = () => {
			if (el) setRect(el.getBoundingClientRect());
		};
		const locate = () => {
			el = findTarget(target);
			if (el) {
				el.scrollIntoView({ block: "center" });
				measure();
			} else if (target && tries++ < 30) {
				// The page may still be loading.
				timer = window.setTimeout(locate, 100);
			}
		};
		setRect(null);
		locate();
		window.addEventListener("resize", measure);
		window.addEventListener("scroll", measure, true);
		return () => {
			clearTimeout(timer);
			window.removeEventListener("resize", measure);
			window.removeEventListener("scroll", measure, true);
		};
	}, [target]);

	useEffect(() => {
		nextRef.current?.focus({ preventScroll: true });
		if (prefersReducedMotion()) {
			setTyped(text.length);
			return;
		}
		setTyped(0);
		const timer = window.setInterval(
			() => setTyped((n) => Math.min(n + 2, text.length)),
			24,
		);
		return () => clearInterval(timer);
	}, [text]);

	const next = () => {
		if (!done) setTyped(text.length);
		else if (last) onClose();
		else setIndex(index + 1);
	};
	const back = () => setIndex(Math.max(0, index - 1));

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") onClose();
			else if (e.key === "ArrowRight") next();
			else if (e.key === "ArrowLeft") back();
			else return;
			e.preventDefault();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	});

	const moreRoomAbove = rect && rect.top > window.innerHeight - rect.bottom;
	const pad = 6;

	return (
		<div className="fixed inset-0 z-[60]">
			<div className={cn("absolute inset-0", !rect && "bg-[#08140e]/80")} />
			{rect && (
				<div
					aria-hidden
					className="pointer-events-none fixed rounded-md shadow-[0_0_0_9999px_rgba(8,20,14,0.78)] ring-2 ring-[#b5a078] motion-safe:transition-all motion-safe:duration-300"
					style={{
						left: rect.left - pad,
						top: rect.top - pad,
						width: rect.width + pad * 2,
						height: rect.height + pad * 2,
					}}
				/>
			)}
			<section
				role="dialog"
				aria-modal="true"
				aria-labelledby="ori-name"
				aria-describedby="ori-text"
				className={cn(
					"fixed left-1/2 w-[min(440px,calc(100%-24px))] -translate-x-1/2 space-y-3 rounded-md border bg-popover p-4 text-popover-foreground",
					!rect
						? "top-1/2 -translate-y-1/2"
						: moreRoomAbove
							? "top-[calc(12px+env(safe-area-inset-top))]"
							: "bottom-[calc(12px+env(safe-area-inset-bottom))]",
				)}
			>
				<div className="flex items-center gap-3">
					<Ori size={64} mood={done ? "fly" : "talk"} />
					<span id="ori-name" className="text-lg font-semibold text-heading">
						Orí
					</span>
					<span className="text-xs text-muted-foreground">
						{index + 1} / {steps.length}
					</span>
					{!last && (
						<Button variant="link" className="ml-auto" onClick={onClose}>
							{t("Skip the tour")}
						</Button>
					)}
				</div>
				<p
					aria-hidden
					className="min-h-[4.5em] text-[15px] leading-relaxed text-pretty"
				>
					{text.slice(0, typed)}
				</p>
				<p id="ori-text" className="sr-only" aria-live="polite">
					{text}
				</p>
				<div className="flex justify-end gap-2">
					<Button variant="secondary" onClick={back} disabled={index === 0}>
						{t("Back")}
					</Button>
					<Button ref={nextRef} onClick={next} className="min-w-28">
						{last ? t("Let's go!") : t("Next")}
					</Button>
				</div>
			</section>
		</div>
	);
};

/** Lives in the layout: runs the tour on a person's first visit and whenever startTour() asks for it. */
export const OriHost = ({ menuUrls }: { menuUrls: string[] }) => {
	const t = useT();
	const navigate = useNavigate();
	const { data: auth } = api.user.get.useQuery();
	const { data: onboarding } = api.project.onboardingStatus.useQuery();
	const { data: tree } = useTree();
	const [running, setRunning] = useState(false);
	// shortcut: remembered per browser, move it to the user table if seeing it again on a new device bothers people.
	const seenKey = auth && `qeter:tour:${auth.userId}`;
	const ready =
		!!onboarding &&
		!onboarding.shouldShowOnboarding &&
		!onboarding.requiresPlan;

	useEffect(() => {
		const start = () => {
			navigate({ to: "/dashboard/home" });
			setRunning(true);
		};
		window.addEventListener(TOUR_EVENT, start);
		return () => window.removeEventListener(TOUR_EVENT, start);
	}, [navigate]);

	useEffect(() => {
		if (!seenKey || !ready) return;
		const timer = window.setTimeout(() => {
			try {
				if (isOnboardingActive() || window.localStorage.getItem(seenKey))
					return;
			} catch {
				return;
			}
			startTour();
		}, 700);
		return () => clearTimeout(timer);
	}, [seenKey, ready]);

	if (!running) return null;
	const name = auth?.user?.firstName?.trim();
	const steps: TourStep[] = [
		{
			text: name
				? t(
						"Hi, {name}! I'm Orí, and we're going to light up your Tree, one spark at a time. I'll show you around the panel in a minute.",
						{ name },
					)
				: t(
						"Hi! I'm Orí, and we're going to light up your Tree, one spark at a time. I'll show you around the panel in a minute.",
					),
		},
		...(tree && !tree.hidden
			? [
					{
						target: "tree",
						text: t(
							"This is your Tree. Every step you complete rescues a spark and lights a sphere: it tells you what to do next.",
						),
					},
				]
			: []),
		...SECTIONS.filter((s) => menuUrls.includes(s.target!)).map((s) => ({
			target: s.target,
			text: t(s.text),
		})),
		{
			text: t(
				"That's all. You can see me again any time: open your account menu and choose “Tour with Orí”.",
			),
		},
	];
	return (
		<OriTour
			steps={steps}
			onClose={() => {
				try {
					if (seenKey) window.localStorage.setItem(seenKey, "1");
				} catch {}
				setRunning(false);
			}}
		/>
	);
};
