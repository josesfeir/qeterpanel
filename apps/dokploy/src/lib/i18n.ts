import { useCallback, useSyncExternalStore } from "react";
import es from "~/locales/es.json";

export type Language = "en" | "es";
export const LANGUAGES: { value: Language; label: string }[] = [
	{ value: "en", label: "English" },
	{ value: "es", label: "Español" },
];

// Keys are the English text itself, so an untranslated string still shows in English.
// The English dictionary only renames the upstream brand.
const dictionaries: Record<Language, Record<string, string>> = {
	en: { Dokploy: "QeterPanel", "Dokploy server": "QeterPanel server" },
	es,
};
const STORAGE_KEY = "language";
const listeners = new Set<() => void>();

const isLanguage = (value: unknown): value is Language =>
	value === "en" || value === "es";

const readStoredLanguage = (): Language => {
	if (typeof window === "undefined") return "en";
	const stored = window.localStorage.getItem(STORAGE_KEY);
	if (isLanguage(stored)) return stored;
	return window.navigator.language?.toLowerCase().startsWith("es")
		? "es"
		: "en";
};

let current: Language | null = null;
const getLanguage = (): Language => {
	current ??= readStoredLanguage();
	return current;
};

export const setLanguage = (language: Language) => {
	current = language;
	window.localStorage.setItem(STORAGE_KEY, language);
	document.documentElement.lang = language;
	for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

export const translate = (
	language: Language,
	text: string,
	vars?: Record<string, string | number>,
) => {
	const template = dictionaries[language][text] ?? text;
	if (!vars) return template;
	return template.replace(/\{(\w+)\}/g, (match, name) =>
		name in vars ? String(vars[name]) : match,
	);
};

// The server and the first client render use English so hydration matches; the stored language applies right after.
export const useLanguage = () =>
	useSyncExternalStore(subscribe, getLanguage, () => "en" as Language);

export const useT = () => {
	const language = useLanguage();
	return useCallback(
		(text: string, vars?: Record<string, string | number>) =>
			translate(language, text, vars),
		[language],
	);
};
