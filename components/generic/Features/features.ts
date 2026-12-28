/**
 * Every area of the site that has a page under /features, in the order they are listed.
 *
 * The pages, the hub, the tab bar, the sitemap and the home page links all read this list. A new
 * feature is one entry here plus its pictures in `art/`. No JSX, so the server can read it too.
 *
 * Keep the words short and plain. The reader is a fan or a coach, not an analyst: the detail belongs
 * in the product or the blog, and the limits belong in the questions.
 */

export type FeatureSlug = 'staff' | 'rankings' | 'projections' | 'compare' | 'teams' | 'games' | 'bracket' | 'fantasy';

export type FeatureCta = {
  label: string;
  /** Inside the visitor's sport, unless it starts with a slash or `sport` pins it to one. */
  path: string;
  sport?: 'cbb';
};

export type Feature = {
  slug: FeatureSlug;
  /** One word or two, for the tab bar. */
  name: string;
  headline: string;
  /** One or two sentences under the headline. */
  promise: string;
  /** One line for its card. */
  summary: string;
  cta: FeatureCta;
  secondary?: FeatureCta;
  /** What it costs, under the button. */
  price: string;
  /** Three reasons to want it. Each has a picture in `art/`, in the same order. */
  points: { title: string; body: string }[];
  questions: { question: string; answer: string }[];
  /** The blog post with the full method. */
  post?: { href: string; title: string };
  meta: { title: string; description: string };
  /** Fantasy stays off the home page, which is where the ads land. */
  onHome: boolean;
};

const FREE = 'Free. No account needed.';

