import { Fantasy, General } from '@srating-io/types';
import type { Projection } from '@/lib/bracket/types';

/** The seed that hosts each round 1 slot, in the order the shared layout draws them. */
const SLOT_SEEDS = [[1, 16], [8, 9], [5, 12], [4, 13], [6, 11], [3, 14], [7, 10], [2, 15]];

/**
 * Turns a projected field into the rows the bracket layout draws.
 */
class Bracket {
  constructor({ projection, season }: { projection: Projection; season: number; }) {
    this.projection = projection;
    this.season = season;
  }

  private projection: Projection;

  private season: number;

  public getBracketTeams(): General.BracketTeams {
    const bracket_teams: General.BracketTeams = {};

    for (const row of this.projection.field) {
      bracket_teams[row.team_id] = {
        bracket_team_id: row.team_id,
        team_id: row.team_id,
        season: this.season,
        region: row.region,
        round: 1,
        seed: row.seed,
        current: 1,
        predicted: 1,
        is_play_in: row.is_play_in ? 1 : 0,
      } as General.BracketTeam;
    }

    return bracket_teams;
  }

  /**
   * All 63 slots, with teams in round 1 only. A side still waiting on a play-in stays empty, and
   * the layout shows both of its teams from the bracket teams.
   */
  public getSlots(): Fantasy.FantasyBracketSlots {
    const slots: Fantasy.FantasyBracketSlots = {};
    const { regions, field } = this.projection;

    const getTeamID = (region: string, seed: number): string | null => {
      const rows = field.filter((row) => row.region === region && row.seed === seed);

      return rows.length === 1 ? rows[0].team_id : null;
    };

    const add = (region: string, round: number, slot: number, parents: string[]): string => {
      const id = `${region}_${round}_${slot}`;
      const seeds = round === 1 ? SLOT_SEEDS[slot - 1] : null;

      slots[id] = {
        fantasy_bracket_slot_id: id,
        region,
        round,
        slot,
        first_parent_fantasy_bracket_slot_id: parents[0] || null,
        second_parent_fantasy_bracket_slot_id: parents[1] || null,
        child_fantasy_bracket_slot_id: null,
        actual_first_team_id: seeds ? getTeamID(region, seeds[0]) : null,
        actual_second_team_id: seeds ? getTeamID(region, seeds[1]) : null,
      } as unknown as Fantasy.FantasyBracketSlot;

      for (const parent of parents) {
        slots[parent].child_fantasy_bracket_slot_id = id;
      }

      return id;
    };

    const region_champions = regions.map((region) => {
      let previous = SLOT_SEEDS.map((_, i) => add(region, 1, i + 1, []));

      for (let round = 2; round <= 4; round++) {
        const parents = previous;
        previous = Array.from({ length: parents.length / 2 }, (_, i) => add(region, round, i + 1, [parents[i * 2], parents[i * 2 + 1]]));
      }

      return previous[0];
    });

    // regions run in the order of their top seed: 1 and 4 share a side of the final four, as do 2 and 3
    const first = add('National', 5, 1, [region_champions[0], region_champions[3]]);
    const second = add('National', 5, 2, [region_champions[1], region_champions[2]]);
    add('National', 6, 1, [first, second]);

    return slots;
  }
}

export default Bracket;
