'use client';

import { useState } from 'react';
import ChevronRightIcon from '@esmalley/react-material-icons/ChevronRight';
import ExpandMoreIcon from '@esmalley/react-material-icons/ExpandMore';
import GroupAddIcon from '@esmalley/react-material-icons/GroupAdd';
import PersonAddIcon from '@esmalley/react-material-icons/PersonAdd';
import EmojiEventsIcon from '@esmalley/react-material-icons/EmojiEvents';
import LeaderboardIcon from '@esmalley/react-material-icons/Leaderboard';
import { Columns, Paper, Typography, useTheme } from '@esmalley/react-material-ui';
import { FantasyModeDescriptor } from '@/components/helpers/FantasyMode';
import { getModeColor, getModeIcon } from './modeIcons';


/** True of every mode, so it is said once under the cards rather than in each of them. */
const LEAGUE_STEPS = [
  { icon: GroupAddIcon, title: 'Create or join', text: 'Set up a league in a few steps, or join an open one.' },
  { icon: PersonAddIcon, title: 'Invite', text: 'Keep it private and invite friends, or make it public for anyone.' },
  { icon: EmojiEventsIcon, title: 'Free or paid', text: 'Leave it free, or add an entry fee and choose how the pool is split.' },
  { icon: LeaderboardIcon, title: 'Follow along', text: 'Standings update on their own. Winners are paid once the league finishes.' },
];

const ModeGuide = (
  {
    modes,
    defaultExpanded,
  }:
  {
    modes: FantasyModeDescriptor[];
    defaultExpanded: boolean;
  },
) => {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (!modes.length) {
    return null;
  }

  const summary = modes.length > 1 ?
    `${modes.length} ways to play: ${modes.map((mode) => mode.label).join(', ')}.`
    : `${modes[0].label}: ${modes[0].tagline}`;

  const toggle = () => setExpanded(!expanded);
  const Chevron = expanded ? ExpandMoreIcon : ChevronRightIcon;

  const getModeCard = (mode: FantasyModeDescriptor) => {
    const Icon = getModeIcon(mode.code);
    const color = getModeColor(theme, mode.code);

    return (
      <Paper key = {mode.code} style = {{ padding: 16, height: '100%', boxSizing: 'border-box' }}>
        <div style = {{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
          <Icon style = {{ color, fontSize: 24, marginRight: 8 }} />
          <Typography type = 'subtitle1' style = {{ margin: 0 }}>{mode.label}</Typography>
        </div>
        <Typography type = 'body2' style = {{ color: theme.text.secondary, marginBottom: 12 }}>{mode.tagline}</Typography>
        {mode.steps.map((step, index) => (
          <div key = {step} style = {{ display: 'flex', alignItems: 'flex-start', marginBottom: 8 }}>
            <span style = {{
              flex: '0 0 auto',
              width: 22,
              height: 22,
              borderRadius: '50%',
              backgroundColor: color,
              color: '#fff',
              fontSize: 12,
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 8,
            }}>{index + 1}</span>
            <Typography type = 'body2'>{step}</Typography>
          </div>
        ))}
        <Typography type = 'caption' style = {{ color: theme.text.secondary, display: 'block', marginTop: 12, marginBottom: 4 }}>League owners can set</Typography>
        {mode.features.map((feature) => (
          <Typography key = {feature} type = 'body2' style = {{ color: theme.text.secondary, display: 'flex' }}>
            <span style = {{ marginRight: 6 }}>&bull;</span>
            <span>{feature}</span>
          </Typography>
        ))}
      </Paper>
    );
  };

  return (
    <div style = {{ marginTop: 20 }}>
      <div
        role = 'button'
        tabIndex = {0}
        aria-expanded = {expanded}
        onClick = {toggle}
        onKeyDown = {(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
          }
        }}
        style = {{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer', userSelect: 'none' }}
      >
        <Typography type = 'h6'>How it works</Typography>
        <Chevron style = {{ fontSize: 24, marginLeft: 4, color: theme.text.secondary }} />
      </div>
      {
        expanded ?
          <>
            <Columns numberOfColumns = {Math.min(modes.length, 3)} breakPoint = {800}>
              {modes.map(getModeCard)}
            </Columns>
            <Paper style = {{ padding: 16, marginTop: 10 }}>
              <Typography type = 'subtitle2' style = {{ marginBottom: 12 }}>Every league</Typography>
              <Columns numberOfColumns = {LEAGUE_STEPS.length} breakPoint = {800}>
                {LEAGUE_STEPS.map((step) => {
                  const Icon = step.icon;

                  return (
                    <div key = {step.title} style = {{ display: 'flex', alignItems: 'flex-start' }}>
                      <Icon style = {{ color: theme.info.main, fontSize: 24, marginRight: 8, flex: '0 0 auto' }} />
                      <div>
                        <Typography type = 'body1' style = {{ margin: 0 }}>{step.title}</Typography>
                        <Typography type = 'body2' style = {{ color: theme.text.secondary }}>{step.text}</Typography>
                      </div>
                    </div>
                  );
                })}
              </Columns>
            </Paper>
          </>
          :
          <Paper style = {{ padding: 16 }}>
            <Typography type = 'body2' style = {{ color: theme.text.secondary, cursor: 'pointer' }} onClick = {() => setExpanded(true)}>
              {summary} Tap to see how each one plays.
            </Typography>
          </Paper>
      }
    </div>
  );
};

export default ModeGuide;
