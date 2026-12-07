// The renamed app lives here. Old hostnames keep serving the app and show a
// one-time "we moved" modal that offers to copy saved data across.
export const NEW_APP_ORIGIN = "https://breakout.brendanprobst.com";

export const LEGACY_HOSTS = [
	"apa-cost-splitter.brendanprobst.com",
	"www.apa-cost-splitter.brendanprobst.com",
];

export const isLegacyHost = () =>
	LEGACY_HOSTS.includes(window.location.hostname);
