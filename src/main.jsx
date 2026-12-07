import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { App } from "./App";
import { importTransferFromHash, describeTransferResult } from "./utils/functions/transfer/importTransferFromHash";
// import App from "./App.jsx";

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
