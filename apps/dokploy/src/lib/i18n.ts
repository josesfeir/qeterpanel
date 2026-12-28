import type { Locale } from "date-fns";
import { setDefaultOptions } from "date-fns";
import { useMemo, useSyncExternalStore } from "react";

export const LANGUAGES = [
	{ value: "en", label: "English" },
	{ value: "es", label: "Español" },
	{ value: "pt", label: "Português" },
	{ value: "fr", label: "Français" },
	{ value: "de", label: "Deutsch" },
] as const;
export type Language = (typeof LANGUAGES)[number]["value"];

type Dictionary = Record<string, string>;

// Keys are the English text itself, so an untranslated string still shows in English.
// The English dictionary only renames the upstream brand.
const en: Dictionary = {
	Dokploy: "QeterPanel",
	"Dokploy server": "QeterPanel server",
};

// Loaded on demand: each dictionary is several hundred kilobytes.
const loaders: Record<
	Exclude<Language, "en">,
	() => Promise<[Dictionary, Locale]>
> = {
	es: async () => [
		(await import("~/locales/es.json")).default,
		(await import("date-fns/locale/es")).es,
	],
	pt: async () => [
		(await import("~/locales/pt.json")).default,
		(await import("date-fns/locale/pt-BR")).ptBR,
	],
	fr: async () => [
		(await import("~/locales/fr.json")).default,
		(await import("date-fns/locale/fr")).fr,
	],
	de: async () => [
		(await import("~/locales/de.json")).default,
		(await import("date-fns/locale/de")).de,
	],
};
const STORAGE_KEY = "language";
const listeners = new Set<() => void>();

const readStoredLanguage = (): Language => {
	const find = (code: string | undefined | null) =>
		LANGUAGES.find(({ value }) => value === code)?.value;
	return (
		find(window.localStorage.getItem(STORAGE_KEY)) ??
		find(window.navigator.language?.toLowerCase().split("-")[0]) ??
		"en"
	);
};

// The server and the first client render use English so hydration matches; the stored language applies right after.
let current: Language = "en";
let dictionary = en;
let locale: Locale | undefined;
let requested: Language | null = null;

export const getLanguage = () => current;
export const getDateLocale = () => locale;

const activate = async (language: Language) => {
	requested = language;
	const [nextDictionary, nextLocale] =
		language === "en" ? [en, undefined] : await loaders[language]();
	// A newer choice was made while this one was loading.
	if (requested !== language) return;
	current = language;
	dictionary = nextDictionary;
	locale = nextLocale;
	setDefaultOptions({ locale });
	document.documentElement.lang = language;
	for (const listener of listeners) listener();
};

const logLoadError = (error: unknown) =>
	console.error("Could not load the language", error);

export const setLanguage = (language: Language) => {
	window.localStorage.setItem(STORAGE_KEY, language);
	activate(language).catch(logLoadError);
};

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	if (!requested) activate(readStoredLanguage()).catch(logLoadError);
	return () => listeners.delete(listener);
};

/** For code outside components; the root route remounts the page when the language changes. */
export function t(text: string, vars?: Record<string, unknown>): string;
export function t(text: string | undefined): string | undefined;
export function t(text: string | undefined, vars?: Record<string, unknown>) {
	if (text === undefined) return undefined;
	const template = Object.hasOwn(dictionary, text)
		? (dictionary[text] as string)
		: text;
	if (!vars) return template;
	return template.replace(/\{(\w+)\}/g, (match, name) =>
		name in vars ? String(vars[name]) : match,
	);
}

export const useLanguage = () =>
	useSyncExternalStore(subscribe, getLanguage, () => "en" as Language);

export const useT = () => {
	const language = useLanguage();
	// A new function per language, so memoized components and hooks notice the change.
	return useMemo(() => t.bind(null) as typeof t, [language]);
};
