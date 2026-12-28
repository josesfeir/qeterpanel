import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "../../../..");

describe("panel updates", () => {
	it.each([
		"packages/server/src/services/settings.ts",
		"apps/dokploy/server/api/routers/settings.ts",
	])("%s never installs the upstream dokploy image", (file) => {
		const code = readFileSync(join(root, file), "utf8");
		expect(code).not.toMatch(/`dokploy\/dokploy:|repositories\/dokploy/);
	});
});
