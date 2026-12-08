import { NEW_APP_ORIGIN } from "../../constants/hosts.js";

// Set on the OLD origin's localStorage when the user clicks "Move my data".
// While it is set, the old hostname redirects straight to Breakout.
export const MIGRATED_KEY = "migratedToBreakout";

// Added to the redirect so Breakout knows to show the bookmark reminder.
export const REMINDER_PARAM = "from";
export const REMINDER_VALUE = "legacy";

export const markMigrated = (storage, now = new Date()) => {
	storage.setItem(MIGRATED_KEY, now.toISOString());
};

export const hasMigrated = (storage) => storage.getItem(MIGRATED_KEY) !== null;

// Keeps the path and query so a bookmark to a deep link still lands on the same page.
export const buildLegacyRedirectUrl = ({ pathname, search }, origin = NEW_APP_ORIGIN) => {
	const params = new URLSearchParams(search);
	params.set(REMINDER_PARAM, REMINDER_VALUE);
	return `${origin}${pathname}?${params.toString()}`;
};

export const shouldShowBookmarkReminder = (search) =>
	new URLSearchParams(search).get(REMINDER_PARAM) === REMINDER_VALUE;
