---
title: "Cut a Hole in the Middle of the House: How Much Floor Do You Lose, How Much Light Do You Gain?"
description: "A courtyard or light well is the void cut out of a solid block of house. Drag the 3D model to compare a house without one and a house with one: how many square meters of floor are lost, how many meters of window wall are gained, and how far the darkest corner remains from daylight."
date: 2026-12-06
draft: false
lang: "en"
cover: "/images/dac-rong-nishiyama.jpg"
coverAlt: "A black-and-white photo inside a machiya in Kyoto: a long, narrow dirt-floor passage between two kitchen counters, a very high ceiling, and a gridded window high up letting in light."
coverCredit: "Nishiyama Uzō, Dirt floor of Machiya in Gojo street, public domain, via Wikimedia Commons"
tags: ["solid and void", "courtyard", "light well", "tube house", "daylight", "3D model"]
---
<!--
English edition of the Vietnamese article of the same slug.
(1) Main idea: a house is solid plus void. Cutting a courtyard or light well loses a little floor but lengthens the edge that touches the sky and shortens the distance from every point to a window. "How much, and where?" is a geometry problem that can be computed.
(2) Sources: Steen Eiler Rasmussen, Experiencing Architecture (1959; Vietnamese edition 2007), chapter II "Solid and cavity in architecture" (p. 35) and chapter III on solid-void contrast (p. 61). Tadao Ando, Row House in Sumiyoshi (1976), after Heneghan in Tadao Ando: The Colours of Light (1996, pp. 12-13). Robert Powell and Albert Lim, Singapore Houses (2009), Jalan Elok pp. 84-91. The rule that daylight reaches 1.5 to 2.5 times the window head height: daylighting literature (CIB; ASEE, "Daylight rules of thumb experimentally examined"). Machiya and tsubo-niwa: Japan Style (Tuttle, 2005).
(3) Notes used: courtyards and light wells; Sumiyoshi courtyard; contrast as visual effect; Jalan Elok versus the Vietnamese tube house.
(4) The writer's own: the two 6 m by 18 m houses in the model, the "farthest from a window" measure, the choice of 2 times the window head height as daylight reach, the remarks after the model, the exercise.
(5) Uncertain: the daylight reach is a rule of thumb and sources vary; the model assumes windows run along every face that touches the sky, while real houses keep solid wall, so real figures are worse.
-->

You have a lot 6 m wide and 18 m deep, squeezed between two neighbors. All day the two ends of the house are bright and the middle is dark. The architect says "let's cut a light well into the house," and you ask the obvious question: if we cut it, how much living space do we lose, and what do we get back?

I will try to answer with an imagined house and a little geometry.

## A House Is Solid Plus Void

In *Experiencing Architecture* (1959; Vietnamese edition 2007), Steen Eiler Rasmussen gives chapter II to the pair of solid and cavity (p. 35). He describes Gothic architecture as an architecture of mass and structure, and Renaissance and Baroque as an architecture of shaped voids, like Bramante's plan for St. Peter's, which looks like a hollow cut into a thick block of wall. Any house is the same: the part we build and the part we leave out.

The tidiest example is Tadao Ando's Row House in Sumiyoshi, Osaka (1976). It stands on a lot of under 60 m² between two neighboring houses. Ando left a third of the land as an open court right in the middle, so that going from one room to another means crossing the court in whatever weather there is (after Heneghan in *Tadao Ando: The Colours of Light*, 1996, pp. 12 to 13). He accepted the inconvenience to bring the sky into the house. In Kyoto, the narrow, deep machiya have long had little gardens called *tsubo-niwa* (per *Japan Style*, Tuttle, 2005) and windows set high under the ceiling, as in the photo at the top.

## Two Houses to Compare

The model below puts two tube houses side by side, each 6 m wide, 18 m deep and three stories tall. The upper one is solid. The lower one has a hole cut through all the floors. Drag the three sliders to change the width, depth and position of the cut-out, then press "Plan of one floor" to see which lines get longer and which get shorter.

<iframe src="/hinh/dac-rong-3d.html?lang=en" title="Interactive 3D model of two three-story tube houses, 6 m wide and 18 m deep, one solid and one with a courtyard or light well cut out, with sliders for the width, depth and position of the cut-out and readouts of floor area, length of wall with windows, and the greatest distance to a window" loading="lazy" style="width:100%;height:700px;border:1px solid var(--line,#a8a498);border-radius:6px"></iframe>

