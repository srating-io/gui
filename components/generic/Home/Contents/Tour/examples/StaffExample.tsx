'use client';

import Lineups from '@/components/generic/Team/Contents/Staff/Lineups';
import OnOff from '@/components/generic/Team/Contents/Staff/OnOff';
import { DEFAULT_FILTERS, getMinPossessions } from '@/components/helpers/Lineup';

import { STAFF_GAMES, staffPlayers, staffStints } from '../data/staff';

const minPossessions = getMinPossessions(DEFAULT_FILTERS, STAFF_GAMES);

/** The Staff tab's own tables on one team's frozen lineups, so every row still sorts and opens. */
export const LineupsExample = () => (
  <Lineups players = {staffPlayers} stints = {staffStints} size = {5} minPossessions = {minPossessions} sport = 'cbb' />
);

export const ImpactExample = () => (
  <OnOff players = {staffPlayers} stints = {staffStints} minPossessions = {minPossessions} sport = 'cbb' />
);
