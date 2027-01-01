'use client';

import { updateDataKey as updateDataKeyDisplay } from '@/redux/features/display-slice';
import { InitialState as InitialStatePlayer, InitialStateKeys as InitialStateKeysPlayer, resetDataKey as resetDataKeyPlayer, reset as resetPlayer, setDataKey as setDataKeyPlayer } from '@/redux/features/player-slice';
import { reset as resetCompare, setDataKey as setDataKeyCompare, InitialStateKeys as InitialStateKeysCompare, InitialState as InitialStateCompare } from '@/redux/features/compare-slice';
import { reset as resetCoach, setDataKey as setDataKeyCoach, InitialStateKeys as InitialStateKeysCoach, InitialState as InitialStateCoach } from '@/redux/features/coach-slice';
import { reset as resetConference, setDataKey as setDataKeyConference, InitialStateKeys as InitialStateKeysConference, InitialState as InitialStateConference } from '@/redux/features/conference-slice';
import { reset as resetTeam, setDataKey as setDataKeyTeam, InitialStateKeys as InitialStateKeysTeam, InitialState as InitialStateTeam } from '@/redux/features/team-slice';
import { reset as resetGames } from '@/redux/features/games-slice';
import { reset as resetGame, setDataKey as setDataKeyGame, InitialStateKeys as InitialStateKeysGame, InitialState as InitialStateGame } from '@/redux/features/game-slice';
import { reset as resetPicks, setDataKey as setDataKeyPicks, InitialStateKeys as InitialStateKeysPicks, InitialState as InitialStatePicks } from '@/redux/features/picks-slice';
import { AppDispatch } from '@/redux/store';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { TransitionStartFunction } from 'react';
import { InitialState as InitialStateRanking, InitialStateKeys as InitialStateKeysRanking, resetDataKey as resetDataKeyRanking, reset as resetRanking, setDataKey as setDataKeyRanking } from '@/redux/features/ranking-slice';
import { setLoading } from '@/redux/features/loading-slice';
import { reset as resetFantasy, setDataKey as setDataKeyFantasy, InitialStateKeys as InitialStateKeysFantasy, InitialState as InitialStateFantasy, stateController as FantasyStateController } from '@/redux/features/fantasy-slice';
import { resetDataKey as resetDataKeyUser, setDataKey as setDataKeyUser, InitialStateKeys as InitialStateKeysUser, InitialState as InitialStateUser, stateController as UserStateController } from '@/redux/features/user-slice';
import { reset as resetFantasyGroup, setDataKey as setDataKeyFantasyGroup, InitialStateKeys as InitialStateKeysFantasyGroup, InitialState as InitialStateFantasyGroup, stateController as FantasyGroupStateController } from '@/redux/features/fantasy_group-slice';
import { reset as resetFantasyEntry, setDataKey as setDataKeyFantasyEntry, InitialStateKeys as InitialStateKeysFantasyEntry, InitialState as InitialStateFantasyEntry, stateController as FantasyEntryStateController } from '@/redux/features/fantasy_entry-slice';
import { reset as resetBracket, setDataKey as setDataKeyBracket, InitialStateKeys as InitialStateKeysBracket, InitialState as InitialStateBracket } from '@/redux/features/bracket-slice';
import { setDataKey as setDataKeyDashboard, InitialStateKeys as InitialStateKeysDashboard, InitialState as InitialStateDashboard, stateController as DashboardStateController } from '@/redux/features/dashboard-slice';

// todo remove nextjs router :D

// todo need to collapse all this into 1 or 2 functions, pass a table and id, then function does the rest. path should be determined based on the data instead

// if the router does not appear to be working correctly,
// make sure the path starts with "/" , or it does stupid stuff

class Navigation {
  constructor(
    private dispatch: AppDispatch,
    private router: AppRouterInstance,
    private pathName: string,
    private startTransition: TransitionStartFunction,
    public isPending: boolean,
  ) {
    this.dispatch = dispatch;
    this.router = router;
    this.pathName = pathName;
    this.startTransition = startTransition;
    this.isPending = isPending;
  }

  public getRouter() {
    return this.router;
  }

