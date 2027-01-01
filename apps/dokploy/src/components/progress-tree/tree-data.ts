import type { LinkProps } from "@tanstack/react-router";
import { api, type RouterOutputs } from "~/utils/api";

export type TreeState = RouterOutputs["organization"]["progressTree"]["steps"];

interface Sphere {
	id: TreeState[number]["id"];
	x: number;
	y: number;
	name: string;
	meaning: string;
	task: string;
	to: LinkProps["to"];
}

/** Bottom to top, like TREE_STEPS on the server. Coordinates in a 300 × 470 drawing. */
export const SPHERES: Sphere[] = [
	{
		id: "maljut",
		x: 150,
		y: 432,
		name: "Shaar",
		meaning: "The Gate",
		task: "Create your first project",
		to: "/dashboard/projects",
	},
	{
		id: "yesod",
		x: 150,
		y: 350,
		name: "Shoresh",
		meaning: "The Root",
		task: "Add your first service to a project",
		to: "/dashboard/projects",
	},
	{
		id: "hod",
		x: 52,
		y: 290,
		name: "Qol",
		meaning: "The Voice",
		task: "Get your first service deployed without errors",
		to: "/dashboard/projects",
	},
	{
		id: "netzaj",
		x: 248,
		y: 290,
		name: "Tiqvah",
		meaning: "The Thread",
		task: "Connect your code: add a Git provider",
		to: "/dashboard/settings/git-providers",
	},
	{
		id: "tiferet",
		x: 150,
		y: 232,
		name: "Seder",
		meaning: "The Order",
		task: "Bring 5 services together in the panel",
		to: "/dashboard/projects",
	},
	{
		id: "guevura",
		x: 52,
		y: 172,
		name: "Gvul",
		meaning: "The Boundary",
		task: "Protect your account with two-factor authentication or a passkey",
		to: "/dashboard/settings/profile",
	},
	{
		id: "jesed",
		x: 248,
		y: 172,
		name: "Chen",
		meaning: "The Grace",
		task: "Turn on notifications to hear about failures first",
		to: "/dashboard/settings/notifications",
	},
	{
		id: "bina",
		x: 52,
		y: 90,
		name: "Sechel",
		meaning: "Good Sense",
		task: "Complete your first backup",
		to: "/dashboard/settings/destinations",
	},
	{
		id: "jojma",
		x: 248,
		y: 90,
		name: "Ziq",
		meaning: "The Spark",
		task: "Schedule your first automatic task",
		to: "/dashboard/schedules",
	},
	{
		id: "keter",
		x: 150,
		y: 38,
		name: "Qeter",
		meaning: "The Crown",
		task: "Publish a service on your own domain with HTTPS",
		to: "/dashboard/projects",
	},
];

/** The 22 paths of the Tree. */
export const PATHS: [Sphere["id"], Sphere["id"]][] = [
	["keter", "jojma"],
	["keter", "bina"],
	["keter", "tiferet"],
	["jojma", "bina"],
	["jojma", "tiferet"],
	["jojma", "jesed"],
	["bina", "tiferet"],
	["bina", "guevura"],
	["jesed", "guevura"],
	["jesed", "tiferet"],
	["jesed", "netzaj"],
	["guevura", "tiferet"],
	["guevura", "hod"],
	["tiferet", "netzaj"],
	["tiferet", "yesod"],
	["tiferet", "hod"],
	["netzaj", "hod"],
	["netzaj", "yesod"],
	["netzaj", "maljut"],
	["hod", "yesod"],
	["hod", "maljut"],
	["yesod", "maljut"],
];

/** Only owners and admins have a Tree. */
export const useTree = () => {
	const { data: auth } = api.user.get.useQuery();
	return api.organization.progressTree.useQuery(undefined, {
		enabled: auth?.role === "owner" || auth?.role === "admin",
		staleTime: 10_000,
		refetchInterval: (query) => (query.state.data?.hidden ? false : 60_000),
	});
};

const OPEN_EVENT = "qeter:tree";
export const openTree = () => window.dispatchEvent(new Event(OPEN_EVENT));
export const onOpenTree = (listener: () => void) => {
	window.addEventListener(OPEN_EVENT, listener);
	return () => window.removeEventListener(OPEN_EVENT, listener);
};
