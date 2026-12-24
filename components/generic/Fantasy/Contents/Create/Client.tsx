'use client';

import { useState } from 'react';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import { getNavHeaderHeight } from '../../NavBar';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import InfoIcon from '@esmalley/react-material-icons/Info';
import { useClientAPI } from '@/components/clientAPI';
import { setLoading } from '@/redux/features/loading-slice';
import { Dates } from '@esmalley/ts-utils';
import { useNavigation } from '@/components/hooks/useNavigation';
import {
  Columns,
  DateInput,
  ErrorModal,
  Inputs,
  LinearProgress,
  MultiPicker,
  Select,
  Switch,
  TextInput,
  Typography,
  useKontororu,
  useTheme,
  Wizard,
} from '@esmalley/react-material-ui';
import HelperGeneral from '@/components/helpers/General';
import { Fantasy } from '@srating-io/types';
import { TERMINOLOGY_ID } from '@srating-io/common';
import FantasyMode from '@/components/helpers/FantasyMode';
import { EMPTY_SWAP_FORM, getSwapArguments, SwapForm } from '@/components/helpers/FantasySwap';
import SwapSettings from '@/components/generic/FantasyGroup/SwapSettings';
// import InfoOutlineIcon from '@esmalley/react-material-icons/InfoOutline'; need to upgrade MUI for this icon... >.>


// todo somehow connect the textinput min / max to the isValid functions

/**
 * The main wrapper div for all the contents
 */
const Contents = ({ children }): React.JSX.Element => {
  return (
    <div style = {{ padding: 5, maxWidth: 1400, margin: 'auto' }}>
      {children}
    </div>
  );
};


const ClientSkeleton = () => {
  const theme = useTheme();
  const paddingTop = getNavHeaderHeight();

  const heightToRemove = paddingTop + footerNavigationHeight + headerBarHeight + 84;
  return (
    <Contents>
      <div style = {{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: `calc(100vh - ${heightToRemove}px)`,
      }}>
        <LinearProgress color = {theme.secondary.main} containerStyle={{ width: '50%' }} />
      </div>
    </Contents>
  );
};

