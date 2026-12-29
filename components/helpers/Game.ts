// import { Game as GameType } from '@/types/general';

import Team from './Team';
import Organization from './Organization';
import { Bookmakers } from '@/types/general';
import Odds from './Odds';
import { Color, Dates } from '@esmalley/ts-utils';
import { useTheme } from '@esmalley/react-material-ui';
import { General } from '@srating-io/types';

// building a formatter is the slow part, and a scores page prints a time per tile
const clockFormatters: Record<string, Intl.DateTimeFormat> = {};

const getClock = (date: Date, timeZone?: string): { hours: number; minutes: number; } => {
  if (!timeZone) {
    return { hours: date.getHours(), minutes: date.getMinutes() };
  }

  if (!clockFormatters[timeZone]) {
    clockFormatters[timeZone] = new Intl.DateTimeFormat('en-US', {
      timeZone, hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    });
  }

  const parts = clockFormatters[timeZone].formatToParts(date);
  const read = (type: string) => +(parts.find((part) => part.type === type)?.value || 0);

  return { hours: read('hour'), minutes: read('minute') };
};


/**
 * This class helps simplify the Game logic
 */
class Game {
  constructor({ game }) {
    this.game = game;
  }

  private game;

  getGame() {
    return this.game;
  }

  /**
   * Is the game in progress?
   */
  isInProgress(): boolean {
    return (this.getGame().status !== 'pre' && this.getGame().status !== 'final' && this.getGame().status !== 'postponed' && this.getGame().status !== 'cancelled');
  }

  /**
   * Is the game final?
   */
  isFinal(): boolean {
    return (this.getGame().status === 'final');
  }

  /**
   * Is the game played on a neutral court?
   */
  isNeutralSite(): boolean {
    return (+this.getGame().neutral_site === 1);
  }

  isPreSeason(): boolean {
    return (this.getGame().game_type_terminology_id === '068b22b0-5623-11f1-8ce7-46e166b0a263');
  }

  /**
   * Get the friendly formatted start date of the game. Date tokens only, see getStartDatetime.
   * Reads `start_date`, the day it was played: an evening tip off is already the next day in utc.
   */
  getStartDate(opt_format?: string | null): string {
    return Dates.format(`${this.getGame().start_date.split('T')[0]} 12:00:00`, opt_format || 'M jS');
  }

  /**
   * Get the start date and time, in the zone of whoever is running this
   */
  getStartDatetime(format: string): string {
    return Dates.format(Dates.parse(this.getGame().start_datetime, true), format);
  }

  /**
   * Get the start time or status or time remaining in game
   * @param timeZone from useDisplayTimeZone, for anything the server also renders
   */
  getTime(timeZone?: string): string {
    let startTime = 'Unknown';
    if (this.isFinal()) {
      startTime = 'Final';
    } else if (this.isInProgress()) {
      startTime = this.getGameTime();
    } else if (this.getGame().status === 'pre') {
      startTime = this.getStartTime(timeZone);
    } else if (this.getGame().status === 'postponed') {
      startTime = 'Postponed';
    } else if (this.getGame().status === 'cancelled') {
      startTime = 'Cancelled';
    }

    return startTime;
  }

  /**
   * Get the start time of a game
   */
  getStartTime(timeZone?: string): string {
    const date = new Date(this.getGame().start_timestamp * 1000);
    const { hours, minutes } = getClock(date, timeZone);
    let startTime = `${((hours % 12) || 12) + (minutes ? `:${minutes.toString().length === 1 ? '0' : ''}${minutes}` : '')} ${hours < 12 ? 'am' : 'pm'} `;
    if (hours >= 2 && hours <= 6) {
      startTime = 'TBA';
    }

    return startTime;
  }

  /**
   * Get the time remaining in game
   */
  getGameTime(): string {
    const period = this.getGame().current_period;
    if (
      (this.getGame().clock === '00:00' || this.getGame().clock === '00:00.00') &&
      period &&
      (
        (Organization.getCBBID() === this.getGame().organization_id && period.toUpperCase() === '2ND') ||
        (Organization.getCFBID() === this.getGame().organization_id && period.toUpperCase() === '4TH')
      ) &&
      this.getGame().home_score !== this.getGame().away_score
    ) {
      return 'Finalizing game...';
    }

    if (
      (
        (this.getGame().clock === '00:00' || this.getGame().clock === '00:00.00') &&
        period &&
        (
          (Organization.getCBBID() === this.getGame().organization_id && period.toUpperCase() === '1ST')
        ) &&
        +this.getGame().home_score !== 0 &&
        +this.getGame().away_score !== 0
      ) ||
      (
        this.getGame().clock === '20:00' &&
        period &&
        (
          (Organization.getCBBID() === this.getGame().organization_id && period.toUpperCase() === '2ND')
        ) &&
        +this.getGame().home_score !== 0 &&
        +this.getGame().away_score !== 0
      )
    ) {
      return 'Half';
    }

    let text = '';

    if (this.getGame().clock) {
      text += this.getGame().clock;
    }

    if (period) {
      text += (text.length ? ' ' : '') + period;
    }

    if (!text) {
      return 'Live';
    }

    return text;
  }

