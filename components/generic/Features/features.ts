/**
 * Every area of the site that has a page under /features, in the order they are listed.
 *
 * The hub, the page metadata, the sitemap and the home page links all read this list, so a new
 * feature is one entry here plus its contents. No JSX and no store, so the server can read it too.
 */

export type FeatureSlug = 'staff' | 'rankings' | 'projections' | 'compare' | 'teams' | 'games' | 'bracket' | 'fantasy';

export type Feature = {
  slug: FeatureSlug;
  /** What the area is called, for a card or a link. */
  name: string;
  /** Small label over the headline. */
  eyebrow: string;
  headline: string;
  /** One or two sentences under the headline. */
  promise: string;
  /** What is free and what is not, beside the main button. */
  access: string;
  /** One line for its card on the hub. */
  summary: string;
  sports: string;
  /** The main button. The path is inside the sport unless `sport` pins it to one. */
  cta: { label: string; path: string; sport?: 'cbb' };
  meta: { title: string; description: string };
  related: FeatureSlug[];
  /** Fantasy stays off the home page, which is where the ads land. */
  onHome: boolean;
};

const BOTH = 'College basketball and football';
const CBB = 'Men\'s college basketball';

export const features: Feature[] = [
  {
    slug: 'staff',
    name: 'Staff tools',
    eyebrow: 'For coaching staffs',
    headline: 'Know which five play best together',
    promise: 'See how every lineup scores and defends, how much each player helps, and what next season\'s schedule could look like. It is there for every Division I men\'s team.',
    access: 'Free, with no account. Only the planner\'s win chances need a subscription, from $5 a month.',
    summary: 'Lineups, player impact, a schedule planner and scouting reports for every Division I men\'s team.',
    sports: CBB,
    cta: { label: 'See Purdue\'s staff page', path: 'team/purdue?view=staff', sport: 'cbb' },
    meta: {
      title: 'sRating | Lineup, player impact and scheduling tools for basketball staffs',
      description: 'Free tools for college basketball staffs: every lineup\'s offense and defense, adjusted player impact, a non-conference schedule planner and printable scouting reports.',
    },
    related: ['games', 'teams', 'compare'],
    onHome: true,
  },
  {
    slug: 'rankings',
    name: 'Rankings',
    eyebrow: 'Rankings',
    headline: 'Rank every team, player, coach and conference on any stat',
    promise: 'Sort by any column, filter to a conference or a position, and go back to past seasons to see how they compare.',
    access: 'Free, with no account. CSV downloads come with the API plans, from $25 a month.',
    summary: 'Sort every team, player, coach and conference by any stat, this season or a past one.',
    sports: BOTH,
    cta: { label: 'Open the rankings', path: 'ranking' },
    meta: {
      title: 'sRating | College basketball and football rankings on any stat',
      description: 'Rank every college basketball and football team, player, coach and conference by any stat. Filter by conference, position and class, and go back to past seasons. Free.',
    },
    related: ['compare', 'teams', 'bracket'],
    onHome: true,
  },
  {
    slug: 'projections',
    name: 'Projections',
    eyebrow: 'Projections',
    headline: 'A win chance and a score for every game, and the record to check it',
    promise: 'Our model projects every scheduled game before it starts. When the game ends, we grade the projection in public.',
    access: 'The accuracy record is free. Projections are $5 a month or $20 a year, for both sports.',
    summary: 'A win chance and projected score for every game, graded in public once it is played.',
    sports: BOTH,
    cta: { label: 'See the accuracy record', path: 'projections?view=stats' },
    meta: {
      title: 'sRating | College basketball and football game projections',
      description: 'Win probability and a projected score for every college basketball and football game, with a public accuracy record that shows how often each confidence level was right.',
    },
    related: ['games', 'compare', 'rankings'],
    onHome: true,
  },
  {
    slug: 'compare',
    name: 'Compare',
    eyebrow: 'Compare tool',
    headline: 'Put any two teams side by side',
    promise: 'Stats, players and the whole season of form on one page, so you can see where a matchup is lopsided before it is played.',
    access: 'Free, with no account. Win chances and projected scores need a subscription, from $5 a month.',
    summary: 'Any two teams side by side: stats, players and the season so far.',
    sports: BOTH,
    cta: { label: 'Open the compare tool', path: 'compare' },
    meta: {
      title: 'sRating | Compare any two college basketball or football teams',
      description: 'Compare any two college basketball or football teams side by side: season stats with national ranks, player matchups, trends over the season and past meetings. Free.',
    },
    related: ['projections', 'staff', 'teams'],
    onHome: true,
  },
  {
    slug: 'teams',
    name: 'Teams & schedules',
    eyebrow: 'Teams and schedules',
    headline: 'A whole season on one screen',
    promise: 'Every team has its schedule, its stats with a national rank on each, its roster and its trends. You can see how hard the season was and what the team is good at.',
    access: 'Free, with no account. Win chances for games still to come need a subscription, from $5 a month.',
    summary: 'Every team\'s schedule, stats, roster, trends and travel in one place.',
    sports: BOTH,
    cta: { label: 'Browse every team', path: 'ranking' },
    meta: {
      title: 'sRating | College team schedules, stats, trends and travel',
      description: 'Every college basketball and football team on one page: schedule strength, a national rank on every stat, home and road splits, season trends and miles traveled. Free.',
    },
    related: ['staff', 'games', 'rankings'],
    onHome: true,
  },
  {
    slug: 'games',
    name: 'Games & live scores',
    eyebrow: 'Games and live scores',
    headline: 'Every game, from the trip there to the final buzzer',
    promise: 'Preview the matchup, follow the score live, then look back at how the game was won. Every game has a page of its own.',
    access: 'Free, with no account. Win chances before the game need a subscription, from $5 a month.',
    summary: 'Live scores, box scores, game flow, matchup previews and travel for every game.',
    sports: BOTH,
    cta: { label: 'See the scores', path: 'games' },
    meta: {
      title: 'sRating | College basketball and football live scores and game pages',
      description: 'Live college basketball and football scores with a page for every game: box score, play by play, game flow, matchup preview, scouting report and how far each team traveled.',
    },
    related: ['projections', 'staff', 'teams'],
    onHome: true,
  },
  {
    slug: 'bracket',
    name: 'Bracket projection',
    eyebrow: 'Bracket projection',
    headline: 'If the season ended today, who\'s in?',
    promise: 'A full 76-team projection of the men\'s NCAA tournament, seeded and placed in regions. It updates as games finish.',
    access: 'Free, with no account.',
    summary: 'The whole men\'s NCAA tournament field as it stands today, with the bubble and every seed.',
    sports: CBB,
    cta: { label: 'Open the bracket', path: 'bracket', sport: 'cbb' },
    meta: {
      title: 'sRating | Projected NCAA tournament bracket and bubble',
      description: 'A free 76-team projection of the men\'s NCAA tournament, updated as games finish: every seed and region, the bubble, bids by conference and wins above bubble.',
    },
    related: ['rankings', 'teams', 'fantasy'],
    onHome: true,
  },
  {
    slug: 'fantasy',
    name: 'Fantasy',
    eyebrow: 'Fantasy',
    headline: 'Run a league with your friends',
    promise: 'Draft a roster, fill out a bracket or try to survive the season one team at a time. Start your own league, or join a free official pool.',
    access: 'Official pools are free to enter. You need an account to play.',
    summary: 'Draft, bracket and survivor leagues, with a new free official pool every month.',
    sports: 'College basketball, college football and the NBA',
    cta: { label: 'See the free pools', path: 'fantasy' },
    meta: {
      title: 'sRating | Fantasy leagues for college basketball, football and the NBA',
      description: 'Free fantasy pools for college basketball, college football and the NBA. Draft a roster, fill out a bracket or play survivor, with friends or against everyone.',
    },
    related: ['bracket', 'projections', 'teams'],
    onHome: false,
  },
];

export const getFeature = (slug: string): Feature | null => features.find((feature) => feature.slug === slug) || null;

export const getFeaturePath = (slug: FeatureSlug): string => `/features/${slug}`;

/** Where the main button goes, given the sport segment the visitor is in. */
export const getCtaPath = (feature: Feature, sport: string): string => `/${feature.cta.sport || sport}/${feature.cta.path}`;

/** The picture a shared link shows. */
export const getShareImage = (slug: FeatureSlug | 'hub'): string => `/static/images/features/share/${slug}.jpg`;
