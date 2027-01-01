'use client';

import { useEffect, useState } from 'react';

import HelperTeam from '@/components/helpers/Team';
import Url from '@/components/helpers/Url';
import Organization from '@/components/helpers/Organization';
import General from '@/components/helpers/General';
import { getBreakPoint } from '@/components/generic/Compare/Header/ClientWrapper';
import TeamPicker from './TeamPicker';
import useCompareURL from '../useCompareURL';
import useSelection, { CompareSelection } from '../useSelection';
import { useAppSelector } from '@/redux/hooks';
import { useNavigation } from '@/components/hooks/useNavigation';
import EditIcon from '@esmalley/react-material-icons/Edit';
import HighlightOffIcon from '@esmalley/react-material-icons/HighlightOff';
import SwapHorizIcon from '@esmalley/react-material-icons/SwapHoriz';
import { Color } from '@esmalley/ts-utils';
import { IconButton, Skeleton, Typography, Tooltip, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';

type Side = 'home' | 'away';

const ellipsis: React.CSSProperties = { whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' };

/**
 * `initial` is what the server loaded. The store is only seeded once the page is in the browser, so
 * it stands in until then, and the first paint has the teams rather than two empty searches.
 */
const Client = (
  { organization_id, division_id, initial }:
  { organization_id: string; division_id: string; initial: CompareSelection; },
) => {
  const navigation = useNavigation();
  const theme = useTheme();
  const updateURL = useCompareURL();
  const { width } = useWindowDimensions();
  const narrow = width < getBreakPoint();

  // the side whose team is being changed
  const [editing, setEditing] = useState<Side | null>(null);

  const organizations = useAppSelector((state) => state.dictionaryReducer.organization);
  const conferences = useAppSelector((state) => state.dictionaryReducer.conference);
  const displayRank = useAppSelector((state) => state.displayReducer.rank);
  const home_player_id = useAppSelector((state) => state.compareReducer.home_player_id);
  const away_player_id = useAppSelector((state) => state.compareReducer.away_player_id);
  const { home_team_id, away_team_id, season, neutral_site, teams, team_id_x_coach } = useSelection(initial);

  const path = Organization.getPath({ organizations, organization_id });
  const numberOfTeams = Organization.getNumberOfTeams({ organization_id, division_id, season });

  // a back button can change the teams from under an open search
  useEffect(() => {
    setEditing(null);
  }, [home_team_id, away_team_id]);

  const handleSwap = () => {
    updateURL({
      home_team_id: away_team_id,
      away_team_id: home_team_id,
      home_player_id: away_player_id,
      away_player_id: home_player_id,
    });
  };

  const handleRemove = (side: Side) => {
    updateURL(side === 'home' ? { home_team_id: null, home_player_id: null } : { away_team_id: null, away_player_id: null });
  };

  const getLink = (text: string, href: string, onClick: () => void) => (
    <Typography type = 'a' href = {href} onClick = {(e) => { e.preventDefault(); onClick(); }}>{text}</Typography>
  );

  const getTeam = (side: Side, team_id: string) => {
    const team = teams[team_id];
    const teamHelper = new HelperTeam({ team });
    const rank = teamHelper.getRank(displayRank);
    const coach = team_id_x_coach[team_id];
    const conference = team.conference_id ? conferences?.[team.conference_id] : null;
    const isHome = side === 'home';
    const align: React.CSSProperties = { textAlign: isHome ? 'right' : 'left' };

    const teamHref = Url.team({ sport: path, team, slug: team_id, season });
    const coachHref = coach ? Url.coach({ sport: path, coach, slug: coach.coach_id, season }) : '';
    const conferenceHref = conference ? Url.conference({ sport: path, conference, slug: team.conference_id, season }) : '';

    let headerText = isHome ? 'Home' : 'Away';
    if (neutral_site) {
      headerText = 'Neutral';
    }

    const buttonStyle = { width: 28, height: 28 };

    const buttons = (
      <div style = {{ display: 'flex', flexShrink: 0, flexDirection: narrow ? 'column' : 'row' }}>
        <Tooltip onClickRemove text = 'Change team'>
          <IconButton
            aria-label = {`Change ${headerText.toLowerCase()} team`}
            value = {`change-${side}`}
            containerStyle = {buttonStyle}
            onClick = {() => { setEditing(side); }}
            icon = {<EditIcon style = {{ fontSize: 18 }} />}
          />
        </Tooltip>
        <Tooltip onClickRemove text = 'Remove team'>
          <IconButton
            aria-label = {`Remove ${headerText.toLowerCase()} team`}
            value = {`remove-${side}`}
            containerStyle = {buttonStyle}
            onClick = {() => { handleRemove(side); }}
            icon = {<HighlightOffIcon style = {{ fontSize: 18, color: theme.error.main }} />}
          />
        </Tooltip>
      </div>
    );

    return (
      <div style = {{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: isHome ? 'flex-end' : 'flex-start' }}>
        {isHome ? buttons : ''}
        <div style = {{ minWidth: 0 }}>
          <Typography type = 'overline' style = {{ ...align, lineHeight: 'initial', color: theme.text.secondary }}>{headerText}</Typography>
          <Typography type = 'h6' style = {{ ...align, ...ellipsis }}>
            {rank ? <span style = {{ fontSize: 12, verticalAlign: 'super', color: Color.lerpColor(General.getBestColor(), General.getWorstColor(), rank / numberOfTeams) }}>{rank} </span> : ''}
            {getLink(narrow ? teamHelper.getNameShort() : teamHelper.getName(), teamHref, () => { navigation.team(teamHref); })}
            <span style = {{ fontSize: 12, color: theme.text.secondary }}> ({team.stats?.wins || 0}-{team.stats?.losses || 0})</span>
          </Typography>
          <Typography type = 'caption' style = {{ ...align, ...ellipsis, display: 'block', color: theme.text.secondary }}>
            {conference ? getLink(conference.code, conferenceHref, () => { navigation.conference(conferenceHref); }) : ''}
            {conference && coach ? ' | ' : ''}
            {coach ? getLink(`${coach.first_name.charAt(0)}. ${coach.last_name}`, coachHref, () => { navigation.coach(coachHref); }) : ''}
          </Typography>
        </div>
        {isHome ? '' : buttons}
      </div>
    );
  };

  const getSide = (side: Side) => {
    const team_id = side === 'home' ? home_team_id : away_team_id;
    const other_team_id = side === 'home' ? away_team_id : home_team_id;

    if (!team_id || editing === side) {
      return (
        <TeamPicker
          key = {side}
          organization_id = {organization_id}
          division_id = {division_id}
          side = {side}
          other_team_id = {other_team_id}
          onPick = {() => { setEditing(null); }}
          onCancel = {team_id ? () => { setEditing(null); } : undefined}
        />
      );
    }

    if (!teams[team_id]) {
      return <Skeleton style = {{ height: 60, transform: 'initial' }} />;
    }

    return getTeam(side, team_id);
  };

  return (
    <div style = {{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4, padding: '0px 5px', height: 70, maxWidth: 1000, margin: 'auto',
    }}>
      <div style = {{ flex: '1 1 0', minWidth: 0 }}>
        {getSide('away')}
      </div>
      <div style = {{ width: 40, flexShrink: 0 }}>
        {
        home_team_id && away_team_id ?
          <Tooltip onClickRemove text = {'Swap teams'}>
            <IconButton
              aria-label = 'Swap teams'
              value = 'swap-button'
              onClick = {handleSwap}
              icon = {<SwapHorizIcon style = {{ fontSize: 24 }} />}
            />
          </Tooltip>
          : ''
        }
      </div>
      <div style = {{ flex: '1 1 0', minWidth: 0 }}>
        {getSide('home')}
      </div>
    </div>
  );
};

export default Client;
