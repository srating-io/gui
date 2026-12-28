---
title: 'Travel: how far each team came to play'
excerpt: "Every game now shows where it is being played, how far each team traveled to get there, and how much travel each has piled up this season."
coverImage: null
date: '2026-12-06T12:00:00.000Z'
author:
  name: 'Evan S'
  picture: '/static/images/evan.png'
ogImage:
  url: null
---

A box score doesn't show what a team went through just to get to the game. One team slept in its
own bed, and the other flew across the country two days ago. So every game page now has travel.

Open any game, go to **Matchup**, then **Info**.

## What's there

- **The venue.** Arena, address, capacity, attendance once the game is played, and whether it is a
  home game, a neutral site, or a home game played off campus.
- **A map of both trips**, one line per team in its colors, from where each team was to where it
  is playing.
- **This trip.** Miles for each team, where it came from, and the time zone change.
- **Recent travel.** The last 14 days for each team, one bar per trip, so a run of road games is
  easy to spot.
- **Head to head.** Miles over the last 7 days, 14 days and the whole season, time zones crossed,
  games played, days of rest and road games, side by side. The bar leans toward the fresher team.
- **Season miles.** A running total for both teams, so you can see who has carried more travel
  and when it piled up.

Team pages get a new **Info** tab under Stats with the team's home venue on a map.

## An example

Connecticut at Illinois, December 4, played at the United Center in Chicago. UConn came 793 miles
from Storrs and moved from Eastern to Central time. Counting that trip, it had covered 5,423 miles in two
weeks, including a run to Las Vegas and back, and 10,083 for the season. Illinois came 127 miles
from Champaign, with 3,040 for the season and three more days of rest. Illinois won 90-68.

![Map with a line from Storrs, Connecticut to Chicago and a much shorter one from Champaign, Illinois](/static/images/blog/game-travel/trip-map.webp "Both trips to the United Center.")

Travel doesn't decide a game on its own. It's one more piece of context the box score leaves out.
[See the card for this game](https://srating.io/cbb/games/connecticut-vs-illinois-2026-12-04?view=matchup&subview=info).

## How it's worked out

- **Miles are straight-line distances** between venues, not the actual flight or bus route.
- **A trip starts wherever the team last played.** If a team has more than two days between a
  road game and its next game, I assume it went home in between and count that trip home too.
  That's a guess, since teams don't publish their travel plans.
- **Time zones come from each venue's location**, including states split between two zones, and
  Arizona skipping daylight saving.
- **Venues are new data.** A home game without one falls back to the home team's arena. Any other
  game without one shows its trip as unknown rather than as zero miles.

The map is free and built on OpenStreetMap. If you're signed in, it uses Google Maps instead.

Questions, bugs or ideas: [contact@srating.io](mailto:contact@srating.io).
