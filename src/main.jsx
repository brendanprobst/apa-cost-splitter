import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./App";
import { importTransferFromHash, describeTransferResult } from "./utils/functions/transfer/importTransferFromHash";
import { buildLegacyRedirectUrl, hasMigrated } from "./utils/functions/transfer/migration";
import { isLegacyHost } from "./utils/constants/hosts";
// import App from "./App.jsx";

// Users who already moved their data skip the old app and go straight to Breakout.
if (isLegacyHost() && hasMigrated(localStorage)) {
	window.location.replace(buildLegacyRedirectUrl(window.location));
} else {
	// Must run before React mounts: the providers read localStorage on first render.
	const transfer = importTransferFromHash();
	if (transfer) {
		alert(describeTransferResult(transfer));
	}

	createRoot(document.getElementById("root")).render(
		<StrictMode>
			<App />
		</StrictMode>
	);
}
