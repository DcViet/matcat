---
title: "How Loads Travel from the Roof to the Ground: Walls, Columns, and Beams in a House"
description: "Every bit of weight on a roof and floor has to find its way to the ground through beams, columns or walls, then the footings. Drag a 3D model to follow that path and see how beam span and depth change how much a floor sags."
date: 2026-12-06
draft: false
lang: "en"
cover: "/images/luc-di-tu-mai-xuong-dat-jacilluch.jpg"
coverAlt: "A brick wall with black timber posts, rails and diagonal braces; the upper story juts out and rests on a row of stone columns over the arcade below."
coverCredit: "jacilluch, Post-and-beam construction, CC BY-SA 2.0, via Wikimedia Commons"
tags: ["structure", "beams and columns", "load-bearing walls", "timber frame", "deflection", "3D model"]
---
<!--
English edition of the Vietnamese article of the same slug.
(1) Main idea: every load on a house travels one way, from top to bottom: roof and floors, beams or walls, columns, footings, soil. The three main ways are bearing walls, a concrete frame, and a timber frame. Beam deflection is proportional to L^4/(E*I) with I = b*h^3/12, so a longer span makes it sag much faster, and a deeper beam makes it sag much less.
(2) Sources: Francis D. K. Ching, Building Construction Illustrated, 4th ed. (Wiley, 2008), chapter 2: definition of structure, tracing the load from the roof, tributary area, openings in walls; chapter 3: choosing foundations. The Fundamentals of Architecture (AVA, 2007): bearing walls versus frames, Dom-ino. Web: Wikipedia, Deflection (engineering) (formula for a simply supported beam under uniform load) and Second moment of area (rectangle).
(3) Notes used: load path and structural systems; frame and solid; structural grid and bay; slab and beam; wall.
(4) The writer's own: the example of knocking out the wall between kitchen and living room; the three questions for the engineer; the five-minute exercise; how to read the "times the reference" figure.
(5) Uncertain: the model uses a timber stiffness of one third of concrete and illustrative sizes for footings, columns and beams, not design values; the article says plainly that a structural engineer is required.
-->

Imagine you buy an old house and want to knock out the wall between the kitchen and the living room to open things up. The builder raps the wall with his knuckles and says, "Load-bearing. Can't touch it." You nod, but you are still wondering: bearing what, from whom, and sending it where?

The short answer is this. A roof and a floor have weight, the people and furniture on them have weight, and that weight has only one place to go: down to the ground. The wall the builder rapped sits on that road. This article lets you follow the road from the roof to the ground on a 3D model.

## A Load Has Only One Path

Francis Ching, in Building Construction Illustrated (4th ed., 2008, chapter 2), defines a structure as a stable assembly of members that receive loads and carry them to the ground without overstressing the materials. The loads include the weight of the building itself, the weight of people and furniture, wind, and earthquakes.

Ching also describes an easy way to trace a load: start at the roof, with the smallest member collecting load; work out how much area it collects; then follow each member that carries it, from small to large, through a column or wall, to the footing and the soil. Each supporting member receives the reaction of the member it supports. Wherever that path breaks, the building is in trouble.

## Follow the Load

Pick one of the three structural types under the model, then drag the "Follow the load" slider from 1 to 5. Each step tints one group of members and the arrows passing through it: the load on the floor, the beams (or the slab bearing on walls), the columns (or walls), the footings, the soil.

<iframe src="/hinh/luc-di-3d.html?lang=en" title="Interactive 3D model of a two-story building: choose bearing walls, a concrete frame or a timber frame, drag sliders to change span and beam depth, and follow the load path from roof to footings" loading="lazy" style="width:100%;height:720px;border:1px solid var(--line,#a8a498);border-radius:6px"></iframe>

The building in the model has one bay, each story 3.3 m high and 4 m deep, with a 1.7 m person beside it for scale. The span is the distance between two neighboring supports, and you can vary it from 2.5 to 8 m. The numbers in the readout, such as the floor area each column collects, are computed from the model's own geometry. The footings, columns, and beams drawn here are only illustrations.