  /**
   * Get the network of the game
   */
  getNetwork(): string | null {
    if (this.getGame().network) {
      return this.getGame().network;
    }
    return null;
  }

  /**
   * Return the number to display next to a team
   * Ex: 1 Purdue
   * @param  {string} side            home or away
   * @param  {string} rankDisplay     the column to display
   */
  getTeamRank(side: string, rankDisplay: string): number | null {
    if (
      rankDisplay &&
      this.getGame() &&
      this.getGame()[`${side}_team_id`] &&
      this.getGame().teams &&
      this.getGame()[`${side}_team_id`] in this.getGame().teams &&
      this.getGame().teams[this.getGame()[`${side}_team_id`]].ranking &&
      this.getGame().teams[this.getGame()[`${side}_team_id`]].ranking[rankDisplay]
    ) {
      return this.getGame().teams[this.getGame()[`${side}_team_id`]].ranking[rankDisplay];
    }
    return null;
  }

  /**
   * Get the team name
   * @param  {string} side home or away
   */
  getTeamName(side: string): string {
    let name = 'Unknown';
    if (
      this.getGame() &&
      this.getGame()[`${side}_team_id`] &&
      this.getGame().teams &&
      this.getGame()[`${side}_team_id`] in this.getGame().teams
    ) {
      const team = this.getGame().teams[this.getGame()[`${side}_team_id`]];
      name = new Team({ team }).getName();
    }

    return name;
  }

  /**
   * Get the team short
   * @param  {string} side home or away
   */
  getTeamNameShort(side: string): string {
    let name = 'UNK';
    if (
      this.getGame() &&
      this.getGame()[`${side}_team_id`] &&
      this.getGame().teams &&
      this.getGame()[`${side}_team_id`] in this.getGame().teams
    ) {
      const team = this.getGame().teams[this.getGame()[`${side}_team_id`]];
      name = new Team({ team }).getNameShort();
    }

    return name;
  }

  /**
   * Get the teams conference name
   * @param {string} side
   */
  getTeamConference(side: string, conferences): string {
    let name = 'Unknown';
    if (
      this.getGame() &&
      this.getGame()[`${side}_team_id`] &&
      this.getGame().teams &&
      this.getGame()[`${side}_team_id`] in this.getGame().teams
    ) {
      const team = this.getGame().teams[this.getGame()[`${side}_team_id`]];
      name = new Team({ team }).getConference(conferences);
    }

    return name;
  }

  /**
   * Get the teams short conference name
   * This doesnt really work with BIG TEN vs BIG EAST, ETC... probably need to curate the list myself
   * @param {string} side
   * @return {string}
   */
  // getTeamConferenceShort(side) {
  //   let name = 'UNK';
  //   if (
  //     this.getGame() &&
  //     this.getGame()[side + '_team_id'] &&
  //     this.getGame().teams &&
  //     this.getGame()[side + '_team_id'] in this.getGame().teams
  //   ) {
  //     const team = this.getGame().teams[this.getGame()[side + '_team_id']];
  //     name = new Team({'team': team}).getConferenceShort();
  //   }

  //   return name;
  // }


  /**
   * Get the bookmakers lines object
   */
  getBookMakers(): Bookmakers | null {
    if (
      this.getGame().odds &&
      this.getGame().odds.live &&
      this.getGame().odds.live.json_bookmakers
    ) {
      return this.getGame().odds.live.json_bookmakers;
    }

    if (
      this.getGame().odds &&
      this.getGame().odds.pre &&
      this.getGame().odds.pre.json_bookmakers
    ) {
      return this.getGame().odds.pre.json_bookmakers;
    }

    return null;
  }


  /**
   * Get the pre-game money line odds
   * @param  {string} side home or away
   */
  getPreML(side: string): string {
    if (
      this.getGame().odds &&
      this.getGame().odds.pre &&
      this.getGame().odds.pre[`money_line_${side}`]
    ) {
      return this.getGame().odds.pre[`money_line_${side}`];
    }

    return '-';
  }

