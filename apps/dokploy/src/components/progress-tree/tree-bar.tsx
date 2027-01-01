import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Button } from "~/components/ui/button";
import { useT } from "~/lib/i18n";
import { Ori, Sprite } from "./ori";
import { openTree, SPHERES, useTree } from "./tree-data";

/** On the home page: how much of the Tree is lit and what comes next. */
export const TreeBar = () => {
	const t = useT();
	const { data } = useTree();
	if (!data || data.hidden) return null;
	const { steps } = data;
	const done = steps.filter((s) => s.done).length;
	const next = SPHERES.find((s) => !steps.find((x) => x.id === s.id)?.done);
	const pct = (done / steps.length) * 100;

	if (!next) {
		return (
			<section
				data-tour="tree"
				className="flex items-center gap-3 rounded-md border p-4"
			>
				<Sprite name="rose" size={52} frame={5} />
				<div className="min-w-0 flex-1">
					<h2 className="font-semibold text-heading">
						{t("Your Tree is complete")}
					</h2>
					<p className="text-sm text-muted-foreground text-pretty">
						{t(
							"You lit all 10 spheres. Your panel is set up, protected and live.",
						)}
					</p>
				</div>
				<Button variant="secondary" onClick={openTree}>
					{t("View the Tree")}
				</Button>
			</section>
		);
	}

	return (
		<section data-tour="tree" className="space-y-3 rounded-md border p-4">
			<div className="flex items-center gap-3">
				<Ori size={56} mood="fly" />
				<div className="min-w-0 flex-1">
					<h2 className="font-semibold text-heading">{t("Your Tree")}</h2>
					<p className="text-sm text-muted-foreground">
						{t("{done} of {total} sparks", { done, total: steps.length })}
					</p>
				</div>
				<Button variant="secondary" onClick={openTree}>
					{t("View the Tree")}
				</Button>
			</div>

			<div
				role="progressbar"
				aria-label={t("Your Tree")}
				aria-valuenow={done}
				aria-valuemin={0}
				aria-valuemax={steps.length}
				className="flex h-9"
			>
				<img
					src="/images/ori/bar-left.png"
					alt=""
					className="h-9 w-[25px] shrink-0"
				/>
				<div
					className="relative min-w-0 flex-1 bg-repeat-x"
					style={{
						backgroundImage: "url(/images/ori/bar-mid.png)",
						backgroundSize: "8px 36px",
					}}
				>
					<div
						className="tree-fill absolute top-[22%] bottom-[22%] left-0"
						style={{ width: `${pct}%` }}
					/>
					{steps.slice(1).map((s, i) => (
						<span
							key={s.id}
							aria-hidden
							className="absolute top-[22%] bottom-[22%] w-0.5 -translate-x-1/2 bg-[#39483e]"
							style={{ left: `${((i + 1) / steps.length) * 100}%` }}
						/>
					))}
					<span
						className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
						style={{ left: `${pct}%` }}
					>
						<Sprite name="spark" size={38} seconds={1.2} />
					</span>
				</div>
				<img
					src="/images/ori/bar-right.png"
					alt=""
					className="h-9 w-[25px] shrink-0"
				/>
			</div>

			<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
				<p className="min-w-0 flex-1 text-sm text-pretty">
					<span className="text-muted-foreground">{t("Up next:")}</span>{" "}
					{t(next.task)}
				</p>
				<Button asChild>
					<Link to={next.to}>
						{t("Take me there")}
						<ChevronRight className="size-4" />
					</Link>
				</Button>
			</div>
		</section>
	);
};
