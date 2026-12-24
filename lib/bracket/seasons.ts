/**
 * What the ncaa and the conferences decide each year and our data does not carry.
 */

export type ConferenceTournament = {
  /** first day of the conference tournament, null until announced */
  start: string | null;
  /** the day of the championship game, null until announced */
  final: string | null;
  /** the regular season champion gets the bid */
  no_tournament?: boolean;
  /** who gets the bid when a barred team wins the tournament, the runner-up unless the conference says otherwise */
  barred_champion?: 'runner_up' | 'regular_season';
};

export type BracketSeason = {
  season: number;
  at_large: number;
  /** teams, not games */
  play_in_at_large: number;
  play_in_auto: number;
  /** in the order of the overall top seeds: 1 and 4 meet in the final four, as do 2 and 3 */
  regions: string[];
  selection_date: string;
  /** may not play in the ncaa tournament: moving up from division 2, or an academic penalty */
  barred_team_ids: string[];
  tournaments: { [conference_id: string]: ConferenceTournament };
};

/**
 * Checked 2026-12-24 against the 2026-27 season page and each 2027 tournament page on Wikipedia.
 * A null date had not been published; until it is filled in, that conference's tournament games
 * count as league games and its champion is not picked up. Fill them in by the end of February.
 */
const SEASONS: { [season: number]: BracketSeason } = {
  2027: {
    season: 2027,
    at_large: 44,
    play_in_at_large: 12,
    play_in_auto: 12,
    regions: ['South', 'East', 'West', 'Midwest'],
    selection_date: '2027-03-14',
    barred_team_ids: [
      '76d4d056-f67a-11ed-9185-b6be2f39279c', // Mercyhurst, from division 2
      '80744fc3-696d-11ef-9222-9667e47de71a', // New Haven, from division 2
      '16ac3260-1416-11ef-9686-72fab666226a', // West Georgia, from division 2
      '55a62519-f202-11ed-9185-b6be2f39279c', // West Florida, from division 2
      '76d68d16-8549-11ed-bf01-5296e1552828', // Detroit Mercy, academic penalty
      '91ac71e9-8549-11ed-bf01-5296e1552828', // Alabama A&M, academic penalty
    ],
    tournaments: {
      'a933edfd-1095-11ef-9686-72fab666226a': { start: '2027-03-09', final: '2027-03-13' }, // ACC
      'a9630870-1095-11ef-9686-72fab666226a': { start: null, final: null }, // America East
      'a8fae28e-1095-11ef-9686-72fab666226a': { start: '2027-03-10', final: '2027-03-14' }, // American
      'a9ba2da1-1095-11ef-9686-72fab666226a': { start: '2027-03-04', final: '2027-03-07', barred_champion: 'regular_season' }, // Atlantic Sun
      'a993c198-1095-11ef-9686-72fab666226a': { start: null, final: null }, // Atlantic 10
      'a9f23620-1095-11ef-9686-72fab666226a': { start: '2027-03-09', final: '2027-03-13' }, // Big 12
      'aa230787-1095-11ef-9686-72fab666226a': { start: null, final: null }, // Big East
      'aa531e21-1095-11ef-9686-72fab666226a': { start: null, final: null }, // Big Sky
      'aa7cd327-1095-11ef-9686-72fab666226a': { start: null, final: null }, // Big South
      'aaa5086f-1095-11ef-9686-72fab666226a': { start: '2027-03-09', final: '2027-03-14' }, // Big Ten
      'aacd80ef-1095-11ef-9686-72fab666226a': { start: '2027-03-10', final: '2027-03-13' }, // Big West
      'aaf405d2-1095-11ef-9686-72fab666226a': { start: null, final: null }, // Coastal
      'ab24d906-1095-11ef-9686-72fab666226a': { start: '2027-03-09', final: '2027-03-13' }, // Conference USA
      'ab4d60e2-1095-11ef-9686-72fab666226a': { start: '2027-03-01', final: '2027-03-09' }, // Horizon
      'ab9d17a5-1095-11ef-9686-72fab666226a': { start: '2027-03-13', final: '2027-03-14' }, // Ivy
      '2ab8ed18-1096-11ef-9686-72fab666226a': { start: '2027-03-04', final: '2027-03-09' }, // Metro
      'ac028d66-1095-11ef-9686-72fab666226a': { start: '2027-03-10', final: '2027-03-13' }, // Mid-American
      'ac29fc8f-1095-11ef-9686-72fab666226a': { start: null, final: null }, // Mid-Eastern
      'ac5a942a-1095-11ef-9686-72fab666226a': { start: null, final: null }, // Missouri Valley
      'ac832348-1095-11ef-9686-72fab666226a': { start: null, final: null }, // Mountain West
      'acb6e366-1095-11ef-9686-72fab666226a': { start: null, final: null }, // Northeast
      'acddbed6-1095-11ef-9686-72fab666226a': { start: '2027-03-03', final: '2027-03-06' }, // Ohio Valley
      'ad09851b-1095-11ef-9686-72fab666226a': { start: null, final: null }, // Pac-12
      'ad30834e-1095-11ef-9686-72fab666226a': { start: null, final: null }, // Patriot
      'ad5f5c4f-1095-11ef-9686-72fab666226a': { start: '2027-03-10', final: '2027-03-14' }, // SEC
      'ad86691b-1095-11ef-9686-72fab666226a': { start: '2027-03-05', final: '2027-03-08' }, // Southern
      'adae0186-1095-11ef-9686-72fab666226a': { start: '2027-03-07', final: '2027-03-10' }, // Southland
      'adde7b46-1095-11ef-9686-72fab666226a': { start: '2027-03-04', final: '2027-03-07' }, // Summit
      'ae0f9eec-1095-11ef-9686-72fab666226a': { start: '2027-03-02', final: '2027-03-08' }, // Sun Belt
      'ae354d04-1095-11ef-9686-72fab666226a': { start: '2027-03-09', final: '2027-03-13' }, // Southwest Athletic
      '51ac0a16-ab6d-11f1-8895-46e166b0a263': { start: null, final: null, barred_champion: 'regular_season' }, // United Athletic, the barred rule is not confirmed
      'ae950914-1095-11ef-9686-72fab666226a': { start: '2027-03-05', final: '2027-03-09' }, // West Coast
    },
  },
};

export const getBracketSeason = (season: number): BracketSeason | null => SEASONS[season] ?? null;