The solid house gives three numbers. Each floor has 108 m². Only two faces, front and back, have windows, 12 m of wall in all. The point farthest from a window sits in the middle of the house, 9 m away.

Now cut a 2.5 × 3 m courtyard, 7 m from the street. The floor drops to 100.5 m², losing 7.5 m² per floor, or 22.5 m² over three floors. The wall with windows grows to 23 m, almost double. The point farthest from a window is now only 4.2 m away. A small cut costing under 7% of the floor has more than halved the greatest distance to a window.

## Why a Small Hole Works So Well

The reason is the perimeter. The area of the cut grows with the product of two sides, while the edge that gains light grows with their sum. The solid house has 12 m of wall in contact with open air. The 2.5 × 3 m cut adds 2 × (2.5 + 3), that is 11 m. The house gains 11 m of wall for windows, and the price is 7.5 m² of floor.

Try the "Cut-out width" slider at 4 m and "Cut-out depth" at 6 m. The 24 m² cut gives 32 m of wall with windows and a greatest distance of 3.5 m, but each floor shrinks to 84 m². Every square meter added to the cut brings less than the one before, because the farthest part is already lit. Where you stop is up to you, but the model shows where the curve begins to flatten.

And how close is close enough to be bright? Writing on daylighting often uses a rule of thumb: daylight reaches about 1.5 to 2.5 times the window head height (sources such as CIB and the paper "Daylight rules of thumb experimentally examined" give this range). The model takes 2 times, with windows 2.4 m high, which is 4.8 m. The gray on the plan is whatever lies beyond that. The solid house has a gray band 8.4 m long right in the middle, and 45% of the floor is out of daylight reach. This is a rough figure, not a real daylight calculation.

## Does It Matter Where You Cut?

Drag the "Distance from street" slider with the cut at 2.5 × 3 m. Put the cut 1 m from the street and the farthest point is 7.0 m from a window. Put it 7 m back, near the middle of the house, and the number falls to 4.2 m. Push it to 13 m, close to the rear, and it climbs back to 6.6 m. For the same cut, placing it in the middle breaks up the darkest stretch, because the farthest point is then pulled in from both sides.

On a house only 4 or 5 m wide, a wide cut splits the house in two and turns the route into a corridor around the court. That is why tube houses in many places repeat a rhythm of house, court, house, court with small cuts instead of one big court. You can read more about how Old Quarter tube houses do this in [The Tube House of Hanoi's Old Quarter: Narrow Across, Deep Within](/en/bai-viet/nha-ong-pho-co-ha-noi-hep-ma-sau/), and about a terrace house in Singapore that gives up floor area to gain volume in [A Narrow Terrace House That Is Still Bright: Jalan Elok Turns the Plan Inside Out](/en/bai-viet/lat-nguoc-nha-lien-ke-jalan-elok/). In the Jalan Elok article, a 4 m middle zone with two 1 m light slots is another way of dividing the same problem.

## The Costs That Remain

The model cannot count everything. An open court lets rain in, lets noise and smells travel, and opens sightlines between the rooms around it, so privacy has to be reconsidered (the article [How Many Layers of Buffer Does a House Need Between the Curb and the Bedroom?](/en/bai-viet/khong-gian-dem-va-lop-rieng-tu/) discusses layering). The model also assumes windows along every face that touches the sky, while a real house must keep wall for structure, furniture and pipes, so real daylight is worse than the numbers here. The model only helps you ask the right questions: how much cut-out is worth it, and where does it pay off most. Actual sizes depend on local rules about building density, setbacks and daylight, so ask the local authority and your architect.

## A Five-Minute Exercise

Take the plan of one floor of the house you live in, or sketch it by pacing it out. Mark every window, then stand at the point farthest from a window and measure by steps. If it is more than 5 m, that is where the house needs a cut-out, a skylight, or simply a glass wall. Try drawing a 2 × 3 m cut-out there and measure again.

> **Note.** The information comes from my research in books, together with my personal discussion. The diagrams are drawn to illustrate ideas and are for reference only.
