import { afterEach, expect, it, vi } from "vitest";
import de from "../../src/locales/de.json";
import es from "../../src/locales/es.json";
import fr from "../../src/locales/fr.json";
import pt from "../../src/locales/pt.json";

const placeholders = (text: string) =>
	[...new Set(text.match(/\{\w+\}/g) ?? [])].sort();

it.each(Object.entries({ es, pt, fr, de }))(
	"%s keeps the placeholders of every English text",
	(_language, dictionary) => {
		const broken = Object.entries(dictionary).filter(
			([english, translated]) =>
				!translated.trim() ||
				String(placeholders(english)) !== String(placeholders(translated)),
		);
		expect(broken).toEqual([]);
	},
);

afterEach(() => {
	vi.unstubAllGlobals();
	vi.resetModules();
});

it("translates, fills variables and falls back to English", async () => {
	vi.stubGlobal("window", { localStorage: { setItem: vi.fn() } });
	vi.stubGlobal("document", { documentElement: { lang: "en" } });
	const { getLanguage, setLanguage, t } = await import("../../src/lib/i18n");

	expect(t("{count} projects", { count: 2 })).toBe("2 projects");
	setLanguage("fr");
	// The last choice wins even if an earlier dictionary finishes loading later.
	setLanguage("de");
	await vi.waitFor(() => expect(getLanguage()).toBe("de"));
	expect(t("{count} projects", { count: 2 })).toBe("2 Projekte");
	expect(t("Not a known text")).toBe("Not a known text");
	expect(document.documentElement.lang).toBe("de");
});
