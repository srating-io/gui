'use client';

import React, { useState } from 'react';
import CheckIcon from '@esmalley/react-material-icons/Check';
import RadioButtonUncheckedIcon from '@esmalley/react-material-icons/RadioButtonUnchecked';
import SettingsIcon from '@esmalley/react-material-icons/Settings';
import {
  Button, IconButton, Menu, MenuOption, Tooltip, Typography, useTheme,
} from '@esmalley/react-material-ui';
import { DEFAULT_SETTINGS, LineupFilters, LineupSettings } from '@/components/helpers/Lineup';

type Choice = { label: string; settings: Partial<LineupSettings> };

const GROUPS: { title: string; hint?: string; choices: Choice[] }[] = [
  {
    title: 'Location',
    choices: [
      { label: 'Anywhere', settings: { site: null } },
      { label: 'Home games', settings: { site: 'home' } },
      { label: 'Away games', settings: { site: 'away' } },
      { label: 'Neutral site games', settings: { site: 'neutral' } },
    ],
  },
  {
    title: 'Opponent',
    hint: 'sRating quadrant, from our rank and where the game was played. Q1 is the toughest.',
    choices: [
      { label: 'All opponents', settings: { quad: null } },
      { label: 'Q1 opponents', settings: { quad: 1 } },
      { label: 'Q2 opponents', settings: { quad: 2 } },
      { label: 'Q3 opponents', settings: { quad: 3 } },
      { label: 'Q4 opponents', settings: { quad: 4 } },
    ],
  },
  {
    title: 'Minimum possessions',
    hint: 'Hides groups with too little time together to judge. Auto grows with the games used.',
    choices: [
      { label: 'Auto', settings: { minPossessions: null } },
      { label: '10+ possessions', settings: { minPossessions: 10 } },
      { label: '25+ possessions', settings: { minPossessions: 25 } },
      { label: '50+ possessions', settings: { minPossessions: 50 } },
      { label: '100+ possessions', settings: { minPossessions: 100 } },
    ],
  },
  {
    title: 'Garbage time',
    hint: '2nd half, up or down 25+ with 10:00 left, 20+ with 5:00 or 15+ with 2:00.',
    choices: [
      { label: 'Left out', settings: { excludeGarbage: true } },
      { label: 'Garbage time included', settings: { excludeGarbage: false } },
    ],
  },
];

const matches = (settings: Partial<LineupSettings>, current: LineupSettings) => (
  Object.keys(settings).every((key) => settings[key] === current[key])
);

/** What the gear is changing, so a tucked away setting never moves the numbers unseen. */
export const ActiveSettings = ({ filters, onChange }: { filters: LineupFilters; onChange: (settings: Partial<LineupSettings>) => void }) => {
  const theme = useTheme();
  const active = GROUPS
    .map((group) => group.choices.find((choice) => matches(choice.settings, filters) && !matches(choice.settings, DEFAULT_SETTINGS)))
    .filter((choice): choice is Choice => Boolean(choice));

  if (!active.length) {
    return null;
  }

  return (
    <div style = {{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 4 }}>
      <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{active.map((choice) => choice.label).join(' · ')}</Typography>
      <Button ink title = 'Reset' value = 'reset' onClick = {() => onChange(DEFAULT_SETTINGS)} />
    </div>
  );
};

/** The less used filters, behind a gear. The menu stays open so several can be set at once. */
const Settings = ({ filters, onChange }: { filters: LineupFilters; onChange: (settings: Partial<LineupSettings>) => void }) => {
  const theme = useTheme();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const options: MenuOption[] = GROUPS.flatMap((group) => [
    {
      value: group.title,
      selectable: false,
      disabled: true,
      customLabel: (
        <div style = {{ padding: '10px 12px 2px 12px', maxWidth: 280 }}>
          <Typography type = 'body2' style = {{ fontWeight: 700 }}>{group.title}</Typography>
          {group.hint ? <Typography type = 'caption' style = {{ color: theme.text.secondary }}>{group.hint}</Typography> : ''}
        </div>
      ),
    },
    ...group.choices.map((choice) => ({
      value: `${group.title}-${choice.label}`,
      label: choice.label,
      selectable: true,
      onSelect: () => onChange(choice.settings),
      style: { minHeight: 36 },
      icon: matches(choice.settings, filters) ?
        <CheckIcon style = {{ color: theme.success.main, fontSize: 20 }} /> :
        <RadioButtonUncheckedIcon style = {{ color: theme.primary.main, fontSize: 20 }} />,
    })),
  ]);

  return (
    <div>
      <Tooltip onClickRemove text = 'More filters'>
        <IconButton value = 'staff-settings' onClick = {(e) => setAnchor(e.currentTarget as HTMLElement)} icon = {<SettingsIcon style = {{ fontSize: 24 }} />} />
      </Tooltip>
      <Menu anchor = {anchor} open = {Boolean(anchor)} onClose = {() => setAnchor(null)} options = {options} />
    </div>
  );
};

export default Settings;
