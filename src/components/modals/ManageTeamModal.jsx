import PropTypes from "prop-types";
import { useTeam } from "../../providers/team/useTeam";
import { useApp } from "../../providers/app/useApp";
import { TeamForm } from "../forms/TeamForm";
import { pushStateToUrl } from "../../utils/functions/localStorage/pushStateToUrl";
// import { updatePersistentTeamData } from "../../utils/functions/localStorage/updatePersistentTeamData";

export const ManageTeamModal = ({ isOpen, setIsOpen }) => {
	const { team, setTeam, players, setPlayers } = useTeam();
	const { setAllTeams } = useApp();

	const handleSaveTeam = (updatedTeam, players) => {
		console.log(updatedTeam, players);
		const filteredPlayers = players.filter(
			(player) => player.name.trim() !== ""
		);
		const playersNames = filteredPlayers.map((player) => player.name);
		pushStateToUrl(
			updatedTeam.name,
			updatedTeam.number,
			updatedTeam.dayOfWeek,
			updatedTeam.gameVersion,
			filteredPlayers,
			updatedTeam.leagueType
		);
		setTeam({
			name: team.name,
			number: updatedTeam.number,
			dayOfWeek: updatedTeam.dayOfWeek,
			gameVersion: updatedTeam.gameVersion,
			leagueType: updatedTeam.leagueType,
		});
		setPlayers(filteredPlayers);
		const rosterFields = {
			name: updatedTeam.name,
			number: updatedTeam.number,
			dayOfWeek: updatedTeam.dayOfWeek,
			gameVersion: updatedTeam.gameVersion,
			leagueType: updatedTeam.leagueType,
			players: playersNames,
		};
		setAllTeams((prev) => {
			// If prev is empty, create new array with just this team
			if (!prev?.length) {
				return [rosterFields];
			}

			// Otherwise update existing team or add as new
			const existingTeam = prev.find(
				(team) => team.number === updatedTeam.number
			);
			if (existingTeam) {
				return prev.map((team) =>
					team.number === updatedTeam.number ? { ...team, ...rosterFields } : team
				);
			}
			return [...prev, rosterFields];
		});
		//updatePersistentTeamData(filteredPlayers, _teamName, _teamNumber);
		setIsOpen(false);
	};
	const handleCancel = () => {
		setIsOpen(false);
	};
	if (!isOpen) return <></>;
	return (
		<div className="modal-overlay">
			<div className="modal-content">
				<h2>Manage Team</h2>
				<TeamForm
					team={team}
					players={players}
					successButtonText={"Save"}
					onSuccess={handleSaveTeam}
					onCancel={handleCancel}
				/>
			</div>
		</div>
	);
};
ManageTeamModal.propTypes = {
	isOpen: PropTypes.bool,
	setIsOpen: PropTypes.func.isRequired,
};
