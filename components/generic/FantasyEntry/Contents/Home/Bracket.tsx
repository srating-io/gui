'use client';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import FantasyGroup from '@/components/helpers/FantasyGroup';
import Organization from '@/components/helpers/Organization';
import { useClientAPI } from '@/components/clientAPI';
import { setDataKey } from '@/redux/features/fantasy_entry-slice';
import { BracketContext } from '@/components/generic/Bracket/context';
import Layout from '@/components/generic/Bracket/Layout';
import { Dates, Objector, toast } from '@esmalley/ts-utils';
import { Typography, useTheme } from '@esmalley/react-material-ui';
import { Fantasy } from '@srating-io/types';

/**
 * A fantasy entry's bracket: the shared layout, plus who may pick and how a pick is saved.
 */
const Bracket = () => {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const fantasy_bracket_slots = useAppSelector((state) => state.fantasyEntryReducer.fantasy_bracket_slots);
  const fantasy_entry = useAppSelector((state) => state.fantasyEntryReducer.fantasy_entry);
  const fantasy_group = useAppSelector((state) => state.fantasyEntryReducer.fantasy_group);
  const bracket_teams = useAppSelector((state) => state.fantasyEntryReducer.bracket_teams);
  const teams = useAppSelector((state) => state.fantasyEntryReducer.teams);
  const games = useAppSelector((state) => state.fantasyEntryReducer.games);
  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const user = useAppSelector((state) => state.userReducer.user);

  const slot_values = Object.values(fantasy_bracket_slots);
  const picked_slot_count = slot_values.filter((slot) => !!slot.picked_winner_team_id).length;

  const updateInternalObjects = (fantasy_bracket_slot: Fantasy.FantasyBracketSlot, team_id: string | null) => {
    const data = Objector.deepClone(fantasy_bracket_slots);
    const this_fantasy_bracket_slot = data[fantasy_bracket_slot.fantasy_bracket_slot_id];
    const child_fantasy_bracket_slot = data[fantasy_bracket_slot.child_fantasy_bracket_slot_id];

    if (child_fantasy_bracket_slot && child_fantasy_bracket_slot.fantasy_bracket_slot_id) {
      const which = child_fantasy_bracket_slot.first_parent_fantasy_bracket_slot_id === fantasy_bracket_slot.fantasy_bracket_slot_id ? 'first' : 'second';
      const column = `picked_${which}_team_id`;

      let replacement_team_id = null;
      if (
        child_fantasy_bracket_slot[column] &&
        child_fantasy_bracket_slot[column] !== team_id
      ) {
        replacement_team_id = child_fantasy_bracket_slot[column];
      }

      child_fantasy_bracket_slot[column] = team_id;

      // check all the other children if this was picked, since it was replacement it doesnt make sense
      if (replacement_team_id) {
        const replace_children = (row) => {
          if (row && row.child_fantasy_bracket_slot_id) {
            const next_child = data[row.child_fantasy_bracket_slot_id];
            const which = next_child && next_child.first_parent_fantasy_bracket_slot_id === row.fantasy_bracket_slot_id ? 'first' : 'second';
            const column = `picked_${which}_team_id`;
            if (
              next_child &&
              next_child.fantasy_bracket_slot_id &&
              next_child[column] === replacement_team_id
            ) {
              next_child[column] = null;
              replace_children(next_child);
            }
          }
        };

        replace_children(child_fantasy_bracket_slot);
      }
    }

    this_fantasy_bracket_slot.picked_winner_team_id = team_id;
    dispatch(setDataKey({ key: 'fantasy_bracket_slots', value: data }));
  };

  const handlePick = (fantasy_bracket_slot: Fantasy.FantasyBracketSlot, team_id: string | null) => {
    // kept so a refused pick can be rolled back rather than left on screen as if it had saved
    const previous_fantasy_bracket_slots = fantasy_bracket_slots;

    updateInternalObjects(fantasy_bracket_slot, team_id);

    useClientAPI({
      class: 'fantasy_bracket_slot',
      function: 'pick',
      arguments: {
        fantasy_bracket_slot_id: fantasy_bracket_slot.fantasy_bracket_slot_id,
        team_id,
      },
    })
      .then((data) => {
        // The optimistic update used to stand whatever the server said - the bail out was
        // commented out and the returned slots were discarded - so a bracket could quietly stop
        // matching the one that gets scored.
        if (!data || data.error) {
          dispatch(setDataKey({ key: 'fantasy_bracket_slots', value: previous_fantasy_bracket_slots }));
          toast.error(data?.error || 'Could not save that pick, please try again.');
          return;
        }

        // pick() returns every slot it changed, children it had to clear included
        if (data.fantasy_bracket_slots) {
          dispatch(setDataKey({ key: 'fantasy_bracket_slots', value: Objector.extender({}, previous_fantasy_bracket_slots, data.fantasy_bracket_slots) }));
        }
      })
      .catch((err) => {
        console.log(err);
        dispatch(setDataKey({ key: 'fantasy_bracket_slots', value: previous_fantasy_bracket_slots }));
        toast.error('Could not save that pick, please try again.');
      });
  };

  // The cutoff used to rest entirely on flags a handler sets, so an outage left a bracket editable
  // after tip off. The server checks start_date too; this keeps the ui honest about it.
  const hasStarted = !!(
    fantasy_group.started ||
    (fantasy_group.start_date && Dates.parse(fantasy_group.start_date, true).getTime() <= Date.now())
  );

  const canPick = (fantasy_bracket_slot: Fantasy.FantasyBracketSlot): boolean => !!(
    !hasStarted &&
    fantasy_group.locked === 0 &&
    fantasy_bracket_slot.locked === 0 &&
    (
      (
        fantasy_bracket_slot.round === 1 &&
        fantasy_bracket_slot.actual_first_team_id &&
        fantasy_bracket_slot.actual_second_team_id
      ) ||
      (
        fantasy_bracket_slot.round > 1 &&
        (
          fantasy_bracket_slot.picked_first_team_id ||
          fantasy_bracket_slot.picked_second_team_id
        )
      )
    ) &&
    user &&
    user.user_id === fantasy_entry.user_id
  );

  // With no slots the layout still drew every region heading over a grid of empty boxes, which is
  // exactly what a bracket group looks like before the api has built it.
  if (!slot_values.length) {
    return (
      <div style = {{ padding: 40, textAlign: 'center' }}>
        <Typography type = 'h6'>This bracket is not ready yet</Typography>
        <Typography type = 'body1' style = {{ color: theme.text.secondary }}>
          The games are set once the tournament field is announced. Check back then to make your picks.
        </Typography>
      </div>
    );
  }

  return (
    <BracketContext.Provider
      value = {{
        fantasy_bracket_slots,
        bracket_teams,
        teams,
        games,
        path: Organization.getPath({ organizations, organization_id: fantasy_group.organization_id }),
        canOpenGames: !!fantasy_group.started,
        playInRoundName: new FantasyGroup({ fantasy_group }).getPlayInRoundName(),
        canSelect: canPick,
        onSelect: handlePick,
      }}
    >
      <Layout title = {fantasy_entry.name} subtitle = {`${picked_slot_count} of ${slot_values.length} picked`} />
    </BracketContext.Provider>
  );
};

export default Bracket;
