import { General } from '@srating-io/types';

/** One team's trip into the venue, as the travel map draws it. */
export type TravelRoute = {
  team_id: string;
  name: string;
  color: string;
  from: General.Location;
  miles: number;
};

/** What every map provider is handed. The chips, legend and credits live in TravelMap. */
export type TravelMapProviderProps = {
  venue: General.Location;
  routes: TravelRoute[];
  // ALL_ROUTES or a team_id
  selected: string;
  // the provider cannot draw (refused, no webgl, no style); TravelMap moves to the next one
  onUnavailable: () => void;
};

export const ALL_ROUTES = 'all';

export const MAP_HEIGHT = 300;
