import { v } from "convex/values";

/** Bilingual string stored as `{ en, fr }`. */
export const vLocalizedString = v.object({
  en: v.string(),
  fr: v.string(),
});

/** Bilingual list of strings. */
export const vLocalizedStringList = v.object({
  en: v.array(v.string()),
  fr: v.array(v.string()),
});

export type LocalizedString = {
  en: string;
  fr: string;
};

export type LocalizedStringList = {
  en: string[];
  fr: string[];
};
