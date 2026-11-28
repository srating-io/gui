'use client';

import { useNavigation } from '@/components/hooks/useNavigation';
import { Button, Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { FantasyModeDescriptor } from '@/components/helpers/FantasyMode';
import { AccountGate } from './useAccountGate';


export const LEAGUE_LIST_ANCHOR = 'fantasy-league-list';

const Hero = (
  {
    sportName,
    modes,
    gate,
  }:
  {
    sportName: string;
    modes: FantasyModeDescriptor[];
    gate: AccountGate;
  },
) => {
  const theme = useTheme();
  const navigation = useNavigation();

  const handleCreate = () => {
    gate('Account required to create a fantasy league', () => navigation.fantasyView({ view: 'create' }));
  };

  const handleBrowse = () => {
    document.getElementById(LEAGUE_LIST_ANCHOR)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const modeNames = modes.map((mode) => mode.label.toLowerCase());
  const modeText = modeNames.length > 1 ?
    `${modeNames.slice(0, -1).join(', ')} or ${modeNames[modeNames.length - 1]}`
    : modeNames[0];

  return (
    <Paper style = {{ padding: 24, marginBottom: 20, textAlign: 'center' }}>
      <Typography type = 'h5' style = {{ margin: '0px 0px 8px 0px' }}>Fantasy {sportName}, free to start</Typography>
      <Typography type = 'body1' style = {{ color: theme.text.secondary, maxWidth: 640, margin: '0px auto 16px auto' }}>
        {modeText ? `Play ${modeText} leagues with friends or the whole site. ` : ''}
        Create a private league in a couple of minutes, or jump into an open one below. Standings update on their own.
      </Typography>
      <div style = {{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 8 }}>
        <Button title = 'Create a league' value = 'create' onClick = {handleCreate} />
        <Button title = 'Browse leagues' value = 'browse' ink onClick = {handleBrowse} />
      </div>
    </Paper>
  );
};

export default Hero;
