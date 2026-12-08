import { useState } from "react";
import {
	REMINDER_PARAM,
	shouldShowBookmarkReminder,
} from "../../utils/functions/transfer/migration";

// Shown when someone arrives on Breakout through the old address, so they update their bookmark.
// It returns each time they use the old bookmark, until they fix it.
export const BookmarkReminder = () => {
	const [visible, setVisible] = useState(() =>
		shouldShowBookmarkReminder(window.location.search)
	);

	if (!visible) return null;

	const dismiss = () => {
		const url = new URL(window.location);
		url.searchParams.delete(REMINDER_PARAM);
		window.history.replaceState(null, "", url);
		setVisible(false);
	};

	return (
		<div className="bookmark-reminder" role="status">
			<p>
				<strong>You&apos;re now on Breakout.</strong> Please update your
				bookmark: delete the old APA Cost Splitter bookmark and save{" "}
				<strong>breakout.brendanprobst.com</strong> instead.
			</p>
			<button onClick={dismiss}>Got it</button>
		</div>
	);
};
