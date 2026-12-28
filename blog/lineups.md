---
title: 'Lineups and player impact: who plays well together'
excerpt: "Every Division I men's team now has a Staff tab: how each lineup scores and defends, and how much each player helps, adjusted for who else is on the floor."
coverImage: null
date: '2026-12-28T12:00:00.000Z'
author:
  name: 'Evan S'
  picture: '/static/images/evan.png'
ogImage:
  url: null
---

A box score tells you what each player did. It doesn't tell you which five played well together, or
what happened when the starting center sat down. Now you can look that up for every Division I men's
college basketball team.

Open any team and go to **Staff**. I built it with coaching staffs in mind, but it's there for
everyone.

## What's there

- **Lineups.** Every five that has shared the floor, with minutes, plus/minus, and points scored and
  allowed per 100 possessions. Switch to groups of four, three or two to find the pairs that work.
- **Why a lineup works.** Click one to see its pace, shooting, turnovers, rebounding, free throws,
  threes and assists next to the opponent's, plus a link to each player.
- **Player impact.** How the team does with each player on the floor and on the bench, and one number
  for how much that player helps, called **Impact**.
- **Filters.** Look at the last 5 or 10 games, or open the gear for home and away games, strength of
  opponent and garbage time.

Impact is also on each player's page, under **Stats**.

![Opening Purdue's most used lineup to show each player's Impact and the team's shooting, turnovers and rebounding next to the opponent's](/static/images/blog/lineups/open-lineup.webp "Click a lineup to see why it works.")

## An example

Take [Purdue](https://srating.io/cbb/team/purdue?view=staff), as of December 28. Its most used lineup
is Daniel Jacobsen, Antione West, C.J. Cox, Caden Pierce and Luke Ertel. In 45 minutes together they've
outscored opponents by 29 points per 100 possessions.

Swap Pierce and Ertel for Jack Benter and Gicarri Harris and it gets better: plus 42 in 41 minutes,
scoring 153 per 100 possessions. That's about one full game of basketball, so I'd call it promising
rather than proven.

Now look at Cox. Purdue is plus 16 per 100 possessions with him on the floor and plus 18 with him on the
bench, so you might think he isn't helping. But his Impact is +0.7, third on the team behind Jacobsen
and just behind Ertel. That gap is why Impact exists.

## How Impact is worked out

Comparing on court to on bench sounds fair, but it mostly tells you who a player shares the floor
with. When I tested that gap on later games, it predicted almost nothing. So Impact does more:

- **It looks at all ten players.** Every stretch of every game goes in together, so a player gets
  credit based on who was with him, who he was up against and where the game was played.
- **It starts from the box score.** A player with few minutes stays close to what his stats say. The
  lineup results move him more as he plays more.
- **It's measured against his own team.** Zero is an average player on that team, and +1 means about
  one point better per 100 possessions. Don't use it to compare players on different teams.
- **Garbage time is left out.** Late minutes of a blowout don't count.

Most regulars land between -2 and +2, so small differences don't mean much. It's also weaker on
defense, since so much of good defense never shows up in a box score or a play-by-play.

## Good to know

- Lineups are rebuilt from the official play-by-play after each game ends. If a game's play-by-play
  has mistakes I can't sort out, I leave it out, and the page tells you how many games it used.
- Lineup numbers aren't adjusted for the opponent. Only Impact is.
- Impact updates every morning.
- This starts with the 2026-27 season, so past seasons don't have it.

Questions, bugs or ideas: [contact@srating.io](mailto:contact@srating.io).
