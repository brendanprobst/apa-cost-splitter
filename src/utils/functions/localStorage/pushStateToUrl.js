export const pushStateToUrl = (
	teamName,
	teamNumber,
	dayOfWeek,
	gameVersion,
	players,
	leagueType
) => {
	const newUrl = new URL(window.location);
	const playersNames = players.map((p) => p.name).join(",");
	newUrl.searchParams.set("teamName", teamName);
	newUrl.searchParams.set("teamNumber", teamNumber);
	newUrl.searchParams.set("dayOfWeek", dayOfWeek);
	newUrl.searchParams.set("gameVersion", gameVersion);
	newUrl.searchParams.set("players", playersNames);
	if (leagueType) {
		newUrl.searchParams.set("leagueType", leagueType);
	}
	window.history.pushState({}, "", newUrl);
};
