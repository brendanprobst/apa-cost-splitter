import { test } from "node:test";
import assert from "node:assert/strict";
import {
	MIGRATED_KEY,
	buildLegacyRedirectUrl,
	hasMigrated,
	markMigrated,
	shouldShowBookmarkReminder,
} from "./migration.js";

class MemoryStorage {
	constructor() {
		this.map = new Map();
	}
	getItem(key) {
		return this.map.has(key) ? this.map.get(key) : null;
	}
	setItem(key, value) {
		this.map.set(key, String(value));
	}
}

test("not migrated until markMigrated runs", () => {
	const storage = new MemoryStorage();
	assert.equal(hasMigrated(storage), false);
	markMigrated(storage, new Date("2026-12-08T10:00:00Z"));
	assert.equal(hasMigrated(storage), true);
	assert.equal(storage.getItem(MIGRATED_KEY), "2026-12-08T10:00:00.000Z");
});

test("redirect keeps the path and query and adds the reminder flag", () => {
	const url = buildLegacyRedirectUrl(
		{ pathname: "/team/", search: "?teamName=Night%20Shift&teamNumber=2" },
		"https://breakout.example"
	);
	assert.equal(
		url,
		"https://breakout.example/team/?teamName=Night+Shift&teamNumber=2&from=legacy"
	);
});

test("redirect works with no query string", () => {
	const url = buildLegacyRedirectUrl({ pathname: "/", search: "" }, "https://breakout.example");
	assert.equal(url, "https://breakout.example/?from=legacy");
});

test("reminder shows only for the legacy flag", () => {
	assert.equal(shouldShowBookmarkReminder("?from=legacy"), true);
	assert.equal(shouldShowBookmarkReminder("?from=other"), false);
	assert.equal(shouldShowBookmarkReminder(""), false);
});
