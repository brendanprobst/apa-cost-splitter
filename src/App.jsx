import { AppFooter } from "./components/layout/AppFooter.jsx";
import { AppProvider } from "./providers/app/AppProvider.jsx";
import { AppRouter } from "./router/AppRouter.jsx";
import { LegacyDomainModal } from "./components/modals/LegacyDomainModal.jsx";
import { isLegacyHost } from "./utils/constants/hosts";
import { BookmarkReminder } from "./components/layout/BookmarkReminder.jsx";

export const App = () => {
	return (
		<div className="app-container">
			<AppProvider>
				{isLegacyHost() && <LegacyDomainModal />}
				<BookmarkReminder />
				<AppRouter />
				<AppFooter />
			</AppProvider>
		</div>
	);
};
