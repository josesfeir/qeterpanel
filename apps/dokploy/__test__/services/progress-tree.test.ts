import {
	hasPublishedDomain,
	TREE_STEPS,
} from "@dokploy/server/services/progress-tree";
import { expect, test } from "vitest";
import { PATHS, SPHERES } from "../../src/components/progress-tree/tree-data";

const services = [
	{ id: "up", status: "done" },
	{ id: "down", status: "error" },
];
const domain = {
	host: "shop.example.com",
	https: true,
	enabled: true,
	domainType: "application" as const,
	serviceOwnerId: "up",
};

test("only a running service on its own HTTPS domain earns the crown", () => {
	expect(hasPublishedDomain([domain], services)).toBe(true);
	for (const change of [
		{ https: false },
		{ enabled: false },
		{ domainType: "preview" as const },
		{ serviceOwnerId: "down" },
		{ host: "app-1-2-3-4.sslip.io" },
		{ host: "app.traefik.me" },
	]) {
		expect(hasPublishedDomain([{ ...domain, ...change }], services)).toBe(
			false,
		);
	}
});

test("the drawing has one sphere per server step and 22 distinct paths", () => {
	expect(SPHERES.map((s) => s.id)).toEqual([...TREE_STEPS]);
	expect(new Set(PATHS.map((p) => [...p].sort().join())).size).toBe(22);
});
