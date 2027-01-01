import { Link, useRouterState } from "@tanstack/react-router";
import { Check, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { isOnboardingActive } from "~/components/dashboard/onboarding/onboarding-lock";
import { SurveyMark } from "~/components/shared/survey-mark";
import { Button } from "~/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "~/components/ui/dialog";
import { Label } from "~/components/ui/label";
import { Switch } from "~/components/ui/switch";
import { useT } from "~/lib/i18n";
import { cn } from "~/lib/utils";
import { api } from "~/utils/api";
import { Ori, Sprite } from "./ori";
import {
	onOpenTree,
	PATHS,
	SPHERES,
	type TreeState,
	useTree,
} from "./tree-data";

/** Lives in the layout: shows the Tree when asked and celebrates every sphere that lights up. */
export const TreeHost = () => {
	const { data: auth } = api.user.get.useQuery();
	const { data, dataUpdatedAt } = useTree();
	const utils = api.useUtils();
	const [open, setOpen] = useState(false);
	const pathname = useRouterState({ select: (s) => s.location.pathname });

	useEffect(() => onOpenTree(() => setOpen(true)), []);

	useEffect(() => {
		setOpen(false);
		utils.organization.progressTree.refetch(undefined, { stale: true });
	}, [pathname, utils]);

	if (!data || !auth) return null;
	return (
		<>
			<TreeDialog
				hidden={data.hidden}
				steps={data.steps}
				open={open}
				onOpenChange={setOpen}
			/>
			{!open && !data.hidden && (
				<Celebration
					storageKey={`qeter:tree:${auth.organizationId}:${auth.userId}`}
					steps={data.steps}
					updatedAt={dataUpdatedAt}
					onOpen={() => setOpen(true)}
				/>
			)}
		</>
	);
};

/** Spheres this person already saw light up in this browser; null = first time, so old ones are not celebrated. */
const readSeen = (key: string): string[] | null => {
	try {
		const raw = window.localStorage.getItem(key);
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
};

const Celebration = ({
	storageKey,
	steps,
	updatedAt,
	onOpen,
}: {
	storageKey: string;
	steps: TreeState;
	updatedAt: number;
	onOpen: () => void;
}) => {
	const t = useT();
	const [fresh, setFresh] = useState<string[]>([]);
	const [hatched, setHatched] = useState(false);
	const lit = steps.filter((s) => s.done).map((s) => s.id);
	const litKey = lit.join();

	useEffect(() => {
		const now = litKey ? litKey.split(",") : [];
		const seen = readSeen(storageKey);
		// The setup wizard covers the screen: what it lights up is celebrated once it closes.
		if (seen && isOnboardingActive()) return;
		try {
			window.localStorage.setItem(storageKey, JSON.stringify(now));
		} catch {
			return;
		}
		const added = seen ? now.filter((id) => !seen.includes(id)) : [];
		if (!added.length) return;
		setHatched(false);
		setFresh(added);
	}, [storageKey, litKey, updatedAt]);

	useEffect(() => {
		if (!fresh.length) return;
		const hatch = window.setTimeout(() => setHatched(true), 1300);
		const dismiss = window.setTimeout(() => setFresh([]), 10_000);
		return () => {
			clearTimeout(hatch);
			clearTimeout(dismiss);
		};
	}, [fresh]);

	if (!fresh.length) return null;
	const complete = lit.length === steps.length;
	const first = SPHERES.find((s) => s.id === fresh[0]);
	return (
		<div
			role="status"
			className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex w-[min(420px,calc(100%-24px))] -translate-x-1/2 items-center gap-3 rounded-md border bg-popover p-3 text-popover-foreground motion-safe:animate-in motion-safe:fade-in-0"
		>
			{complete ? (
				<Sprite name="rose" size={72} seconds={1.4} once />
			) : hatched ? (
				<Ori size={72} mood="party" />
			) : (
				<Sprite name="shell" size={72} seconds={1.2} once />
			)}
			<div className="min-w-0 flex-1">
				<p className="text-xs font-medium text-label">
					{complete
						? `Mazal tov · ${t("Congratulations!")}`
						: `Kol hakavod · ${t("Well done!")}`}
				</p>
				<p className="font-semibold text-pretty">
					{complete
						? t("Your Tree is complete!")
						: fresh.length === 1 && first
							? t("You lit {name}!", { name: t(first.name) })
							: t("You lit {count} spheres!", { count: fresh.length })}
				</p>
				<p className="text-xs text-muted-foreground">
					{t("{done} of {total} sparks", {
						done: lit.length,
						total: steps.length,
					})}
				</p>
				<Button
					variant="link"
					className="h-auto p-0 py-1"
					onClick={() => {
						setFresh([]);
						onOpen();
					}}
				>
					{t("View the Tree")}
				</Button>
			</div>
			<Button
				variant="ghost"
				size="icon"
				className="self-start"
				aria-label={t("Close")}
				onClick={() => setFresh([])}
			>
				<X className="size-4" />
			</Button>
		</div>
	);
};

const TreeDialog = ({
	hidden,
	steps,
	open,
	onOpenChange,
}: {
	hidden: boolean;
	steps: TreeState;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) => {
	const t = useT();
	const utils = api.useUtils();
	const { mutate: setHidden, isPending } =
		api.organization.setProgressTreeHidden.useMutation({
			onSettled: () => utils.organization.progressTree.invalidate(),
		});
	const [picked, setPicked] = useState<string | null>(null);
	const isDone = (id: string) => !!steps.find((s) => s.id === id)?.done;
	const at = (id: string) => SPHERES.find((s) => s.id === id)!;
	const selected = at(
		picked ?? SPHERES.find((s) => !isDone(s.id))?.id ?? "keter",
	);

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-3xl">
				<DialogHeader>
					<DialogTitle>{t("Your Tree")}</DialogTitle>
					<DialogDescription>
						{steps.every((s) => s.done)
							? t(
									"You lit all 10 spheres. Your panel is set up, protected and live.",
								)
							: t(
									"Each achievement rescues a spark and lights a sphere. Start from the bottom.",
								)}
					</DialogDescription>
				</DialogHeader>
				<div className="grid items-start gap-4 md:grid-cols-[300px_1fr]">
					<div className="relative mx-auto h-[470px] w-[300px] md:row-span-2">
						<svg
							aria-hidden="true"
							viewBox="0 0 300 470"
							className="absolute inset-0 size-full"
						>
							{PATHS.map(([a, b]) => {
								const on = isDone(a) && isDone(b);
								return (
									<line
										key={a + b}
										x1={at(a).x}
										y1={at(a).y}
										x2={at(b).x}
										y2={at(b).y}
										strokeWidth={on ? 4 : 3}
										className={on ? "stroke-[#b5a078]" : "stroke-border"}
										strokeDasharray={on ? undefined : "3 6"}
									/>
								);
							})}
						</svg>
						{SPHERES.map((s) => (
							<button
								key={s.id}
								type="button"
								onClick={() => setPicked(s.id)}
								aria-pressed={selected.id === s.id}
								aria-label={`${t(s.name)}: ${t(s.task)}. ${isDone(s.id) ? t("Achieved") : t("Not achieved yet")}`}
								className={cn(
									"absolute -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-ring",
									selected.id === s.id &&
										"ring-2 ring-ring ring-offset-2 ring-offset-popover",
								)}
								style={{ left: s.x, top: s.y }}
							>
								<Sprite name="orb" size={60} frame={isDone(s.id) ? 5 : 0} />
							</button>
						))}
					</div>
					<div
						className="order-first space-y-3 rounded-md border bg-muted p-4 md:order-none"
						aria-live="polite"
					>
						<div>
							<p className="text-lg font-semibold text-heading">
								{t(selected.name)}
							</p>
							<p className="text-xs text-muted-foreground">
								{t(selected.meaning)}
							</p>
						</div>
						<p className="text-pretty">{t(selected.task)}</p>
						{isDone(selected.id) ? (
							<p className="flex items-center gap-1.5 text-label">
								<Check className="size-4" /> {t("Achieved")}
							</p>
						) : (
							<Button asChild>
								<Link to={selected.to} onClick={() => onOpenChange(false)}>
									{t("Take me there")}
									<ChevronRight className="size-4" />
								</Link>
							</Button>
						)}
					</div>
					<ol>
						{SPHERES.map((s) => (
							<li key={s.id}>
								<button
									type="button"
									onClick={() => setPicked(s.id)}
									className="flex w-full items-start gap-2 rounded-sm px-1 py-2 text-left text-xs hover:bg-muted md:py-1"
								>
									<SurveyMark status={isDone(s.id) ? "done" : "idle"} />
									<span className={cn(isDone(s.id) && "text-muted-foreground")}>
										<span className="font-medium">{t(s.name)}</span> ·{" "}
										{t(s.task)}
									</span>
								</button>
							</li>
						))}
					</ol>
				</div>
				<div className="flex items-center justify-between gap-4 border-t pt-4">
					<Label htmlFor="show-tree">
						{t("Show the Tree and its celebrations in this organization")}
					</Label>
					<Switch
						id="show-tree"
						checked={!hidden}
						disabled={isPending}
						onCheckedChange={(checked) => setHidden({ hidden: !checked })}
					/>
				</div>
			</DialogContent>
		</Dialog>
	);
};
