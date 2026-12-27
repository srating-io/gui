'use client';

import { useEffect, useState } from 'react';
import { Style } from '@esmalley/ts-utils';
import { Chip, Typography, useTheme, useWindowDimensions } from '@esmalley/react-material-ui';
import { useBracket } from './context';
import OpeningRound from './OpeningRound';
import RegionTitle from './RegionTitle';
import RoundBanner from './RoundBanner';
import Slot, { Winner } from './Slot';

/** Four regions around the final four. */
const Wide = ({ title, subtitle }: { title?: string; subtitle?: string; }) => {
  const theme = useTheme();
  const { fantasy_bracket_slots, quadrants, region_x_root_id } = useBracket();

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
      <Typography type = 'caption' style = {{ textAlign: 'center' }}>Final Four</Typography>
      <Slot fantasy_bracket_slot_id = {fantasy_bracket_slot_id} showFeeders = {false} />
    </div>
  );

  return (
    <>
      {title ? <Typography type = 'h5' style = {{ textAlign: 'center' }}>{title}</Typography> : ''}
      {subtitle ? <Typography type = 'body2' style = {{ textAlign: 'center', color: theme.text.secondary }}>{subtitle}</Typography> : ''}
      <RoundBanner />
      <OpeningRound isLargeScreen = {true} />
      {getRegions(quadrants.topLeft, quadrants.topRight)}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        {getFinalFour(championship?.first_parent_fantasy_bracket_slot_id)}
        <div style = {{ display: 'inline-block', justifyContent: 'center', margin: '0px 20px' }}>
          <Typography type="h6" style={{ fontWeight: 'bold', textAlign: 'center' }}>NATIONAL CHAMPIONSHIP</Typography>
          <div style = {{ display: 'flex', justifyContent: 'center' }}>
            <Slot fantasy_bracket_slot_id = {championship?.fantasy_bracket_slot_id} showFeeders = {false} />
          </div>
          {championship?.picked_winner_team_id ? <Winner team_id = {championship.picked_winner_team_id} /> : ''}
        </div>
        {getFinalFour(championship?.second_parent_fantasy_bracket_slot_id)}
      </div>
      {getRegions(quadrants.bottomLeft, quadrants.bottomRight)}
    </>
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
          <Slot fantasy_bracket_slot_id = {region_x_root_id.National} firstRound = {selectedRound} isLargeScreen = {false} />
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
  const [isLargeScreen, setIsLargeScreen] = useState(width > 1200);

  useEffect(() => {
    setIsLargeScreen(width > 1400);
  }, [width]);

  return (
    <div>
      {isLargeScreen ? <Wide title = {title} subtitle = {subtitle} /> : <Narrow title = {title} showRoundPicker = {showRoundPicker} />}
    </div>
  );
};

export default Layout;
