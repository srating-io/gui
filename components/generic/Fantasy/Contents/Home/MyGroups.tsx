'use client';

import SentimentVeryDissatisfiedIcon from '@esmalley/react-material-icons/SentimentVeryDissatisfied';
import { useState } from 'react';
import { useNavigation } from '@/components/hooks/useNavigation';
import Blank from '@/components/generic/Blank';
import FantasyHome from '@/components/helpers/FantasyHome';
import { Button, Paper, Tile, Typography, useTheme } from '@esmalley/react-material-ui';
import { Fantasy } from '@srating-io/types';
import FantasyMode from '@/components/helpers/FantasyMode';
import { getModeColor, getModeIcon } from './modeIcons';

const MyGroups = (
  {
    fantasy_groups,
    getEntryCount,
  }:
  {
    fantasy_groups: Fantasy.FantasyGroups;
    getEntryCount: (fantasy_group_id: string) => number;
  },
) => {
  const theme = useTheme();
  const navigation = useNavigation();
  const initialLimit = 10;
  const [limit, setLimit] = useState(initialLimit);
  // const [viewFinished, setViewFinished] = useState(false);

  const active: Fantasy.FantasyGroups = {};
  const future: Fantasy.FantasyGroups = {};
  const finished: Fantasy.FantasyGroups = {};

  for (const fantasy_group_id in fantasy_groups) {
    const row = fantasy_groups[fantasy_group_id];

    if (row.finished) {
      finished[fantasy_group_id] = row;
    } else if (row.started) {
      active[fantasy_group_id] = row;
    } else {
      future[fantasy_group_id] = row;
    }
  }


  const handleTileClick = (e, fantasy_group_id) => {
    navigation.fantasy_group(`/fantasy_group/${fantasy_group_id}`);
  };

  const getRows = (rows: Fantasy.FantasyGroups) => {
    return Object.values(rows).map((row, index) => {
      // `>` rendered one row more than the limit
      if (index >= limit) {
        return null;
      }
      let secondary = row.start_date ? `Starts ${FantasyHome.formatDay(row.start_date)}` : 'Start date not set';

      if (row.finished && row.end_date) {
        secondary = `Ended ${FantasyHome.formatDay(row.end_date)}`;
      } else if (row.started && row.end_date) {
        secondary = `Ends ${FantasyHome.formatDay(row.end_date)}`;
      }

      const mode = FantasyMode.getMode(row);
      const Icon = getModeIcon(mode?.code);
      const entryCount = getEntryCount(row.fantasy_group_id);
      const entryNoun = entryCount === 1 ? (mode?.entryNoun || 'entry') : (mode?.entryNounPlural || 'entries');
      const prefix = [mode?.label, `${entryCount} ${entryNoun}`].filter((part) => !!part).join(' · ');

      return (
        <Tile
          key = {row.fantasy_group_id}
          icon={<Icon style = {{ color: getModeColor(theme, mode?.code), fontSize: 24 }} />}
          primary={row.name}
          secondary={`${prefix} · ${secondary}`}
          buttons = {[
            <Button key = {`view- ${row.fantasy_group_id}`} title = 'View' value = {row.fantasy_group_id} ink onClick={handleTileClick} />,
          ]}
        />
      );
    }).filter((r) => r !== null);
  };

  const getSection = (rows_, emptyText: string) => {
    // counted from the source, not the truncated list - "View all (11)" for 50 leagues otherwise
    const total = Object.keys(rows_).length;
    const rows = getRows(rows_);

    if (!rows || !rows.length) {
      return (
        <Blank
          icon = {<SentimentVeryDissatisfiedIcon style = {{ fontSize: 24 }} />}
          text = {emptyText}
        />
      );
    }

    const buttons: React.JSX.Element[] = [];

    if (total > limit) {
      buttons.push(
        <Button
          key = {'view-all'}
          value = 'view-all'
          title = {`View all (${total})`}
          ink
          onClick={() => setLimit(Infinity)}
        />,
      );
    } else if (limit === Infinity) {
      buttons.push(
        <Button
          key = {'hide-extra'}
          value = 'hide-extra'
          title = {'Show less'}
          ink
          onClick={() => setLimit(initialLimit)}
        />,
      );
    }

    return (
      <div>
        {rows}
        <div style = {{ textAlign: 'right' }}>{buttons}</div>
      </div>
    );
  };


  const getContents = () => {
    // The sections used to share one "Not in any leagues!", so the Active heading said it even
    // when there were upcoming ones right below.
    if (!Object.keys(fantasy_groups).length) {
      return (
        <Blank
          icon = {<SentimentVeryDissatisfiedIcon style = {{ fontSize: 24 }} />}
          text = 'Not in any leagues!'
        />
      );
    }

    const contents: React.JSX.Element[] = [];

    contents.push(
      <div key = 'active'>
        <Typography type = 'subtitle1' style = {{ color: theme.text.secondary }}>Active leagues</Typography>
        {getSection(active, 'No active leagues right now')}
      </div>,
    );

    if (Object.keys(future).length) {
      contents.push(
        <div key = 'future'>
          <Typography type = 'subtitle1' style = {{ color: theme.text.secondary }}>Upcoming leagues</Typography>
          {getSection(future, 'No upcoming leagues')}
        </div>,
      );
    }

    if (Object.keys(finished).length) {
      contents.push(
        <div key = 'finished'>
          <Typography type = 'subtitle1' style = {{ color: theme.text.secondary }}>Finished leagues</Typography>
          {getSection(finished, 'No finished leagues')}
        </div>,
      );
    }


    return contents;
  };


  return (
    <div>
      <Typography type = 'h6'>My fantasy leagues</Typography>
      <Paper style={{ padding: 16 }}>
        {getContents()}
      </Paper>
    </div>
  );
};

export default MyGroups;