  /**
   * Switch something on the page the visitor is already on. `set` writes one key to that page's slice,
   * which also writes the url.
   */
  private changeView(name: string, path: string, args: object, set: (key: string, value: unknown) => void, onRouter: null | undefined | (() => void)) {
    if (!this.pathName.includes(path)) {
      throw new Error(`${name} only usable when already navigated to ${path}`);
    }

    for (const key in args) {
      set(key, args[key]);
    }

    // a subview belongs to the view it was picked on
    if ('view' in args && !('subview' in args)) {
      set('subview', null);
    }

    set('loadingView', true);

    this.startTransition(() => {
      this.router.replace(`${this.pathName}${window.location.search}`);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to a compare page,
   * reset the state to be fresh beforehand
   */
  public compare(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(resetCompare(false));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to something on a compare view. Must already be on compare view
   */
  public compareView<K extends InitialStateKeysCompare>(args: Pick<InitialStateCompare, K>, onRouter: null | undefined | (() => void) = null) {
    this.changeView('compareView', '/compare', args, (key, value) => {
      this.dispatch(setDataKeyCompare({ key: key as K, value: value as InitialStateCompare[K] }));
    }, onRouter);
  }

  /**
   * Navigate to a player page,
   * reset the state to be fresh beforehand
   */
  public player(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      // this.dispatch(stateThunk({ router: this.getRouter() }));
      this.dispatch(resetPlayer(false));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to something on a player view. Must already be on player view
   */
  public playerView<K extends InitialStateKeysPlayer>(args: Pick<InitialStatePlayer, K>, onRouter: null | undefined | (() => void) = null) {
    if (!this.pathName.includes('player')) {
      throw new Error('playerView only usable when already navigated to player');
    }

    for (const key in args) {
      this.dispatch(setDataKeyPlayer({ key, value: args[key] }));
    }


    // these MUST always be set this way if the view changes
    if ('view' in args) {
      this.dispatch(setDataKeyPlayer({ key: 'subview', value: null }));
      this.dispatch(resetDataKeyPlayer('trendsSeasons'));
      this.dispatch(resetDataKeyPlayer('trendsBoxscoreLine'));
      this.dispatch(resetDataKeyPlayer('trendsColumn'));
    }


    this.dispatch(setDataKeyPlayer({ key: 'loadingView', value: true }));

    // player slice handles this now, but just refetch it here for stupid nextjs router
    const current = new URLSearchParams(window.location.search);
    const search = current.toString();
    const query = search ? `?${search}` : '';

    this.startTransition(() => {
      this.router.replace(`${this.pathName}${query}`);
      if (onRouter) {
        onRouter();
      }
    });
  }


  /**
   * Navigate to a coach page,
   * reset the state to be fresh beforehand
   */
  public coach(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(resetCoach(false));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to something on a coach view. Must already be on coach view
   */
  public coachView<K extends InitialStateKeysCoach>(args: Pick<InitialStateCoach, K>, onRouter: null | undefined | (() => void) = null) {
    this.changeView('coachView', '/coach/', args, (key, value) => {
      this.dispatch(setDataKeyCoach({ key: key as K, value: value as InitialStateCoach[K] }));
    }, onRouter);
  }

  /**
   * Navigate to a conference page,
   * reset the state to be fresh beforehand
   */
  public conference(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(resetConference(false));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to something on a conference view. Must already be on conference view
   */
  public conferenceView<K extends InitialStateKeysConference>(args: Pick<InitialStateConference, K>, onRouter: null | undefined | (() => void) = null) {
    this.changeView('conferenceView', '/conference/', args, (key, value) => {
      this.dispatch(setDataKeyConference({ key: key as K, value: value as InitialStateConference[K] }));
    }, onRouter);
  }

  /**
   * Navigate to a team page,
   * reset the state to be fresh beforehand
   */
  public team(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(resetTeam(false));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to something on a team view. Must already be on team view
   */
  public teamView<K extends InitialStateKeysTeam>(args: Pick<InitialStateTeam, K>, onRouter: null | undefined | (() => void) = null) {
    this.changeView('teamView', '/team/', args, (key, value) => {
      this.dispatch(setDataKeyTeam({ key: key as K, value: value as InitialStateTeam[K] }));
    }, onRouter);
  }

  /**
   * Navigate to a singular game page (/sports/games/abc),
   * reset the state to be fresh beforehand
   */
  public game(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(resetGame(false));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to something on a game view. Must already be on game view
   */
  public gameView<K extends InitialStateKeysGame>(args: Pick<InitialStateGame, K>, onRouter: null | undefined | (() => void) = null) {
    this.changeView('gameView', '/games/', args, (key, value) => {
      this.dispatch(setDataKeyGame({ key: key as K, value: value as InitialStateGame[K] }));
    }, onRouter);
  }

  /**
   * Navigate to the ranking page
   */
  public ranking(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(resetRanking(false));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  public rankingView<K extends InitialStateKeysRanking>(args: Pick<InitialStateRanking, K>, onRouter: null | undefined | (() => void) = null) {
    if (!this.pathName.includes('ranking')) {
      throw new Error('rankingView only usable when already navigated to ranking');
    }

    for (const key in args) {
      this.dispatch(setDataKeyRanking({ key, value: args[key] }));
    }


    // these MUST always be set this way if the view changes
    if ('view' in args) {
      this.dispatch(resetDataKeyRanking('data'));
      this.dispatch(resetDataKeyRanking('customColumns'));
      this.dispatch(updateDataKeyDisplay({ key: 'positions', value: [] }));
      this.dispatch(resetDataKeyRanking('order'));
      this.dispatch(resetDataKeyRanking('orderBy'));
      this.dispatch(resetDataKeyRanking('tableScrollTop'));
      this.dispatch(resetDataKeyRanking('columnView'));
      this.dispatch(resetDataKeyRanking('filteredRows'));
      this.dispatch(resetDataKeyRanking('searchValue'));
      this.dispatch(resetDataKeyRanking('career'));
      this.dispatch(resetDataKeyRanking('career_active'));
    }


    this.dispatch(setDataKeyRanking({ key: 'loadingView', value: true }));

    // player slice handles this now, but just refetch it here for stupid nextjs router
    const current = new URLSearchParams(window.location.search);
    const search = current.toString();
    const query = search ? `?${search}` : '';

    this.startTransition(() => {
      this.router.replace(`${this.pathName}${query}`);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to the games (scores) page
   */
  public games(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(resetGames(false));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to a picks page,
   * reset the state to be fresh beforehand
   */
  public picks(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(resetPicks(false));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to something on a picks view. Must already be on picks view
   */
  public picksView<K extends InitialStateKeysPicks>(args: Pick<InitialStatePicks, K>, onRouter: null | undefined | (() => void) = null) {
    if (!this.pathName.includes('projections')) {
      throw new Error('picksView only usable when already navigated to projections');
    }

    for (const key in args) {
      this.dispatch(setDataKeyPicks({ key, value: args[key] }));
    }


    // these MUST always be set this way if the view changes
    if ('view' in args) {
      // nothing here yet
    }

    this.dispatch(setDataKeyPicks({ key: 'loadingView', value: true }));


    // picks slice handles this now, but just refetch it here for stupid nextjs router
    const current = new URLSearchParams(window.location.search);
    const search = current.toString();
    const query = search ? `?${search}` : '';

    this.startTransition(() => {
      this.router.replace(`${this.pathName}${query}`);
      if (onRouter) {
        onRouter();
      }
    });
  }



  /**
   * Navigate to the fantasy page,
   * reset the state to be fresh beforehand
   */
  public fantasy(path: string, onRouter: null | undefined | (() => void) = null, pushState = true) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      // this.dispatch(stateThunk({ router: this.getRouter() }));
      this.dispatch(resetFantasy(false));
    }
    this.startTransition(() => {
      this.router[pushState ? 'push' : 'replace'](path);
      if (onRouter) {
        onRouter();
      }
    });
  }


  /**
   * Navigate to the bracket projection page,
   * reset the state to be fresh beforehand
   */
  public bracket(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(resetBracket(false));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Switch tabs on the bracket projection page. Must already be on it
   */
  public bracketView<K extends InitialStateKeysBracket>(args: Pick<InitialStateBracket, K>) {
    if (!this.pathName.endsWith('/bracket')) {
      throw new Error('bracketView only usable when already navigated to bracket');
    }

    for (const key in args) {
      this.dispatch(setDataKeyBracket({ key, value: args[key] }));
    }

    this.dispatch(setDataKeyBracket({ key: 'loadingView', value: true }));

    this.startTransition(() => {
      // the slice already pushed this url, so replace it rather than adding it twice
      this.router.replace(`${this.pathName}${window.location.search}`);
    });
  }


  /**
   * Navigate to something on a fantasy view. Must already be on fantasy view
   */
  public fantasyView<K extends InitialStateKeysFantasy>(args: Pick<InitialStateFantasy, K>, onRouter: null | undefined | (() => void) = null) {
    if (!this.pathName.includes('fantasy')) {
      throw new Error('fantasyView only usable when already navigated to fantasy');
    }

    let pushState = false;

    const stateController = FantasyStateController;

    for (const key in args) {
      this.dispatch(setDataKeyFantasy({ key, value: args[key] }));
      if (!pushState) {
        pushState = stateController.isKeyPushState(key);
      }
    }


    // these MUST always be set this way if the view changes
    if ('view' in args) {
      // nothing here yet
    }

    this.dispatch(setDataKeyFantasy({ key: 'loadingView', value: true }));


    // picks slice handles this now, but just refetch it here for stupid nextjs router
    const current = new URLSearchParams(window.location.search);
    const search = current.toString();
    const query = search ? `?${search}` : '';

    this.startTransition(() => {
      this.router[(pushState ? 'push' : 'replace')](`${this.pathName}${query}`);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to the fantasy page,
   * reset the state to be fresh beforehand
   */
  public fantasy_group(path: string, onRouter: null | undefined | (() => void) = null, pushState = true) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(resetFantasyGroup(false));
    }

    this.startTransition(() => {
      this.router[pushState ? 'push' : 'replace'](path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to something on a fantasy group view. Must already be on fantasy view
   */
  public fantasyGroupView<K extends InitialStateKeysFantasyGroup>(args: Pick<InitialStateFantasyGroup, K>, onRouter: null | undefined | (() => void) = null) {
    if (!this.pathName.includes('fantasy_group')) {
      throw new Error('fantasyGroupView only usable when already navigated to fantasy_group');
    }

    let pushState = false;

    const stateController = FantasyGroupStateController;

    for (const key in args) {
      this.dispatch(setDataKeyFantasyGroup({ key, value: args[key] }));
      if (!pushState) {
        pushState = stateController.isKeyPushState(key);
      }
    }


    // these MUST always be set this way if the view changes
    if ('view' in args && !('fantasy_entry_id' in args)) {
      // or the next trip to survivor opens on the entry last viewed
      this.dispatch(setDataKeyFantasyGroup({ key: 'fantasy_entry_id', value: null }));
    }

    this.dispatch(setDataKeyFantasyGroup({ key: 'loadingView', value: true }));


    // picks slice handles this now, but just refetch it here for stupid nextjs router
    const current = new URLSearchParams(window.location.search);
    const search = current.toString();
    const query = search ? `?${search}` : '';

    this.startTransition(() => {
      this.router[(pushState ? 'push' : 'replace')](`${this.pathName}${query}`);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to something on a fantasy entry view. Must already be on a fantasy entry view.
   *
   * Unlike the group view this never raises `loadingView`: the tabs only pick a section of data
   * the client load already holds, so blanking the page for a fetch that never happens would
   * leave the spinner up until the next render.
   */
  public fantasyEntryView<K extends InitialStateKeysFantasyEntry>(args: Pick<InitialStateFantasyEntry, K>, onRouter: null | undefined | (() => void) = null) {
    if (!this.pathName.includes('fantasy_entry')) {
      throw new Error('fantasyEntryView only usable when already navigated to fantasy_entry');
    }

    let pushState = false;

    const stateController = FantasyEntryStateController;

    for (const key in args) {
      this.dispatch(setDataKeyFantasyEntry({ key, value: args[key] }));
      if (!pushState) {
        pushState = stateController.isKeyPushState(key);
      }
    }

    const current = new URLSearchParams(window.location.search);
    const search = current.toString();
    const query = search ? `?${search}` : '';

    this.startTransition(() => {
      this.router[(pushState ? 'push' : 'replace')](`${this.pathName}${query}`);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to the fantasy entry page,
   * reset the state to be fresh beforehand
   */
  public fantasy_entry(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(resetFantasyEntry(false));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }


  /**
   * Navigate to the account user page,
   * DO NOT reset the user state before hand, only the account loaded part
   */
  public user(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
      this.dispatch(setDataKeyUser({ key: 'loadedAccount', value: false }));
      // this.dispatch(resetDataKeyUser({ key: 'fa', value: false }));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to something on a user view. Must already be on user view
   */
  public userView<K extends InitialStateKeysUser>(args: Pick<InitialStateUser, K>, onRouter: null | undefined | (() => void) = null) {
    if (!this.pathName.includes('account')) {
      throw new Error('userView only usable when already navigated to player');
    }

    for (const key in args) {
      this.dispatch(setDataKeyUser({ key, value: args[key] }));
    }


    // these MUST always be set this way if the view changes
    if ('view' in args) {
      // nothing atm
    }


    this.dispatch(setDataKeyUser({ key: 'loadingView', value: true }));

    // user slice handles this now, but just refetch it here for stupid nextjs router
    const current = new URLSearchParams(window.location.search);
    const search = current.toString();
    const query = search ? `?${search}` : '';

    this.startTransition(() => {
      this.router.replace(`${this.pathName}${query}`);
      if (onRouter) {
        onRouter();
      }
    });
  }
  /**
   * Navigate to the dictionary, which is its own route rather than a dashboard view.
   *
   * Deliberately resets nothing. The dictionary slice is the app-wide reference data every page
   * reads -- conferences, organizations, divisions, terminologies -- loaded once by the dictionary
   * handler. Clearing it here would empty the pickers across the whole app, so the route loads its
   * own rows and leaves the slice alone.
   */
  public dictionary(path: string, onRouter: null | undefined | (() => void) = null) {
    if (this.pathName !== path) {
      this.dispatch(setLoading(true));
    }
    this.startTransition(() => {
      this.router.push(path);
      if (onRouter) {
        onRouter();
      }
    });
  }

  /**
   * Navigate to something on a dashboard view. Must already be on the dashboard.
   */
  public dashboardView<K extends InitialStateKeysDashboard>(args: Pick<InitialStateDashboard, K>, onRouter: null | undefined | (() => void) = null) {
    if (!this.pathName.includes('dashboard')) {
      throw new Error('dashboardView only usable when already navigated to the dashboard');
    }

    let pushState = false;

    const stateController = DashboardStateController;

    /**
     * Changing which panel is showing abandons whichever row was open in the old one. It is dropped
     * before the rest of the args so the history entry that drop pushes still carries the old view,
     * which is where the back button should land -- on the bug, not on the panel just left.
     *
     * The url is the check rather than the slice because nothing here can read state, and clearing
     * a row that was never open would push an entry that goes nowhere.
     */
    if (
      'view' in args &&
      !('audit_gui_id' in args) &&
      new URLSearchParams(window.location.search).get('audit_gui_id')
    ) {
      this.dispatch(setDataKeyDashboard({ key: 'audit_gui_id', value: '' }));
    }

    for (const key in args) {
      this.dispatch(setDataKeyDashboard({ key, value: args[key] }));
      if (!pushState) {
        pushState = stateController.isKeyPushState(key);
      }
    }

    this.dispatch(setDataKeyDashboard({ key: 'loadingView', value: true }));

    // the slice has already written the params; read them back for the router
    const current = new URLSearchParams(window.location.search);
    const search = current.toString();
    const query = search ? `?${search}` : '';

    this.startTransition(() => {
      this.router[pushState ? 'push' : 'replace'](`${this.pathName}${query}`);
      if (onRouter) {
        onRouter();
      }
    });
  }
}

export default Navigation;
