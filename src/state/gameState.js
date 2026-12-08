export const state = {
  currentMissionIndex: 0,
  completedMissions: [],
  missionSubState: {},
  player: {
    x: 205,
    y: 445,
    targetX: null,
    targetY: null,
    pendingInteract: null,
    walkFrame: 0
  },
  keys: {},
  hoveredObjectId: null,
  modalOpen: false,
  animTime: 0
};

export function resetGameState() {
  state.currentMissionIndex = 0;
  state.completedMissions = [];
  state.missionSubState = {};
  state.player = {
    x: 205,
    y: 445,
    targetX: null,
    targetY: null,
    pendingInteract: null,
    walkFrame: 0
  };
  state.hoveredObjectId = null;
  state.modalOpen = false;
}
