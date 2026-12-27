'use client';

import { useState } from 'react';
import { Style } from '@esmalley/ts-utils';
import { Chip, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';
import { useBracket } from './context';
import OpeningRound from './OpeningRound';
import RegionTitle from './RegionTitle';
import RoundBanner from './RoundBanner';
import Slot, { Winner } from './Slot';
import useRoundDates from './useRoundDates';

/** The narrowest screen all 8 columns fit on without scrolling sideways. */
const wide_breakpoint = 1300;

// what is left of the screen once the gaps between columns and the page's own padding are taken
const wide_slot_width = 'clamp(130px, calc((100vw - 240px) / 8), 170px)';

/** Four regions around the final four. */
const Wide = ({ title, subtitle }: { title?: string; subtitle?: string; }) => {
  const theme = useTheme();
  const { fantasy_bracket_slots, quadrants, region_x_root_id } = useBracket();
  const round_x_date = useRoundDates();

  const championship = region_x_root_id.National ? fantasy_bracket_slots[region_x_root_id.National] : null;

  const getRegions = (left: string, right: string) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: 5 }}>
      <div style = {{ marginRight: 20 }}>
        <RegionTitle title = {left} />
        <Slot fantasy_bracket_slot_id = {region_x_root_id[left]} />
      </div>
      <div>
        <RegionTitle title = {right} align = 'right' />
        <Slot fantasy_bracket_slot_id = {region_x_root_id[right]} isRightSide />
      </div>
    </div>
  );

  const getFinalFour = (fantasy_bracket_slot_id: string | undefined) => (
    <div style = {{ marginRight: 20 }}>
      <Typography type = 'caption' style = {{ textAlign: 'center' }}>Final Four {round_x_date[5] || ''}</Typography>
      <Slot fantasy_bracket_slot_id = {fantasy_bracket_slot_id} showFeeders = {false} />
    </div>
  );

  return (
    <div style = {{ '--bracket-slot-width': wide_slot_width } as React.CSSProperties}>
      {title ? <Typography type = 'h5' style = {{ textAlign: 'center' }}>{title}</Typography> : ''}
      {subtitle ? <Typography type = 'body2' style = {{ textAlign: 'center', color: theme.text.secondary }}>{subtitle}</Typography> : ''}
      <OpeningRound isLargeScreen = {true} />
      <RoundBanner />
      {getRegions(quadrants.topLeft, quadrants.topRight)}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        {getFinalFour(championship?.first_parent_fantasy_bracket_slot_id)}
        <div style = {{ display: 'inline-block', justifyContent: 'center', margin: '0px 20px' }}>
          <Typography type="h6" style={{ fontWeight: 'bold', textAlign: 'center' }}>NATIONAL CHAMPIONSHIP</Typography>
          {round_x_date[6] ? <Typography type = 'caption' style = {{ textAlign: 'center', color: theme.text.secondary }}>{round_x_date[6]}</Typography> : ''}
          <div style = {{ display: 'flex', justifyContent: 'center' }}>
            <Slot fantasy_bracket_slot_id = {championship?.fantasy_bracket_slot_id} showFeeders = {false} />
          </div>
          {championship?.picked_winner_team_id ? <Winner team_id = {championship.picked_winner_team_id} /> : ''}
        </div>
        {getFinalFour(championship?.second_parent_fantasy_bracket_slot_id)}
      </div>
      {getRegions(quadrants.bottomLeft, quadrants.bottomRight)}
    </div>
  );
};

/** The whole tree from the chosen round on. */
const Narrow = ({ title, showRoundPicker }: { title?: string; showRoundPicker: boolean; }) => {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const { region_x_root_id } = useBracket();
  const [selectedRound, setSelectedRound] = useState(1);

  const rounds = width < 475 ?
    ['R1', 'R2', 'S16', 'E8', 'F4', 'CHAMP'] :
    ['1st Round', '2nd Round', 'Sweet 16', 'Elite 8', 'Final Four', 'Championship'];

  return (
    <>
      {showRoundPicker ? <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        position: 'fixed',
        padding: '10px 15px',
        width: '100%',
        backgroundColor: theme.background.main,
        zIndex: Style.getZIndex().appBar,
      }}>
        {rounds.map((name, i) => (
          <Chip key = {name} title = {name} value = {i + 1} filled = {selectedRound === i + 1} onClick = {() => setSelectedRound(i + 1)} />
        ))}
      </div> : ''}

      <div style={{ width: '100%', padding: `${showRoundPicker ? 52 : 0}px 5px 0px 5px` }}>
        {title ? <Typography type = 'h5' style = {{ textAlign: 'center' }}>{title}</Typography> : ''}
        <div key={selectedRound} style={{ width: '100%' }}>
          {selectedRound === 1 ? <OpeningRound isLargeScreen = {false} /> : ''}
          <div style={{ marginBottom: 10 }}>
            <RegionTitle title = {rounds[selectedRound - 1]} />
          </div>
          <Slot fantasy_bracket_slot_id = {region_x_root_id.National} firstRound = {selectedRound} showWinner />
        </div>
      </div>
    </>
  );
};

/**
 * The tournament bracket: four regions around a final four on a wide screen, a round at a time on
 * a narrow one. Everything it draws comes from the BracketProvider around it.
 */
const Layout = ({ title, subtitle, showRoundPicker = true }: { title?: string; subtitle?: string; showRoundPicker?: boolean; }) => {
  const { width } = useWindowDimensions();

  const wide = <Wide title = {title} subtitle = {subtitle} />;
  const narrow = <Narrow title = {title} showRoundPicker = {showRoundPicker} />;

  if (width) {
    return width >= wide_breakpoint ? wide : narrow;
  }

  // the server cannot know the screen, so it sends both and the browser shows the one that fits
  const media = `@media (min-width: ${wide_breakpoint}px)`;

  return (
    <>
      <div className = {Style.getStyleClassName({ display: 'none', [media]: { display: 'block' } })}>{wide}</div>
      <div className = {Style.getStyleClassName({ display: 'block', [media]: { display: 'none' } })}>{narrow}</div>
    </>
  );
};

export default Layout;
