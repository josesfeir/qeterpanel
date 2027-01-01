import { cn } from "~/lib/utils";

/** A strip of 6 frames in one row. `frame` holds one frame still (0 to 5); `once` plays it a single time and stays on the last. */
export const Sprite = ({
	name,
	size,
	seconds = 0.8,
	once = false,
	frame,
}: {
	name: "fly" | "talk" | "party" | "orb" | "rose" | "shell" | "spark";
	size: number;
	seconds?: number;
	once?: boolean;
	frame?: number;
}) => (
	<span
		aria-hidden
		className={cn(
			"block shrink-0 bg-no-repeat",
			frame === undefined && (once ? "sprite-once" : "sprite-loop"),
		)}
		style={
			{
				width: size,
				height: size,
				backgroundImage: `url(/images/ori/${name}.png)`,
				backgroundSize: `${size * 6}px ${size}px`,
				...(frame === undefined
					? { "--sprite-size": `${size}px`, "--sprite-time": `${seconds}s` }
					: { backgroundPositionX: -size * frame }),
			} as React.CSSProperties
		}
	/>
);

/** Orí, the panel's guide: a flame with six wings. */
export const Ori = ({
	size,
	mood,
}: {
	size: number;
	mood: "fly" | "talk" | "party";
}) => (
	<span aria-hidden className="ori-bob block shrink-0">
		<Sprite name={mood} size={size} seconds={mood === "party" ? 0.9 : 0.66} />
	</span>
);
