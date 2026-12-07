// Pure helpers for copying saved app data from one origin to another.
// Storage is passed in (anything with getItem/setItem) so this can be unit tested.

export const TRANSFER_APP_ID = "breakout-transfer";
export const TRANSFER_VERSION = 1;

// Every localStorage key the app reads or writes. Anything else is ignored.
export const TRANSFER_KEYS = [
	"allTeams", // roster: one entry per team (name, number, day, ruleset, player names)
	"team", // active team in the current session
	"players", // attendance for the active team
	"players-names",
	"costs", // current-week costs
	"settings",
	"formState",
];

const ROSTER_KEY = "allTeams";

export const collectTransferPayload = (storage) => {
	const data = {};
	for (const key of TRANSFER_KEYS) {
		const raw = storage.getItem(key);
		if (raw === null) continue;
		try {
			data[key] = JSON.parse(raw);
		} catch {
			// Unreadable value: leave it behind rather than copy garbage.
		}
	}
	return { app: TRANSFER_APP_ID, version: TRANSFER_VERSION, data };
};

const validatePayload = (payload) => {
	if (!payload || payload.app !== TRANSFER_APP_ID) {
		throw new Error("This is not a Breakout transfer link.");
	}
	if (payload.version !== TRANSFER_VERSION) {
		throw new Error(`Unsupported transfer version (${payload.version}).`);
	}
	if (!payload.data || typeof payload.data !== "object") {
		throw new Error("The transfer contains no data.");
	}
	const roster = payload.data[ROSTER_KEY];
	if (roster !== undefined) {
		if (!Array.isArray(roster)) {
			throw new Error("The team roster is malformed.");
		}
		for (const team of roster) {
			if (!team || team.number === undefined || team.number === null) {
				throw new Error("A team in the roster has no number.");
			}
		}
	}
	return payload;
};

// base64url so the value is safe inside a URL fragment without further escaping.
const toBase64Url = (text) => {
	const bytes = new TextEncoder().encode(text);
	let binary = "";
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary)
		.replace(/\+/g, "-")
		.replace(/\//g, "_")
		.replace(/=+$/, "");
};

const fromBase64Url = (encoded) => {
	const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
	const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
	const binary = atob(padded);
	const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
	return new TextDecoder().decode(bytes);
};

export const encodeTransferPayload = (payload) =>
	toBase64Url(JSON.stringify(payload));

export const decodeTransferPayload = (encoded) => {
	let payload;
	try {
		payload = JSON.parse(fromBase64Url(encoded));
	} catch {
		throw new Error("The transfer data could not be read.");
	}
	return validatePayload(payload);
};

const readArray = (storage, key) => {
	const raw = storage.getItem(key);
	if (!raw) return [];
	try {
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
};

// Copies payload into storage without overwriting anything that already exists:
// - roster teams are added unless a team with the same number is already present
// - other keys are written only if the destination has no value for them yet
// Running it twice is safe: the second run changes nothing.
export const mergeTransferIntoStorage = (storage, payload) => {
	const report = {
		teamsAdded: 0,
		teamsSkipped: 0,
		keysWritten: [],
		keysSkipped: [],
	};

	const incomingTeams = payload.data[ROSTER_KEY] ?? [];
	if (incomingTeams.length > 0) {
		const existing = readArray(storage, ROSTER_KEY);
		const knownNumbers = new Set(existing.map((team) => String(team.number)));
		const toAdd = [];
		for (const team of incomingTeams) {
			const id = String(team.number);
			if (knownNumbers.has(id)) {
				report.teamsSkipped += 1;
				continue;
			}
			knownNumbers.add(id);
			toAdd.push(team);
			report.teamsAdded += 1;
		}
		if (toAdd.length > 0) {
			storage.setItem(ROSTER_KEY, JSON.stringify([...existing, ...toAdd]));
			report.keysWritten.push(ROSTER_KEY);
		}
	}

	for (const key of TRANSFER_KEYS) {
		if (key === ROSTER_KEY || !(key in payload.data)) continue;
		if (storage.getItem(key) === null) {
			storage.setItem(key, JSON.stringify(payload.data[key]));
			report.keysWritten.push(key);
		} else {
			report.keysSkipped.push(key);
		}
	}

	return report;
};