const Client = () => {
  const navigation = useNavigation();
  const theme = useTheme();
  const Kontororu = useKontororu();

  const [isSaving, setIsSaving] = useState(false);
  const [errorModalMessage, setErrorModalMessage] = useState<string | null>(null);

  const dispatch = useAppDispatch();
  const fantasy_payout_rules = useAppSelector((state) => state.dictionaryReducer.fantasy_payout_rule);
  const terminology = useAppSelector((state) => state.dictionaryReducer.terminology);
  const organization_id = useAppSelector((state) => state.organizationReducer.organization_id);
  const division_id = useAppSelector((state) => state.organizationReducer.division_id);
  const season = useAppSelector((state) => state.organizationReducer.season);
  const loading = useAppSelector((state) => state.loadingReducer.loading);

  const basicInputHandler = new Inputs();
  const draftInputHandler = new Inputs();
  const peopleInputHandler = new Inputs();
  const financialInputHandler = new Inputs();
  const survivorInputHandler = new Inputs();

  const initialFormData = Object.freeze({
    organization_id,
    division_id,
    season,
    name: '',
    fantasy_payout_rule_id: null,
    fantasy_group_type_terminology_id: null,
    draft_type_terminology_id: null,
    draft_scoring_terminology_id: null,
    start_date: null,
    end_date: null,
    draft_start_datetime: null,
    cap: 0,
    entries: null,
    entries_per_user: 1,
    free: 1,
    entry_fee: null,
    open_invites: 1,
    private: 0,
    draft_time_per_user_in_seconds: null,
    fantasy_slate_type_terminology_id: null,
    selections_per_slate: 1,
    auto_select: 1,
    survivor_revivals: 0,
    official_code: null,
  });

  // the inputs return strings, but internally they are formatted as a number, so just overwrite to allow string in a few of these columns
  type FantasyGroupForm = Omit<
    Fantasy.FantasyGroup,
    'fantasy_group_id' | 'owner_user_id' | 'guid' | 'deleted' | 'locked' | 'entry_fee' | 'entries_per_user' | 'date_of_entry' | 'started' | 'notified_24_hours' | 'notified_15_mins' | 'drafted' | 'finished' | 'notified_finished' | 'draft_order_seed' | keyof SwapForm
  > & {
    entry_fee: string | number | null;
    entries_per_user: string | number;
  };

  const [formData, setFormData] = useState<FantasyGroupForm>(initialFormData);
  const [swapForm, setSwapForm] = useState<SwapForm>(EMPTY_SWAP_FORM);

  // this is beacuse DB stores in seconds, I need to convert the input value, but cant do it after onChange, because it retriggers the input with its set value = {...}
  // this breaks when you type "1.", + cast removes the decimal. set resets inputs value before next key stroke
  const initialDraftMinutes = formData.draft_time_per_user_in_seconds ? (formData.draft_time_per_user_in_seconds / 60).toFixed(2) : '';
  const [draftMinutes, setDraftMinutes] = useState<string>(initialDraftMinutes);

  const [triggerValidation, setTriggerValidation] = useState(false);

  // The chosen mode's window for this sport, which is what the date inputs are bounded by. These
  // used to be one hardcoded cbb range, harmless while the page was cbb only -- opening the
  // surface to every sport made it refuse a cfb league any start before november.
  const selected_mode = FantasyMode.getModeByTerminologyID(formData.fantasy_group_type_terminology_id);
  const season_window = FantasyMode.getSeasonWindow(selected_mode, organization_id, season);

  const seasonOpens = season_window ? season_window.opens : `${season - 1}-11-01`;
  const maxDate = season_window ? season_window.closes : `${season}-04-10`;
  // part way into a season seasonOpens is already past, and a past date fails validation
  const nowFormatted = Dates.format(Dates.parse(null), 'Y-m-d H:i:s');
  const minDate = nowFormatted > seasonOpens ? nowFormatted : seasonOpens;

  const payoutOptions = Object.values(fantasy_payout_rules)
    .sort((a, b) => {
      return a.ordinal - b.ordinal;
    })
    .map((r) => {
      return { label: r.name, value: r.fantasy_payout_rule_id };
    });


  /**
   * The end of the chosen day, not its midnight.
   *
   * These columns hold utc and the schedule is eastern, so midnight utc is the evening before --
   * the slate generator takes its last eligible date from this instant, and a league ending on the
   * 15th was losing the 15th.
   */
  const endOfDay = (value: string | Date): string => {
    return `${Dates.format(Dates.parse(value), 'Y-m-d', true)} 23:59:59`;
  };

  const onChange = <K extends keyof FantasyGroupForm>(column: K, value: FantasyGroupForm[K]) => {
    setFormData((prev) => ({
      ...prev,
      [column]: value,
    }));
  };


  // Only the modes this sport can host. The terminology table lists every mode regardless of
  // sport, so offering it raw let someone start an nba bracket -- which fails on brackets.ts
  // having no season for it -- or a draft on a sport with no player statistics.
  const allowed_terminology_ids = FantasyMode.getModesForOrganization(organization_id).map((row) => row.terminology_id);
  const mode_options = HelperGeneral.getTerminologyOptions('fantasy_group_type')
    .filter((row) => allowed_terminology_ids.includes(String(row.value)));

  const stepBasicInfo = {
    title: 'League setup',
    id: 'basic',
    isValid: () => {
      const errors = basicInputHandler.getErrors();

      if (errors.length) {
        return false;
      }

      // In theory this SHOULD NOT be needed anymore, the inputs as all the control now! :)
      // if (
      //   !formData.fantasy_group_type_terminology_id ||
      //   !formData.name
      // ) {
      // return false;
      // }

      return true;
    },
    content: (
      <>
        <Typography type = 'body1' style = {{ color: theme.text.secondary }}>Just need a few details about this league...we will guide you through setting it up!</Typography>
        <div style={{ marginBottom: 20, marginTop: 10 }}>
          <MultiPicker
            inputHandler = {basicInputHandler}
            label='What type of league is this?'
            onChange={(val) => onChange('fantasy_group_type_terminology_id', val as string)}
            required
            options={mode_options}
            selected={formData.fantasy_group_type_terminology_id ? [formData.fantasy_group_type_terminology_id] : []}
            isRadio
            triggerValidation={triggerValidation}
          />
        </div>
        <div style={{ marginBottom: 20 }}>
          <TextInput
            inputHandler = {basicInputHandler}
            label = 'What is the name of the league?'
            placeholder='League name'
            onChange={(val) => onChange('name', val as string)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                Kontororu.dispatchEvent(new CustomEvent('next'));
              }
            }}
            maxLength={255}
            value={formData.name}
            required
            triggerValidation={triggerValidation}
          />
        </div>
      </>
    ),
  };

  const stepDraft = {
    title: 'Draft Configuration',
    id: 'draft',
    // Logic: If draft type is selected, and if it's the specific draft type that requires date/time, ensure those are filled
    isValid: () => {
      const errors = draftInputHandler.getErrors();

      if (errors.length) {
        return false;
      }

      if (
        !formData.draft_type_terminology_id ||
        !formData.draft_scoring_terminology_id ||
        !formData.start_date ||
        !formData.end_date
      ) {
        return false;
      }

      if (
        formData.start_date &&
        formData.end_date &&
        formData.start_date > formData.end_date
      ) {
        setErrorModalMessage('League start date can not be after end date.');
        return false;
      }

      const now = new Date().getTime();

      if (
        formData.start_date &&
        Dates.parse(formData.start_date, true).getTime() < now
      ) {
        setErrorModalMessage('Start can not be in the past');
        return false;
      }

      if (
        formData.draft_start_datetime &&
        Dates.parse(formData.draft_start_datetime, true).getTime() < now
      ) {
        setErrorModalMessage('Draft start can not be in the past');
        return false;
      }

      return true;
    },
    onBack: () => {
      setFormData((prev) => ({
        ...prev,
        draft_type_terminology_id: initialFormData.draft_type_terminology_id,
        draft_time_per_user_in_seconds: initialFormData.draft_time_per_user_in_seconds,
        draft_scoring_terminology_id: initialFormData.draft_scoring_terminology_id,
        start_date: initialFormData.start_date,
        end_date: initialFormData.end_date,
        draft_start_datetime: initialFormData.draft_start_datetime,
      }));
      setDraftMinutes(initialDraftMinutes);
      setSwapForm(EMPTY_SWAP_FORM);
    },
    content: (
      <>
        <div style={{ marginBottom: 20 }}>
          <MultiPicker
            inputHandler={draftInputHandler}
            label='How will the player draft work?'
            onChange={(val) => {
              onChange('draft_type_terminology_id', val as string);
              onChange('draft_start_datetime', initialFormData.draft_start_datetime);
              setDraftMinutes(initialDraftMinutes);
            }}
            required
            options={HelperGeneral.getTerminologyOptions('draft_type')}
            selected={formData.draft_type_terminology_id ? [formData.draft_type_terminology_id] : []}
            isRadio
            triggerValidation={triggerValidation}
          />
          {formData.draft_type_terminology_id && formData.draft_type_terminology_id in terminology ? (
            <div style = {{ display: 'flex', alignItems: 'center' }}>
              <InfoIcon style = {{ color: theme.info.main, marginRight: 10, fontSize: 24 }} />
              <Typography type='caption' style={{ color: theme.text.secondary }}>{terminology[formData.draft_type_terminology_id].description}</Typography>
            </div>
          ) : ''}
        </div>

        <div style={{ marginBottom: 20 }}>
          <Columns numberOfColumns={2}>
            <div>
              <DateInput
                inputHandler={draftInputHandler}
                required
                label = 'When does the draft start?'
                placeholder='Draft start date and time'
                onChange={(val) => {
                  onChange('draft_start_datetime', val ? Dates.format(Dates.parse(val), 'Y-m-d H:i:s', true) : null);
                }}
                triggerValidation={triggerValidation}
                value = {formData.draft_start_datetime ? Dates.format(Dates.parse(formData.draft_start_datetime, true), 'Y-m-d H:i:s') : undefined}
                minDate = {Dates.format(Dates.add(Dates.parse(null), 30, 'minutes'), 'Y-m-d H:i:s')}
                maxDate = {formData.start_date ? Dates.format(Dates.subtract(Dates.parse(formData.start_date, true), 6, 'hours'), 'Y-m-d H:i:s') : undefined}
                enableTime
              />
            </div>
            {
              formData.draft_type_terminology_id !== TERMINOLOGY_ID.DRAFT_TYPE.FREE_FOR_ALL ?
                <div>
                  <TextInput
                    inputHandler={draftInputHandler}
                    required
                    label = 'How many minutes does each person have to draft?'
                    placeholder='Draft time (minutes)'
                    onChange={(val) => setDraftMinutes(val as string)}
                    triggerValidation={triggerValidation}
                    formatter={'number'}
                    value = {draftMinutes}
                    min={0.25}
                    max={60}
                  />
                </div>
                : ''
            }
          </Columns>
        </div>

        <div style={{ marginBottom: 20 }}>
          <MultiPicker
            inputHandler={draftInputHandler}
            label='How will scoring work?'
            onChange={(val) => onChange('draft_scoring_terminology_id', val as string)}
            required
            options={HelperGeneral.getTerminologyOptions('draft_scoring')}
            selected={formData.draft_scoring_terminology_id ? [formData.draft_scoring_terminology_id] : []}
            isRadio
            triggerValidation={triggerValidation}
          />
          {formData.draft_scoring_terminology_id && formData.draft_scoring_terminology_id in terminology ? (
            <div style = {{ display: 'flex', alignItems: 'center', marginTop: 10 }}>
              <InfoIcon style = {{ color: theme.info.main, marginRight: 10 }} />
              <Typography type='caption' style={{ color: theme.text.secondary }}>{terminology[formData.draft_scoring_terminology_id].description}</Typography>
            </div>
          ) : ''}
        </div>

        <div style={{ marginBottom: 20 }}>
          <Columns>
            <DateInput
              inputHandler={draftInputHandler}
              required
              label = 'When does the league start?'
              placeholder='Start date'
              onChange={(val) => onChange('start_date', val ? Dates.format(Dates.parse(val), 'Y-m-d H:i:s', true) : null)}
              triggerValidation={triggerValidation}
              value = {formData.start_date ? Dates.format(Dates.parse(formData.start_date, true), 'Y-m-d H:i:s') : undefined}
              minDate = {minDate}
              maxDate = {maxDate}
              enableTime
              />
            <DateInput
              inputHandler={draftInputHandler}
              required
              label = 'When does the league end?'
              placeholder='End date'
              triggerValidation={triggerValidation}
              minDate = {minDate}
              maxDate = {maxDate}
              onChange={(val) => {
                onChange('end_date', val ? endOfDay(val) : null);
              }}
              value = {formData.end_date ? Dates.format(Dates.parse(formData.end_date, true), 'Y-m-d H:i:s') : undefined}
              enableTime
            />
          </Columns>
          <div style = {{ display: 'flex', alignItems: 'center' }}>
            <InfoIcon style = {{ color: theme.info.main, marginRight: 10 }} />
            <Typography type='caption' style={{ color: theme.text.secondary, lineHeight: 'initial' }}>Scoring will begin on this date and conclude at the end date. Final results will be available the next day after end.</Typography>
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <SwapSettings
            form = {swapForm}
            onChange = {setSwapForm}
            end_date = {formData.end_date}
            inputHandler = {draftInputHandler}
            triggerValidation = {triggerValidation}
          />
        </div>
      </>
    ),
  };

  const stepSurvivor = {
    title: 'Survivor Configuration',
    id: 'survivor',
    isValid: () => {
      const errors = survivorInputHandler.getErrors();

      if (errors.length) {
        return false;
      }

      if (
        !formData.fantasy_slate_type_terminology_id ||
        !formData.start_date ||
        !formData.end_date
      ) {
        return false;
      }

      if (formData.start_date > formData.end_date) {
        setErrorModalMessage('League start date can not be after end date.');
        return false;
      }

      return true;
    },
    content: (
      <div>
        <div style={{ marginBottom: 20 }}>
          <MultiPicker
            inputHandler={survivorInputHandler}
            required
            label = 'How often is a selection due?'
            onChange={(val) => onChange('fantasy_slate_type_terminology_id', val as string)}
            options={HelperGeneral.getTerminologyOptions('fantasy_slate_type')}
            selected={formData.fantasy_slate_type_terminology_id ? [formData.fantasy_slate_type_terminology_id] : []}
            isRadio
            triggerValidation={triggerValidation}
          />
          <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
            Daily suits a sport that plays most nights. Weekly gathers a whole week into one deadline.
          </Typography>
        </div>
        <Columns numberOfColumns={2}>
          <div>
            <DateInput
              inputHandler={survivorInputHandler}
              required
              label = 'When does it start?'
              placeholder='Start date'
              onChange={(val) => {
                onChange('start_date', val ? Dates.format(Dates.parse(val), 'Y-m-d H:i:s', true) : null);
              }}
              triggerValidation={triggerValidation}
              value = {formData.start_date ? Dates.format(Dates.parse(formData.start_date, true), 'Y-m-d') : undefined}
              minDate = {seasonOpens}
              maxDate = {maxDate}
            />
          </div>
          <div>
            <DateInput
              inputHandler={survivorInputHandler}
              required
              label = 'When does it end?'
              placeholder='End date'
              onChange={(val) => {
                onChange('end_date', val ? endOfDay(val) : null);
              }}
              triggerValidation={triggerValidation}
              value = {formData.end_date ? Dates.format(Dates.parse(formData.end_date, true), 'Y-m-d') : undefined}
              minDate = {formData.start_date ? Dates.format(Dates.parse(formData.start_date, true), 'Y-m-d') : seasonOpens}
              maxDate = {maxDate}
            />
          </div>
        </Columns>
        <div style={{ marginBottom: 20 }}>
          <TextInput
            inputHandler={survivorInputHandler}
            label = 'How many second chances does an entry get?'
            placeholder='Revivals'
            onChange={(val) => onChange('survivor_revivals', val === '' ? 0 : +val)}
            triggerValidation={triggerValidation}
            formatter={'number'}
            value = {String(formData.survivor_revivals ?? 0)}
            min={0}
            max={10}
          />
          <Typography type = 'caption' style = {{ color: theme.text.secondary }}>
            A revival lets an entry survive one wrong selection. Zero makes the first one fatal.
          </Typography>
        </div>
      </div>
    ),
  };

  const stepPeople = {
    title: 'Participants & Capacity',
    id: 'schedule',
    isValid: () => {
      const errors = peopleInputHandler.getErrors();

      if (errors.length) {
        return false;
      }

      if (!formData.entries_per_user || +formData.entries_per_user < 1) {
        return false;
      }

      if (formData.cap && !formData.entries) {
        return false;
      }

      return true;
    },
    onBack: () => {
      setFormData((prev) => ({
        ...prev,
        open_invites: initialFormData.open_invites,
        private: initialFormData.private,
        entries: initialFormData.entries,
        entries_per_user: initialFormData.entries_per_user,
      }));
    },
    content: (
      <>
        <div style={{ marginBottom: 20 }}>
          <Columns>
          <div>
            <Typography type='caption' style={{ color: theme.text.secondary }}>Is the group publically available?</Typography>
            <Switch
              label="Public"
              labelPlacement='start'
              value={!formData.private}
              onChange={(val) => onChange('private', +!val)}
            />
          </div>
            {
              formData.private ?
              <div>
                <Typography type='caption' style={{ color: theme.text.secondary }}>Can anyone invite other people?</Typography>
                <Switch
                  label="Open invite"
                  labelPlacement='start'
                  value={Boolean(formData.open_invites)}
                  onChange={(val) => onChange('open_invites', +val)}
                />
              </div>
                : ''
            }
          </Columns>
        </div>

        <div style={{ display: 'flex', marginBottom: 20 }}>
          <Columns breakPoint={425} numberOfColumns={2}>
            <div style={{ alignContent: 'end' }}>
              <TextInput
                inputHandler={peopleInputHandler}
                label='Entries per user?'
                placeholder='Max entries per user'
                onChange={(val) => onChange('entries_per_user', val)}
                formatter='number'
                value={formData.entries_per_user}
                required
                triggerValidation={triggerValidation}
                min = {1}
              />
            </div>
          </Columns>
        </div>

        <div style={{ maxWidth: 320, marginBottom: 20 }}>
          <Switch
            label="Is there a limit to # of participants?"
            labelPlacement='start'
            value={Boolean(formData.cap)}
            onChange={(val) => onChange('cap', +val)}
          />
        </div>
        {
          formData.cap ?
          <Columns breakPoint={425} numberOfColumns={2}>
            <div style={{ alignContent: 'end' }}>
              <TextInput
                inputHandler={peopleInputHandler}
                label = 'How many people can join?'
                placeholder='# of Entries'
                onChange={(val) => onChange('entries', +val)}
                required
                triggerValidation={triggerValidation}
                formatter='number'
                value = {formData.entries || undefined}
                min={1}
              />
            </div>
          </Columns>

            : ''
        }

      </>
    ),
  };


  const stepFinancials = {
    title: 'Fees & Payouts',
    id: 'financials',
    isValid: () => {
      const errors = financialInputHandler.getErrors();

      if (errors.length) {
        return false;
      }

      if (
        !formData.free &&
        (
          !formData.entry_fee ||
          !formData.fantasy_payout_rule_id
        )
      ) {
        return false;
      }

      if (
        formData.entry_fee &&
        (
          +formData.entry_fee < 5 ||
          +formData.entry_fee > 1000
        )
      ) {
        return false;
      }

      return true;
    },
    onBack: () => {
      setFormData((prev) => ({
        ...prev,
        free: initialFormData.free,
        entry_fee: initialFormData.entry_fee,
        fantasy_payout_rule_id: initialFormData.fantasy_payout_rule_id,
      }));
    },
    content: (
      <>
        <Typography type='caption' style={{ color: theme.text.secondary }}>Does the group have an entry fee?</Typography>
        <div style={{ maxWidth: 150, marginBottom: 20 }}>
          <Switch
            label="Entry fee"
            labelPlacement='start'
            value={!formData.free}
            onChange={(val) => onChange('free', +!val)}
          />
        </div>
        {!formData.free && (
          <div style={{ display: 'flex', marginBottom: 20 }}>
            <Columns breakPoint={500}>
              <div>
                <TextInput
                  inputHandler={financialInputHandler}
                  label = 'How much is the entry fee?'
                  placeholder='$ Entry fee'
                  onChange={(val) => onChange('entry_fee', +val)}
                  required
                  formatter={'money'}
                  triggerValidation={triggerValidation}
                  value = {formData.entry_fee || undefined}
                  min = {5}
                  max = {1000}
                />
              </div>
              <div>
                <Select
                  inputHandler = {financialInputHandler}
                  label = 'Payout distribution?'
                  placeholder="Payout structure"
                  options={payoutOptions}
                  required
                  value={formData.fantasy_payout_rule_id}
                  onChange={(val) => onChange('fantasy_payout_rule_id', val as string)}
                  variant="outlined"
                  triggerValidation={triggerValidation}
                />
              </div>
            </Columns>
          </div>
        )}
      </>
    ),
  };


  const handleSave = () => {
    if (isSaving || loading) {
      return;
    }

    // A copy, because formData starts out as the frozen initialFormData - assigning to it is a
    // strict mode TypeError until something has called setFormData.
    const payload = { ...formData, ...getSwapArguments(swapForm) };

    // manually convert the draft seconds here
    if (
      payload.fantasy_group_type_terminology_id === TERMINOLOGY_ID.FANTASY_GROUP_TYPE.DRAFT &&
      payload.draft_type_terminology_id !== TERMINOLOGY_ID.DRAFT_TYPE.FREE_FOR_ALL
    ) {
      payload.draft_time_per_user_in_seconds = +(+draftMinutes * 60).toFixed(2);
    }


    dispatch(setLoading(true));
    setIsSaving(true);

    useClientAPI({
      class: 'fantasy_group',
      function: 'createGroup',
      arguments: payload,
    }).then((response) => {
      if (response && response.error) {
        dispatch(setLoading(false));
        setIsSaving(false);
        setErrorModalMessage(response.error);
        return;
      }

      navigation.fantasy_group(`/fantasy_group/${response.fantasy_group_id}`, null, false);
    }).catch((e) => {
      console.log(e);
      dispatch(setLoading(false));
      setIsSaving(false);
      // a raw Error here renders as "Objects are not valid as a React child"
      setErrorModalMessage(e instanceof Error ? e.message : 'Could not create the league, please try again.');
    });
  };


  // The mode's own configuration step, if it has one. Not memoized: a useMemo here has to list
  // every input it closes over, and a missed dependency stops the step's inputs updating.
  const mode_steps = {
    draft: stepDraft,
    survivor: stepSurvivor,
    bracket: null,
  };

  const mode = FantasyMode.getModeByTerminologyID(formData.fantasy_group_type_terminology_id);
  const mode_step = mode ? mode_steps[mode.code] : null;

  const steps = [stepBasicInfo];

  if (mode_step) {
    steps.push(mode_step);
  }

  steps.push(stepPeople);
  steps.push(stepFinancials);



  return (
    <Contents>
      <Wizard
        steps={steps}
        validationTrigger = {setTriggerValidation}
        onSave={handleSave}
        saveButtonText = 'Create League'
        showProgress
      />
      <ErrorModal
        open = {errorModalMessage !== null}
        message = {errorModalMessage || 'Error'}
        confirm={() => {
          setErrorModalMessage(null);
        }}
      />
    </Contents>
  );
};

export { Client, ClientSkeleton };
