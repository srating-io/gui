'use client';

import { getNavHeaderHeight, getSubNavHeaderHeight } from '@/components/generic/Game/NavBar';
import { footerNavigationHeight } from '@/components/generic/FooterNavigation';
import { headerBarHeight } from '@/components/generic/Header';
import { useState } from 'react';
import Chip from '@/components/generic/Chip';
import { LinearProgress, Typography, useTheme } from '@esmalley/react-material-ui';
import { Basketball, GameStint, General } from '@srating-io/types';
import { StintData } from '@/components/helpers/Stint';
import Stints from '@/components/generic/Game/Contents/Playbyplay/Stints';

/**
 * The main wrapper div for all the contents
 */
const Contents = ({ children }): React.JSX.Element => {
  return (
    <div style = {{ padding: 20 }}>
      {children}
    </div>
  );
};


const ClientSkeleton = () => {
  const theme = useTheme();
  const paddingTop = getNavHeaderHeight() + getSubNavHeaderHeight();

  const heightToRemove = paddingTop + footerNavigationHeight + headerBarHeight + 120;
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

const Client = (
  { game, play_by_plays, stint_data /* tag */ }:
  { game: General.Game; play_by_plays: Basketball.PlaybyPlays; stint_data: GameStint.readGameResults | null },
) => {
  const theme = useTheme();
  const [view, setView] = useState<'plays' | 'stints'>('plays');
  const rows: Basketball.PlaybyPlays = play_by_plays || {};

  const sortedPBP: Basketball.PlaybyPlay[] = Object.values(rows).sort((a, b) => {
    return +a.order > +b.order ? -1 : 1;
  });

  // an incomplete game has status rows but no stints, and still gets the view so it can say why
  const stints: StintData | null = stint_data && !('error' in stint_data) && (stint_data.stints.length || stint_data.statuses.length) ? stint_data : null;

  return (
    <Contents>
      {stints ? (
        <div style = {{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
          <Chip style = {{ margin: '0px 5px' }} title = 'Plays' value = 'plays' filled = {view === 'plays'} onClick = {() => setView('plays')} />
          <Chip style = {{ margin: '0px 5px' }} title = {stints.stints.length ? 'Stints' : 'Stints (incomplete)'} value = 'stints' filled = {view === 'stints'} onClick = {() => setView('stints')} />
        </div>
      ) : ''}
      {stints && view === 'stints' ? <Stints game = {game} data = {stints} /> : ''}
      {view === 'plays' &&
        sortedPBP.map((play_by_play) => {
          return (
            <div key = {play_by_play.play_by_play_id} style = {{ margin: '5px 0px' }}>
              <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{play_by_play.current_period}H {play_by_play.away_score}-{play_by_play.home_score} {play_by_play.clock}</Typography>
              <Typography type = 'body1'>{play_by_play.description}</Typography>
            </div>
          );
        })
      }
      {view === 'plays' && play_by_plays !== null && sortedPBP.length === 0 ? <Typography style = {{ textAlign: 'center', margin: '10px 0px' }} type = 'h5'>No play by play data yet...</Typography> : ''}
    </Contents>
  );
};

export { Client, ClientSkeleton };
