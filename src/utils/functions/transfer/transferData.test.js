import { test } from "node:test";
import assert from "node:assert/strict";
import {
	collectTransferPayload,
	decodeTransferPayload,
	encodeTransferPayload,
	mergeTransferIntoStorage,
} from "./transferData.js";

class MemoryStorage {
	constructor(initial = {}) {
		this.map = new Map(Object.entries(initial));
	}
	getItem(key) {
		return this.map.has(key) ? this.map.get(key) : null;
	}
	setItem(key, value) {
		this.map.set(key, String(value));
	}
	get(key) {
		return JSON.parse(this.map.get(key));
	}
}

const team = (number, name, players = []) => ({
	number: String(number),
	name,
	dayOfWeek: "Tuesday",
	gameVersion: "8-Ball",
	players,
});

const sourceWithThreeTeams = () =>
	new MemoryStorage({
		allTeams: JSON.stringify([
			team(1, "Ñandú 🎱", ["Ana", "José"]),
			team(2, "Night Shift", ["Bo"]),
			team(3, "Sunday Sharks", []),
		]),
		team: JSON.stringify({ name: "Ñandú 🎱", number: "1" }),
		players: JSON.stringify([{ name: "Ana", attended: true }]),
		costs: JSON.stringify([{ name: "League Dues", cost: 60 }]),
		settings: JSON.stringify({ useHubMethod: true }),
		formState: JSON.stringify(1),
		"unrelated-key": JSON.stringify("ignore me"),
	});

test("round-trips multiple teams and unicode through the URL-safe encoding", () => {
	const payload = collectTransferPayload(sourceWithThreeTeams());
	const encoded = encodeTransferPayload(payload);

	assert.match(encoded, /^[A-Za-z0-9_-]+$/, "must be safe inside a URL fragment");
	const decoded = decodeTransferPayload(encoded);
	assert.deepEqual(decoded.data.allTeams.map((t) => t.name), [
		"Ñandú 🎱",
		"Night Shift",
		"Sunday Sharks",
	]);
});

test("collect only includes known app keys", () => {
	const payload = collectTransferPayload(sourceWithThreeTeams());
	assert.equal("unrelated-key" in payload.data, false);
	assert.equal(payload.data.formState, 1);
});

test("merging into an empty browser copies everything", () => {
	const payload = decodeTransferPayload(
		encodeTransferPayload(collectTransferPayload(sourceWithThreeTeams()))
	);
	const destination = new MemoryStorage();

	const report = mergeTransferIntoStorage(destination, payload);

	assert.equal(report.teamsAdded, 3);
	assert.equal(report.teamsSkipped, 0);
	assert.equal(destination.get("allTeams").length, 3);
	assert.equal(destination.get("team").number, "1");
	assert.deepEqual(report.keysSkipped, []);
});

test("merging keeps existing teams and adds only new numbers", () => {
	const payload = collectTransferPayload(sourceWithThreeTeams());
	const destination = new MemoryStorage({
		allTeams: JSON.stringify([team(2, "Already Here (edited)")]),
	});

	const report = mergeTransferIntoStorage(destination, payload);

	const roster = destination.get("allTeams");
	assert.equal(report.teamsAdded, 2);
	assert.equal(report.teamsSkipped, 1);
	assert.deepEqual(roster.map((t) => t.number), ["2", "1", "3"]);
	assert.equal(roster[0].name, "Already Here (edited)", "existing team not overwritten");
});

test("merging does not overwrite an active session that already exists", () => {
	const payload = collectTransferPayload(sourceWithThreeTeams());
	const destination = new MemoryStorage({
		team: JSON.stringify({ name: "Local Team", number: "9" }),
	});

	const report = mergeTransferIntoStorage(destination, payload);

	assert.equal(destination.get("team").name, "Local Team");
	assert.ok(report.keysSkipped.includes("team"));
	assert.ok(report.keysWritten.includes("costs"));
});

test("merging twice changes nothing the second time", () => {
	const payload = collectTransferPayload(sourceWithThreeTeams());
	const destination = new MemoryStorage();
	mergeTransferIntoStorage(destination, payload);
	const before = [...destination.map.entries()];

	const second = mergeTransferIntoStorage(destination, payload);

	assert.equal(second.teamsAdded, 0);
	assert.equal(second.teamsSkipped, 3);
	assert.deepEqual([...destination.map.entries()], before);
});

test("duplicate team numbers inside one payload are not added twice", () => {
	const payload = {
		app: "breakout-transfer",
		version: 1,
		data: { allTeams: [team(5, "A"), team(5, "A again")] },
	};
	const destination = new MemoryStorage();

	const report = mergeTransferIntoStorage(destination, payload);

	assert.equal(report.teamsAdded, 1);
	assert.equal(destination.get("allTeams").length, 1);
});

test("rejects garbage, foreign payloads, unknown versions and bad rosters", () => {
	assert.throws(() => decodeTransferPayload("not*base64!"), /could not be read/);

	const wrongApp = encodeTransferPayload({ app: "other", version: 1, data: {} });
	assert.throws(() => decodeTransferPayload(wrongApp), /not a Breakout transfer/);

	const wrongVersion = encodeTransferPayload({
		app: "breakout-transfer",
		version: 99,
		data: {},
	});
	assert.throws(() => decodeTransferPayload(wrongVersion), /Unsupported transfer version/);

	const noNumber = encodeTransferPayload({
		app: "breakout-transfer",
		version: 1,
		data: { allTeams: [{ name: "No number" }] },
	});
	assert.throws(() => decodeTransferPayload(noNumber), /no number/);
});