  /**
   * Get the pre-game spread odds
   * @param  {string} side home or away
   * @return {string}
   */
  getPreSpread(side) {
    if (
      this.getGame().odds &&
      this.getGame().odds.pre &&
      this.getGame().odds.pre[`spread_${side}`]
    ) {
      return this.getGame().odds.pre[`spread_${side}`];
    }

    return '-';
  }

  /**
   * Get the pre-game over odds
   * @return {string}
   */
  getPreOver() {
    if (
      this.getGame().odds &&
      this.getGame().odds.pre &&
      this.getGame().odds.pre.over
    ) {
      return this.getGame().odds.pre.over;
    }

    return '-';
  }

  /**
   * Get the pre-game under odds
   * @return {string}
   */
  getPreUnder() {
    if (
      this.getGame().odds &&
      this.getGame().odds.pre &&
      this.getGame().odds.pre.under
    ) {
      return this.getGame().odds.pre.under;
    }

    return '-';
  }

  /**
   * Get the live money line odds
   * @param  {string} side home or away
   * @return {string}
   */
  getLiveML(side) {
    if (
      this.isInProgress() &&
      this.getGame().odds &&
      this.getGame().odds.live &&
      this.getGame().odds.live[`money_line_${side}`] &&
      this.getGame().odds.live[`money_line_${side}`] > -9000
    ) {
      return this.getGame().odds.live[`money_line_${side}`];
    }

    return '-';
  }

  /**
   * Get the live spread odds
   * @param  {string} side home or away
   * @return {string}
   */
  getLiveSpread(side) {
    if (
      this.isInProgress() &&
      this.getGame().odds &&
      this.getGame().odds.live &&
      this.getGame().odds.live[`spread_${side}`]
    ) {
      return this.getGame().odds.live[`spread_${side}`];
    }

    return '-';
  }

  /**
   * Get the live over odds
   * @return {string}
   */
  getLiveOver() {
    if (
      this.isInProgress() &&
      this.getGame().odds &&
      this.getGame().odds.live &&
      this.getGame().odds.live.over
    ) {
      return this.getGame().odds.live.over;
    }

    return '-';
  }

  /**
   * Get the live under odds
   * @return {string}
   */
  getLiveUnder() {
    if (
      this.isInProgress() &&
      this.getGame().odds &&
      this.getGame().odds.live &&
      this.getGame().odds.live.under
    ) {
      return this.getGame().odds.live.under;
    }

    return '-';
  }

  won(side) {
    const otherSide = (side === 'away' ? 'home' : 'away');
    if (
      this.isFinal() &&
      this.game[`${side}_score`] > this.game[`${otherSide}_score`]
    ) {
      return true;
    }

    return false;
  }

  coveredSpread(side) {
    const otherSide = (side === 'away' ? 'home' : 'away');
    const spread = this.getPreSpread(side);
    if (
      this.isFinal() &&
      (this.game[`${side}_score`] - this.game[`${otherSide}_score`]) > (spread * -1)
    ) {
      return true;
    }

    return false;
  }

  coveredOver() {
    const over = this.getPreOver();
    if (
      this.isFinal() &&
      (this.getGame().home_score + this.getGame().away_score) > over
    ) {
      return true;
    }

    return false;
  }

  coveredUnder() {
    const under = this.getPreUnder();
    if (
      this.isFinal() &&
      (this.getGame().home_score + this.getGame().away_score) < under
    ) {
      return true;
    }

    return false;
  }

  /**
   * Have the odds reversed since pre-game?
   * @param  {string} side home or away
   * @return {boolean}
   */
  oddsReversal(side) {
    let pre = 0;
    let live = 0;
    if (
      this.getGame().odds &&
      this.getGame().odds.pre &&
      (pre = +this.getGame().odds.pre[`money_line_${side}`]) &&
      this.isInProgress() &&
      this.getGame().odds &&
      this.getGame().odds.live &&
      (live = +this.getGame().odds.live[`money_line_${side}`]) &&
      (pre < 0 && live > 0 && live > 100)
    ) {
      return true;
    }

    return false;
  }


  /**
   * The market row the analysis should read.
   *
   * Live numbers only while the game is actually running and we have a live prediction to hold
   * against them - a final game reads its pre-game row. The -9000 floor mirrors the guard in
   * getLiveML. This is the only place pre-vs-live is decided.
   */
  getActiveOddsRow() {
    const { odds } = this.getGame();

    if (!odds) {
      return null;
    }

    if (
      this.getLivePrediction() &&
      odds.live &&
      odds.live.money_line_away > -9000 &&
      odds.live.money_line_home > -9000
    ) {
      return odds.live;
    }

    return odds.pre || null;
  }

