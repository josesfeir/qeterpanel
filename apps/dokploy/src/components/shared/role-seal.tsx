import { t } from "~/lib/i18n";

const SEALS = {
	owner: { nickname: "Baal HaBáyit", meaning: "The master of the house" },
	admin: { nickname: "Menahél", meaning: "The one who manages" },
	member: { nickname: "Umán", meaning: "The craftsman" },
};

/** Custom roles wear the member's seal. */
const sealOf = (role: string) =>
	role === "owner" || role === "admin" ? role : "member";

export const roleNickname = (role: string) => SEALS[sealOf(role)].nickname;

export const RoleSeal = ({ role, size }: { role: string; size: number }) => {
	const seal = sealOf(role);
	const { nickname, meaning } = SEALS[seal];
	return (
		<img
			src={`/images/roles/${seal}.webp`}
			alt=""
			title={`${nickname} · ${t(meaning)}`}
			width={size}
			height={size}
			draggable={false}
			className="shrink-0 select-none object-contain"
		/>
	);
};
