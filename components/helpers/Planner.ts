import type { Team } from '@srating-io/types';

/** The schedule planner's math: what a possible game is worth, how far it is and whether the day is free. */

export type Site = Team.ResumeGame['site'];
export type PlannerData = Exclude<Team.getPlannerResults, { error: string }>;
export type PlannedGame = { team_id: string; site: Site; date: string | null };
export type PlannedRow = PlannedGame & {
  /** Null without a date, an unknown venue or a neutral site, which has none yet. */
  miles: number | null;
  /** Days since the planned game before it. */
  rest: number | null;
  /** Why the day does not work. */
  conflict: string | null;
};

export const SITES: Site[] = ['home', 'neutral', 'away'];

const SITE_CODES: {[site in Site]: string} = { home: 'h', neutral: 'n', away: 'a' };

const EARTH_RADIUS_MILES = 3958.8;

type Point = { lat: number; long: number };

const toRadians = (degrees: number) => degrees * (Math.PI / 180);

const getMiles = (a: Point | null, b: Point | null): number | null => {
  if (!a || !b) {
    return null;
  }
  const h = (Math.sin(toRadians(b.lat - a.lat) / 2) ** 2)
    + (Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * (Math.sin(toRadians(b.long - a.long) / 2) ** 2));
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
};

// read without a time zone, so it never slips a day
const dayNumber = (date: string) => Date.parse(`${date}T00:00:00Z`) / 86400000;

export const getQuad = (data: PlannerData, team_id: string, site: Site): Team.Quad => {
  const { rank } = data.teams[team_id];
  const index = data.quad_cutoffs[site].findIndex((cutoff) => rank <= cutoff);
  return (index === -1 ? 4 : index + 1) as Team.Quad;
};

/** The first and last day a non-conference game could be planned for. */
export const getDateRange = (planned_season: number) => ({ min: `${planned_season - 1}-11-01`, max: `${planned_season}-02-28` });

/** A plan as it sits in the url: `duke_a_20271112.unc_h`. */
export const formatPlan = (data: PlannerData, games: PlannedGame[]): string => (
  games.map((game) => [
    data.teams[game.team_id].slug || game.team_id,
    SITE_CODES[game.site],
    ...(game.date ? [game.date.replaceAll('-', '')] : []),
  ].join('_')).join('.')
);

/** Anyone can edit the url, so whatever does not read as a game is dropped. */
export const parsePlan = (data: PlannerData, own_team_id: string, plan: string | null | undefined): PlannedGame[] => {
  if (!plan) {
    return [];
  }

  const slug_x_team_id: {[slug: string]: string} = {};
  for (const [team_id, team] of Object.entries(data.teams)) {
    slug_x_team_id[team.slug || team_id] = team_id;
  }

  const { min, max } = getDateRange(data.planned_season);
  const games: PlannedGame[] = [];

  for (const part of plan.split('.')) {
    const [slug, code, day] = part.split('_');
    const team_id = slug_x_team_id[slug];
    const site = SITES.find((value) => SITE_CODES[value] === code);
    if (team_id && team_id !== own_team_id && site && !games.some((game) => game.team_id === team_id)) {
      const date = /^\d{8}$/.test(day || '') ? `${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6)}` : null;
      // a day past the end of its month rolls over instead of failing, so read it back
      const valid = date && date >= min && date <= max && !Number.isNaN(dayNumber(date)) && new Date(dayNumber(date) * 86400000).toISOString().startsWith(date);
      games.push({ team_id, site, date: valid ? date : null });
    }
  }

  return games;
};

/** The plan in date order, undated games last, with each trip worked out from the game before it. */
export const getRows = (data: PlannerData, own_team_id: string, games: PlannedGame[]): PlannedRow[] => {
  const getVenue = (team_id: string): Point | null => {
    const team = data.teams[team_id];
    return team && team.lat !== null && team.long !== null ? { lat: team.lat, long: team.long } : null;
  };
  const home = getVenue(own_team_id);

  // undated last
  const sorted = [...games].sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));

  let previous: { day: number; venue: Point | null } | null = null;

  return sorted.map((game) => {
    const day = game.date ? dayNumber(game.date) : null;
    let venue: Point | null = null;
    if (game.site !== 'neutral') {
      venue = game.site === 'home' ? home : getVenue(game.team_id);
    }

    // the same rule as the travel tab: more than a couple of days off and the team went home first
    const rest: number | null = previous && day !== null ? day - previous.day : null;
    const from: Point | null = previous && rest !== null && rest <= data.days_to_go_home ? previous.venue : home;

    let conflict: string | null = null;
    if (game.date) {
      if (games.some((other) => other !== game && other.date === game.date)) {
        conflict = 'Two games in this plan are on this day';
      } else if (data.teams[own_team_id]?.dates.includes(game.date)) {
        conflict = 'You already have a game this day';
      } else if (data.teams[game.team_id].dates.includes(game.date)) {
        conflict = `${data.teams[game.team_id].name} already has a game this day`;
      }
    }

    if (day !== null) {
      previous = { day, venue };
    }

    return { ...game, miles: getMiles(from, venue), rest, conflict };
  });
};