## Three Ways for the Load to Get Down

**Bearing walls.** The slab rests directly on the walls, and the walls carry the load down to strip footings. This is how brick and stone houses work. The wall both shelters and supports, so the plan is divided along the walls. Ching adds something you can see in the model: an opening in a wall must redistribute the load around the hole, and the force goes around both sides of the window instead of through the empty space. That is why cutting a large new opening in a bearing wall is something to be calculated, not something for a Saturday morning.

**Concrete frame.** Columns, beams, and slabs form a basket. The slab rests on beams, the beams on columns, the columns on footings. Walls only divide rooms and keep out sun and rain; they carry nothing. According to The Fundamentals of Architecture (AVA, 2007), the frame is what makes the free plan possible: Le Corbusier drew the Dom-ino frame, a set of slabs, columns, and one staircase, precisely so walls could be placed anywhere.

**Timber frame.** Also columns, beams, and floors, but in wood, joined by mortise and tenon. Vernacular timber houses in Vietnam and traditional Japanese houses work this way. The cover photo is an example: the vertical, horizontal, and diagonal timbers do the structural work, brick fills the gaps, and the upper story juts out over the columns below.

## Why Beams Sag, and How Much

Every beam sags a little under load. Sag too much and the floor stops being flat, walls above crack, doors jam. For a simply supported beam with a uniform load, the deflection at midspan is δ = 5qL⁴ / (384·E·I). Here q is the load per meter of beam, L is the span, E is the stiffness of the material, and I is the second moment of area of the cross section. For a rectangle of width b and depth h, I = b·h³/12.

Two exponents in that formula are worth remembering above everything else:

- Double the span, from 4 to 8 m, and the beam sags 16 times as much, because L is raised to the fourth power.
- Double the depth, from 30 to 60 cm, and the beam sags only one eighth as much, because h is cubed.

Drag the "Span" and "Beam depth" sliders in the model and you will see the floor curve, with the "times the reference" figure jumping along. The reference is a concrete beam with a 4 m span, 30 cm deep and 20 cm wide. At an 8 m span with a 20 cm deep beam, the model gives 54 times. The drawing exaggerates the sag a great deal so you can see it; the number is the thing to read, and it is only for comparison.

Switch to the timber frame and the relative sag jumps, because wood is less stiff than concrete. In the model I set the stiffness of timber at one third of concrete to keep the comparison simple, so a timber beam has to be much deeper to sag as little as a concrete one. That is why timber beams so often look tall and heavy.

Ching also gives a caution worth repeating: the choice of foundation depends on the type of load, the soil and groundwater, the terrain, and neighboring buildings. For anything other than a single-family house on good soil, a geotechnical engineer should investigate. At the bottom of the load's road there is always soil, and soil differs from plot to plot.

## Three Questions for the Engineer and Architect

- Which walls in this house are bearing, and which only divide rooms?
- If I remove a column or a stretch of wall, which way does the load go, and do we need a transfer beam?
- What is the soil like on this plot, and what is the foundation choice based on?

A structural engineer is the person who can calculate a real house. The model here only helps you follow the answer and ask in the right place at the right time. If you are working through [Building a House with an Architect: Eight Stages and the Client's Part](/en/bai-viet/lam-nha-cung-kien-truc-su-tam-chang/), ask these early, while changes are still cheap. And if you need to picture the house as a vertical slice, [Plan, Elevation, Section: Three Ways of Looking at the Same House](/en/bai-viet/ba-ban-ve-ba-cach-nhin-mot-ngoi-nha/) will help.

## A Five-Minute Exercise

Take the plan of the house you live in, a drawing or even a photo of one. With a colored pencil, mark the walls you suspect are bearing and the positions of the columns. Then from one point on the roof, draw an arrow down along the beams, columns, and walls, all the way to the ground. Wherever the arrow has to detour, jump, or stop halfway, that is your first question for whoever surveys the house.

> **Note.** The information comes from my research in books, together with my personal discussion. The diagrams are drawn to illustrate ideas and are for reference only.
