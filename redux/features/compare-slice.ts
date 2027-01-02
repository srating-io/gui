import State from '@/components/helpers/State';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { General, Team } from '@srating-io/types';

export type InitialState = {
  teams: {[team_id: string]: Team.loadTeamResults},
  /** The coach each team had in the season being compared. */
  team_id_x_coach: {[team_id: string]: General.Coach},
  /** Where that coach ranks that season. */
  team_id_x_coach_rank: {[team_id: string]: number},
  /** Where each team's conference ranks that season. */
  team_id_x_conference_rank: {[team_id: string]: number},
  /** The seasons every chosen team has played. */
  seasons: number[],
  home_team_id: string | null,
  away_team_id: string | null,
  home_player_id: string | null,
  away_player_id: string | null,
  neutral_site: boolean,
  view: string | null,
  subview: string | null,
  season: number,
  /** The side the next search pick replaces once both have a team. */
  next_search: 'home' | 'away' | null,
  hideLowerBench: boolean,
  topPlayersOnly: boolean,
  predictions: object,
  predictionsLoading: boolean,
  loadingView: boolean,
  trendsColumn: string | null,
  trendsRank: string,
};

export type InitialStateKeys = keyof InitialState;

type ActionPayload<K extends keyof InitialState> = {
  key: K;
  value: InitialState[K];
};

const stateController = new State<InitialState>({
  type: 'compare',
});

stateController.set_url_param_type_x_keys({
  string: [
    'view',
    'subview',
    'home_team_id',
    'away_team_id',
    'home_player_id',
    'away_player_id',
    'trendsColumn',
    'trendsRank',
  ],
  number: [],
  array: [],
  boolean: [
    'neutral_site',
  ],
});

stateController.setInitialState({
  teams: {},
  team_id_x_coach: {},
  team_id_x_coach_rank: {},
  team_id_x_conference_rank: {},
  seasons: [],
  home_team_id: null,
  away_team_id: null,
  home_player_id: null,
  away_player_id: null,
  neutral_site: false,
  view: 'team',
  subview: null,
  season: 0,
  next_search: null,
  hideLowerBench: true,
  topPlayersOnly: false,
  predictions: {},
  predictionsLoading: true,
  loadingView: true,
  trendsColumn: null,
  trendsRank: 'rank',
});


export const compare = createSlice({
  name: 'compare',
  initialState: stateController.getInitialState(),
  reducers: {
    updateFromURL: (state) => {
      stateController.updateStateFromUrlParams(state);
    },
    reset: {
      reducer: (state, action: PayloadAction<boolean | undefined>) => {
        stateController.reset(state, action.payload);
      },
      // prepare receives optional payload and returns { payload }
      prepare: (payload?: boolean) => ({ payload }),
    },
    resetDataKey: (state: InitialState, action: PayloadAction<InitialStateKeys>) => {
      stateController.resetDataKey(state, action.payload);
    },
    setDataKey: <K extends keyof InitialState>(state: InitialState, action: PayloadAction<ActionPayload<K>>) => {
      const { value, key } = action.payload;
      stateController.setDataKey(state, key, value);
    },
    seed: (state: InitialState, action: PayloadAction<Partial<InitialState>>) => {
      stateController.seed(state, action.payload);
    },
  },
});

export const {
  updateFromURL,
  setDataKey,
  seed,
  resetDataKey,
  reset,
} = compare.actions;
export default compare.reducer;

stateController.updateStateFromUrlParams(stateController.getInitialState());