  /**
   * The prediction from the same moment as the active market row. Our pre-game number against a
   * live market only says that the score has changed.
   */
  getActivePrediction(): General.Prediction | null {
    const { odds, prediction } = this.getGame();
    const row = this.getActiveOddsRow();

    return (row && row === odds.live ? this.getLivePrediction() : prediction) || null;
  }

  /**
   * The market sources attached to the active row.
   * Unlike getBookMakers this never hands back live sources for a finished game.
   */
  getActiveBookMakers(): Bookmakers | null {
    const row = this.getActiveOddsRow();

    return (row && row.json_bookmakers) || null;
  }

  /**
   * The two sided market probabilities with the overround removed.
   */
  getFairProbabilities() {
    const row = this.getActiveOddsRow();

    if (!row) {
      return null;
    }

    return Odds.getFairProbabilities({ away: row.money_line_away, home: row.money_line_home });
  }

  /**
   * The prediction for the game as it stands, or null when there is none to show.
   * Checks the status because the scores page merges refreshes onto the same game, so the last one outlives the final.
   */
  getLivePrediction(): General.Prediction | null {
    const { prediction_live } = this.getGame();

    if (!this.isInProgress() || !prediction_live || prediction_live.home_percentage === null) {
      return null;
    }

    return prediction_live;
  }

  /**
   * The side we favored before the game and its chance, eg "PUR 67%". Expects a prediction the viewer can see.
   */
  getPregameFavorite(): string {
    const { prediction } = this.getGame();
    const side = +prediction.away_percentage > +prediction.home_percentage ? 'away' : 'home';

    return `${this.getTeamNameShort(side)} ${(prediction[`${side}_percentage`] * 100).toFixed(0)}%`;
  }

  /**
   * The spread and total a prediction comes to, eg "PUR -7 | O148". Expects one with a projected score.
   */
  getPredictedLine({ away_score, home_score }): string {
    const spread = +(home_score - away_score).toFixed(0);

    return `${this.getTeamNameShort(spread < 0 ? 'away' : 'home')} ${-Math.abs(spread)} | O${(home_score + away_score).toFixed(0)}`;
  }

  /**
   * The model's projected win probability for a side, or null when there is no projection.
   */
  getModelProbability(side: string): number | null {
    const prediction = this.getActivePrediction();

    if (!prediction) {
      return null;
    }

    const value = prediction[`${side}_percentage`];

    if (value === null || value === undefined) {
      return null;
    }

    return value;
  }

  /**
   * How far the projection sits from the market on a side, in percentage points.
   */
  getEdge(side: string): number | null {
    const fair = this.getFairProbabilities();

    if (!fair) {
      return null;
    }

    return Odds.getEdge({
      modelProbability: this.getModelProbability(side),
      fairProbability: fair[side],
    });
  }

  /**
   * The side the model likes most relative to the market, and by how much.
   * Returns nulls rather than zeros when the comparison cannot be made at all.
   */
  getBestEdge(): { side: string | null; edge: number | null } {
    const away = this.getEdge('away');
    const home = this.getEdge('home');

    if (away === null || home === null) {
      return { side: null, edge: null };
    }

    return away >= home ? { side: 'away', edge: away } : { side: 'home', edge: home };
  }

  /**
   * Get the homeColor and awayColor for a game
   * @return {object} {homeColor: string, awayColor: string}
   */
  getColors() {
    // todo probably shouldnt have hooks in here
    const theme = useTheme();

    const { game } = this;

    let homeColor = game.teams[game.home_team_id].primary_color || theme.info.main;
    let awayColor = game.teams[game.away_team_id].primary_color === homeColor ? theme.info.main : game.teams[game.away_team_id].primary_color;

    if (!homeColor) {
      homeColor = theme.info.main;
    }

    if (!awayColor) {
      awayColor = theme.info.main;
    }

    if (Color.areColorsSimilar(homeColor, awayColor)) {
      const analogousColors = Color.getAnalogousColors(awayColor);
      let any = false;

      for (let i = 0; i < analogousColors.length; i++) {
        if (!Color.areColorsSimilar(homeColor, analogousColors[i])) {
          awayColor = analogousColors[i];
          any = true;
          break;
        }
      }

      if (!any) {
        awayColor = Color.invertColor(awayColor);
      }
    }

    return { homeColor, awayColor };
  }
}

export default Game;
