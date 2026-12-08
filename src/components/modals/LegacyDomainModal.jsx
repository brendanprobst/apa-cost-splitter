import {
	collectTransferPayload,
	encodeTransferPayload,
} from "../../utils/functions/transfer/transferData";
import { NEW_APP_ORIGIN } from "../../utils/constants/hosts";
import { markMigrated } from "../../utils/functions/transfer/migration";

// Keep well under browser URL limits (roughly 2 MB) with room to spare.
const MAX_TRANSFER_LENGTH = 1_000_000;

const countSavedTeams = () => {
	try {
		const teams = JSON.parse(localStorage.getItem("allTeams") ?? "[]");
		return Array.isArray(teams) ? teams.length : 0;
	} catch {
		return 0;
	}
};

// Shown on the old hostnames only. It has no close button and ignores clicks on
// the backdrop, so the only way forward is one of the two buttons.
export const LegacyDomainModal = () => {
	const payload = collectTransferPayload(localStorage);
	const teamCount = countSavedTeams();
	// Session-only data (e.g. a current week with no saved roster) is still worth moving.
	const hasData = Object.keys(payload.data).length > 0;

	const continueWithoutMoving = () => {
		window.location.assign(`${NEW_APP_ORIGIN}/`);
	};

	const moveMyData = () => {
		const encoded = encodeTransferPayload(payload);
		if (encoded.length > MAX_TRANSFER_LENGTH) {
			alert(
				"Your saved data is too large to move automatically. Please contact the app owner."
			);
			return;
		}
		// Remember the move on this origin, so future visits here go straight to Breakout.
		markMigrated(localStorage);
		// The fragment (#...) is never sent to the server, so the data stays out of logs.
		window.location.assign(`${NEW_APP_ORIGIN}/#transfer=${encoded}`);
	};

	let summary = "You don't have any saved data on this site.";
	if (teamCount > 0) {
		summary = `You have ${teamCount} saved team${teamCount === 1 ? "" : "s"} on this site. Your data stays here unless you move it.`;
	} else if (hasData) {
		summary = "You have current-week data on this site. Your data stays here unless you move it.";
	}

	return (
		<div className="modal-overlay">
			<div
				className="modal-content"
				role="dialog"
				aria-modal="true"
				aria-labelledby="legacy-domain-title">
				<h2 id="legacy-domain-title">APA Cost Splitter is now Breakout</h2>
				<p>
					This address has been renamed. Breakout is where the app lives from
					now on.
				</p>
				<p>{summary}</p>
				<div className="legacy-modal-actions">
					{hasData && (
						<button className="success-btn" onClick={moveMyData}>
							Move my data to Breakout
						</button>
					)}
					<button onClick={continueWithoutMoving}>
						{hasData
							? "Continue to Breakout without moving data"
							: "Go to Breakout"}
					</button>
				</div>
			</div>
		</div>
	);
};
