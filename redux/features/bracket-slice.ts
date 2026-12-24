import State from '@/components/helpers/State';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type InitialState = {
  view: string;
  loadingView: boolean,
};

export type InitialStateKeys = keyof InitialState;

type ActionPayload<K extends InitialStateKeys> = {
  key: K;
  value: InitialState[K];
};

export const stateController = new State<InitialState>({
  type: 'bracket',
});

stateController.set_url_param_type_x_keys({
  string: [
    'view',
  ],
  number: [],
  array: [],
  boolean: [],
});

stateController.set_key_x_is_push_state({
  view: true,
});

stateController.setInitialState({
  view: 'bracket',
  loadingView: false,
});


export const bracket = createSlice({
  name: 'bracket',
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
    setDataKey: <K extends keyof InitialState>(state: InitialState, action: PayloadAction<ActionPayload<K>>) => {
      const { value, key } = action.payload;
      stateController.setDataKey(state, key, value);
    },
  },
});

export const {
  setDataKey, reset, updateFromURL,
} = bracket.actions;
export default bracket.reducer;

stateController.updateStateFromUrlParams(stateController.getInitialState());
