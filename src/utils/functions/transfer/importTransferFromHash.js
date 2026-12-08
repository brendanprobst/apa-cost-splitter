import {
	decodeTransferPayload,
	mergeTransferIntoStorage,
} from "./transferData";

const HASH_PREFIX = "#transfer=";

// Runs before React mounts so the providers read the imported data on first render.
// Returns null when there is no transfer in the URL.
export const importTransferFromHash = (win = window) => {
	const { hash, pathname, search } = win.location;
	if (!hash.startsWith(HASH_PREFIX)) return null;

	const encoded = hash.slice(HASH_PREFIX.length);
	// Remove the fragment first, so a refresh doesn't show the same import again.
	win.history.replaceState(null, "", pathname + search);

	try {
		const payload = decodeTransferPayload(encoded);
		const report = mergeTransferIntoStorage(win.localStorage, payload);
		return { ok: true, report };
	} catch (error) {
		return { ok: false, error: error.message };
	}
};

export const describeTransferResult = (result) => {
	if (!result.ok) {
		return `Could not move your data: ${result.error} Your data is still on the old site.`;
	}
	const { teamsAdded, teamsSkipped, keysWritten, keysSkipped } = result.report;
	const lines = [];
	if (teamsAdded > 0) {
		lines.push(
			`Moved ${teamsAdded} team${teamsAdded === 1 ? "" : "s"} to Breakout.`
		);
	}
	if (teamsAdded === 0 && keysWritten.length > 0) {
		lines.push("Moved your current-week data to Breakout.");
	}
	if (lines.length === 0) {
		lines.push("Nothing new to move: Breakout already had this data.");
	}
	if (teamsSkipped > 0) {
		lines.push(
			`${teamsSkipped} team${teamsSkipped === 1 ? " was" : "s were"} already here with the same number and was left as-is.`
		);
	}
	if (keysSkipped.length > 0) {
		lines.push(
			"Breakout already had an active session, so the current-week data from the old site was not copied. Your saved teams were."
		);
	}
	lines.push(
		"Please update your bookmark: delete the old APA Cost Splitter bookmark and save breakout.brendanprobst.com instead."
	);
	return lines.join("\n\n");
};