export const features: Feature[] = [
  {
    slug: 'staff',
    name: 'Coaching staffs',
    headline: 'Know which five play best together',
    promise: 'Free tools for college basketball staffs. Find your best lineups, scout the next opponent and plan next season.',
    summary: 'Find your best lineups, scout opponents and plan your schedule.',
    cta: { label: 'See an example team', path: 'team/purdue?view=staff', sport: 'cbb' },
    price: FREE,
    points: [
      { title: 'Find your best five', body: 'See which lineups win their minutes, and which ones give them back.' },
      { title: 'Scout the next opponent', body: 'Get the keys to the game on a report you can print and hand out.' },
      { title: 'Plan next season', body: 'Try out opponents, home or away, and see how tough the schedule gets. Share it with one link.' },
    ],
    questions: [
      { question: 'Is it really free?', answer: 'Yes. Lineups, player impact, scouting reports and the schedule planner are all free. Only the planner\'s win chances need a subscription, from $5 a month.' },
      { question: 'Is my team on there?', answer: 'Every Division I men\'s basketball team is, starting with the 2026-27 season. Women\'s basketball and other divisions are not there yet.' },
      { question: 'Where do the numbers come from?', answer: 'We rebuild every lineup from the official play-by-play after each game. Lineup numbers are not adjusted for the opponent, so early in the season check the minutes too.' },
    ],
    post: { href: '/blog/lineups', title: 'How lineups and player impact work' },
    meta: {
      title: 'sRating | Lineup, scouting and scheduling tools for basketball staffs',
      description: 'Free tools for college basketball staffs: find your best lineups, see how much each player helps, print a scouting report and plan next season\'s schedule.',
    },
    onHome: true,
  },
  {
    slug: 'rankings',
    name: 'Rankings',
    headline: 'See who is really good',
    promise: 'Every college basketball and football team and player, ranked on every stat.',
    summary: 'Every team and player, ranked on every stat.',
    cta: { label: 'See the rankings', path: 'ranking' },
    price: FREE,
    points: [
      { title: 'Find the weak spot', body: 'Great teams have holes too. Colors show you where each one is strong and where it is not.' },
      { title: 'Rank more than teams', body: 'Players, coaches, conferences and transfers all have rankings of their own.' },
      { title: 'Go back in time', body: 'Look up twenty seasons, and settle the argument about who was better.' },
    ],
    questions: [
      { question: 'How are teams ranked?', answer: 'By our own rating. It moves after every game, based on who a team played, where, and how it went.' },
      { question: 'Can I rank just my conference?', answer: 'Yes. You can filter by conference, and players by position and class too.' },
      { question: 'Can I download the numbers?', answer: 'CSV downloads come with an API plan, from $25 a month. Looking at the rankings is free.' },
    ],
    post: { href: '/blog/revised-elo-calculation', title: 'How the rating works' },
    meta: {
      title: 'sRating | College basketball and football rankings',
      description: 'See who is really good. Every college basketball and football team, player, coach and conference, ranked on every stat, with twenty seasons to look back on. Free.',
    },
    onHome: true,
  },
  {
    slug: 'projections',
    name: 'Projections',
    headline: 'Know who should win before it starts',
    promise: 'A win chance and a projected score for every college basketball and football game.',
    summary: 'A win chance and a projected score for every game.',
    cta: { label: 'Get projections', path: '/pricing' },
    secondary: { label: 'See our record', path: 'projections?view=stats' },
    price: '$5 a month, or $20 for the year.',
    points: [
      { title: 'We show our record', body: 'Every projection is graded in public after the game, right or wrong.' },
      { title: 'When we say 70%, we mean it', body: 'In 2026, teams we gave a 70 to 80% chance won 75% of the time.' },
      { title: 'One price, both sports', body: 'Every college basketball and football game, for less than two dollars a month if you pay by the year.' },
    ],
    questions: [
      { question: 'Can I check the record before I pay?', answer: 'Yes. The full record is free and needs no account. You can see it by day, week, month and season.' },
      { question: 'How are they made?', answer: 'Our model learned from more than 75,000 college basketball games and more than 20,000 college football games.' },
      { question: 'Do you change them after the game?', answer: 'No. We grade the projection made before the game started.' },
    ],
    post: { href: '/blog/2023-projection-accuracy-review', title: 'A full season of projections, reviewed' },
    meta: {
      title: 'sRating | College basketball and football game projections',
      description: 'Know who should win before it starts. A win chance and a projected score for every college basketball and football game, with a public record you can check for free.',
    },
    onHome: true,
  },
  {
    slug: 'compare',
    name: 'Compare',
    headline: 'Put any two teams side by side',
    promise: 'Who is better, and where? Choose two teams and find out in seconds.',
    summary: 'Any two teams, side by side.',
    cta: { label: 'Compare two teams', path: 'compare' },
    price: FREE,
    points: [
      { title: 'See who has the edge', body: 'Offense, defense, schedule and more, with the better team marked on every line.' },
      { title: 'Compare the players', body: 'See where each player ranks in the country, and what he does well.' },
      { title: 'See who is getting better', body: 'Follow a team through the season and see if it is heading up or down.' },
    ],
    questions: [
      { question: 'Do the teams have to be playing each other?', answer: 'No. Any two teams in the same sport work, and you can choose who is at home or put them on a neutral floor.' },
      { question: 'Does it work for football?', answer: 'Yes, for teams. Comparing players is only for basketball so far.' },
      { question: 'Will it tell me who wins?', answer: 'The win chance and projected score come with a subscription, from $5 a month. The rest is free.' },
    ],
    meta: {
      title: 'sRating | Compare any two college basketball or football teams',
      description: 'Put any two college basketball or football teams side by side and see who has the edge: offense, defense, schedule, players and how the season has gone. Free.',
    },
    onHome: true,
  },
  {
    slug: 'teams',
    name: 'Teams',
    headline: 'Your whole team on one page',
    promise: 'Schedule, stats, roster and travel for every college basketball and football team.',
    summary: 'Schedule, stats, roster and travel for every team.',
    cta: { label: 'Browse every team', path: 'ranking' },
    price: FREE,
    points: [
      { title: 'See what they do best', body: 'Every stat has a national rank, so you know what is great and what needs work.' },
      { title: 'See how hard it was', body: 'Not every win is equal. Each game is colored by how good the opponent was.' },
      { title: 'See how far they went', body: 'Follow every road trip, and see who has gone the farthest.' },
    ],
    questions: [
      { question: 'Is my team on there?', answer: 'Search for it above. We have college basketball and college football teams from across the country.' },
      { question: 'How are the miles counted?', answer: 'In straight lines between arenas and stadiums, not the real flight or bus route.' },
      { question: 'What costs money?', answer: 'Only the win chances for games still to come, from $5 a month. Everything else is free.' },
    ],
    post: { href: '/blog/game-travel', title: 'How travel is measured' },
    meta: {
      title: 'sRating | College team schedules, stats, rosters and travel',
      description: 'Your whole team on one page. Schedule, stats with national ranks, roster and miles traveled for every college basketball and football team. Free.',
    },
    onHome: true,
  },
  {
    slug: 'games',
    name: 'Live scores',
    headline: 'Never miss how it happened',
    promise: 'Live scores and a page for every college basketball and football game, before, during and after.',
    summary: 'Live scores, and a page for every game.',
    cta: { label: 'See the scores', path: 'games' },
    price: FREE,
    points: [
      { title: 'Get ready for tip-off', body: 'See how the teams match up, and who had the longer trip to get there.' },
      { title: 'Follow it live', body: 'The score, the clock and the box score update on their own. No refreshing.' },
      { title: 'See how it was won', body: 'Look back at every lead and every run, long after the final buzzer.' },
    ],
    questions: [
      { question: 'Which games are covered?', answer: 'College basketball and college football. Every game gets a page of its own.' },
      { question: 'Will it tell me who should win?', answer: 'The win chance and projected score come with a subscription, from $5 a month. The rest is free.' },
      { question: 'Can I print a preview?', answer: 'Yes, for college basketball. Every upcoming game has a scouting report made for printing.' },
    ],
    post: { href: '/blog/game-travel', title: 'How far each team came to play' },
    meta: {
      title: 'sRating | Live college basketball and football scores',
      description: 'Live college basketball and football scores, with a page for every game: the matchup before it, the box score during it and how it was won after it. Free.',
    },
    onHome: true,
  },
  {
    slug: 'bracket',
    name: 'Bracket',
    headline: 'Is your team in?',
    promise: 'See the men\'s NCAA tournament as if the season ended today. It updates as games finish.',
    summary: 'The NCAA tournament, if the season ended today.',
    cta: { label: 'See the bracket', path: 'bracket', sport: 'cbb' },
    price: FREE,
    points: [
      { title: 'Watch the bubble', body: 'See the last teams in, the first teams out and how close your team is.' },
      { title: 'Count your conference', body: 'See how many teams each conference would send.' },
      { title: 'See who has earned it', body: 'A win over a great team counts for more. We work out who has done the most with their schedule.' },
    ],
    questions: [
      { question: 'Who decides who is in?', answer: 'Our numbers do. 32 teams get in by leading their conference, and the other 44 are the best teams left.' },
      { question: 'Is this what the committee will do?', answer: 'It is not a guess at that. It shows who has earned a spot so far, and it does not know about injuries.' },
      { question: 'Is this the official bracket?', answer: 'No. It is ours, and it is not made by or affiliated with the NCAA.' },
    ],
    post: { href: '/blog/bracket-projection', title: 'How the bracket is built' },
    meta: {
      title: 'sRating | Projected NCAA tournament bracket',
      description: 'Is your team in? See the men\'s NCAA tournament as if the season ended today: every seed, the bubble and how many teams each conference gets. Updated as games finish. Free.',
    },
    onHome: true,
  },
  {
    slug: 'fantasy',
    name: 'Fantasy',
    headline: 'More fun with friends',
    promise: 'Start a league, invite your friends and play all season. Or jump into a free pool.',
    summary: 'Leagues and free pools to play with friends.',
    cta: { label: 'See the free pools', path: 'fantasy' },
    price: 'Our pools are free. You need an account to play.',
    points: [
      { title: 'Survivor', body: 'Choose one team to win each round. Get it wrong and you are out. You can only use a team once.' },
      { title: 'Draft', body: 'Draft 8 players live with your friends. They score on how they really play.' },
      { title: 'Bracket', body: 'Fill out your bracket before the first game, then see who knows best.' },
    ],
    questions: [
      { question: 'Which sports can I play?', answer: 'Survivor works for college basketball, college football and the NBA. Draft and bracket leagues are for college basketball.' },
      { question: 'Can I keep my league private?', answer: 'Yes. Keep it to the friends you invite, or make it public so anyone can join.' },
      { question: 'What if I forget a survivor round?', answer: 'You get a reminder about an hour before the deadline. Miss it, and you get one of the best teams you have left.' },
    ],
    post: { href: '/blog/survivor-fantasy', title: 'How survivor works' },
    meta: {
      title: 'sRating | Fantasy leagues for college basketball, football and the NBA',
      description: 'Play survivor, draft and bracket leagues with your friends, or join a free pool. For college basketball, college football and the NBA.',
    },
    onHome: false,
  },
];

export const getFeature = (slug: string): Feature | null => features.find((feature) => feature.slug === slug) || null;

export const getFeaturePath = (slug: FeatureSlug): string => `/features/${slug}`;

/** The one after this in the list, wrapping round, so a reader can go through them all. */
export const getNextFeature = (slug: FeatureSlug): Feature => features[(features.findIndex((feature) => feature.slug === slug) + 1) % features.length];

/** Where a button goes, given the sport segment the visitor is in. */
export const getCtaPath = (cta: FeatureCta, sport: string): string => (
  cta.path.startsWith('/') ? cta.path : `/${cta.sport || sport}/${cta.path}`
);

/** The picture a shared link shows. */
export const getShareImage = (slug: FeatureSlug | 'hub'): string => `/static/images/features/share/${slug}.jpg`;
