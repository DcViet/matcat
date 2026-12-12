---
title: "House Orientation and the Path of the Sun: Which Wall Gets Sun, and When"
description: "Choose the house orientation, month, and hour on a 3D model placed at the latitude of Hanoi and Ho Chi Minh City to see where the sun is, which walls it hits, and how much an overhang shades. The article explains why east and west walls are the hard ones."
metaDescription: "A 3D model at the latitude of Hanoi and Ho Chi Minh City shows where the sun falls, and why east and west walls are the hard ones."
date: 2026-12-05
draft: false
lang: "en"
cover: "/images/huong-nha-stilfehler.png"
coverAlt: "A black line drawing of an oval loop with arrows showing the sun's path around a house with a blue roof, the letters N, E, S, and W marking the four directions, and a yellow sun on the loop."
coverCredit: "Stilfehler, Sun Path in Architecture, CC BY-SA 4.0, via Wikimedia Commons"
tags: ["house orientation", "sun", "sun path", "shading", "tropical climate", "3D model"]
---
<!--
English edition of the Vietnamese article of the same slug.
(1) Main idea: the sun's position follows from three things: latitude, day of the year (declination), and time (hour angle). At low latitudes like Hanoi (21°N) and Ho Chi Minh City (10.8°N) the sun gets very high around noon, so roofs take much heat, while east and west walls get low, slanting sun that eaves cannot stop. North and south walls are easier: an overhang admits winter sun and blocks summer sun.
(2) Sources: Joo-Hwa Bay and Boon Lay Ong (eds.), Tropical Sustainable Architecture (2006): Hawkes ch. 3 pp. 31-32 (selective mode, orientation matters), Salleh ch. 11 p. 201 (Kuala Lumpur street canyons, north-south); Reyner Banham, The Architecture of the Well-tempered Environment (1969), ch. 8 p. 143 (Le Corbusier's glass wall facing the sun and brise-soleil). Formulas: Cooper's (1969) approximate declination via Duffie and Beckman, sin(altitude) = sin(latitude) sin(declination) + cos(latitude) cos(declination) cos(hour angle), via pvlib and the Sandia PV Performance Modeling Collaborative; vertical shadow angle (profile angle): tan = tan(altitude) / cos(horizontal angle), via a glossary of India's engineering education council and explanations of the profile angle.
(3) Library notes used: Tropical Sustainable Architecture; The Architecture of the Well-Tempered Environment; selective environment; west-sun shading; daylight and orientation.
(4) The writer's own: the one-story illustrative house; comparing Hanoi with Ho Chi Minh City; the phone-compass exercise.
(5) Uncertain: dates when the sun passes the zenith are computed from an approximate formula and may be off by a day or two from an almanac; the model's hours are solar time, which differs from the clock in Vietnam by a few minutes up to about 20; the model counts only direct sun on walls, not trees, neighboring buildings, reflected light, or the sky.
-->

Picture two identical houses on either side of a street running north to south. The one on the left faces east, the one on the right faces west. At nine in the morning the left house takes sun into its living room. At four in the afternoon the sun moves to the right house and pours onto its glass. The owner of the right house will probably switch on the air conditioner much earlier. The scene shows something real: orientation decides which wall gets sun and at what hour.

## The Sun Can Be Calculated from Three Numbers

The sun's position in the sky depends on three things. The first is the latitude where you stand: Hanoi is at about 21° N and Ho Chi Minh City at about 10.8° N. The second is the day of the year, expressed as the sun's declination, the angle between the sun's rays and the plane of the equator. Declination swings from about -23.4° on 21 December to +23.4° on 21 June, and a common approximation by Cooper (1969) is 23.45° × sin[360° × (284 + n) ÷ 365], where n is the day number in the year. The third is the hour, expressed as the hour angle, which is 15° for every hour from noon.

Those three numbers go into one formula for the sun's altitude: sin(altitude) = sin(latitude) × sin(declination) + cos(latitude) × cos(declination) × cos(hour angle). It appears in solar-energy references such as pvlib and Sandia's. The model below uses exactly that formula, then converts to compass directions to draw the sun, the walls it hits, and the shadow. The hours are solar time; in Vietnam solar time differs from the clock by a few minutes up to about 20.

## Try It on a House

Choose a city, then choose which of eight directions the front faces. Drag the month and hour sliders. The dotted line is the sun's path for that day, the red dot is where it is now, and a wall is tinted with the accent color when the sun reaches it. The "Overhang" slider changes how far the roof projects from the walls.

<iframe src="/hinh/huong-nha-3d.html?lang=en" title="Interactive 3D model of a one-story house inside a compass: choose Hanoi or Ho Chi Minh City, the front direction, the month, the hour, and the roof overhang to see where the sun is, which walls it hits, and how far the roof's shadow falls" loading="lazy" style="width:100%;height:720px;border:1px solid var(--line,#a8a498);border-radius:6px"></iframe>

## Hanoi and Ho Chi Minh City Are Not the Same

Set the month to June and the hour to 12:00 in Hanoi. The sun is about 87.6° above the ground, almost straight overhead and a little to the north. The shadow of the house nearly vanishes at its feet. In December, Hanoi's noon sun is only about 45.6° high. In Ho Chi Minh City, noon in December is about 55.8° and noon in June about 77.4°. The lower the latitude, the less the sun's height changes between seasons, and the higher it stays in every season.

The sun also passes directly overhead twice a year at each place, when the declination equals the latitude. Calculated from the formula, that is around late May and mid-July in Hanoi and around 20 April and 24 August in Ho Chi Minh City, give or take a day or two against an astronomical almanac. Between those dates the noon sun in Hanoi sits north of your head, so the south wall gets no sun while the north wall does.

## East and West Walls Are the Hard Ones

Set the front to face west, June, 15:00, in Hanoi. The sun is 48° high and stands right in front of the wall. A 1.2 m overhang shades 1.4 m below the eave, yet the windows still get up to 85% direct sun. Pull the hour back to 16:30 and it gets worse: low sun ducks under the eave and into the whole window, and a 1.2 m overhang no longer helps. The east wall has the same problem in the morning, except that morning sun is easier to bear than afternoon sun because the whole house has just spent a cool night.

This falls within a principle that books on tropical climate repeat. Dean Hawkes, in *Tropical Sustainable Architecture* (edited by Bay and Ong, 2006, pp. 31 to 32), separates the exclusive environment, which ignores orientation, from the selective one, where orientation matters and windows are placed by direction. Elias Salleh, in the same collection (ch. 11), measured the street canyons of Kuala Lumpur and found that those running north to south shade best. That is why west walls are usually blocked with thick walls, few openings, or a second skin; [Keeping Cool with the Building Shell: Check the Roof and Walls Before You Buy an Air Conditioner](/en/bai-viet/chong-nong-bang-vo-nha/) goes into the details.

## North and South Walls Are Easier to Shade

Set the front to face south in Hanoi with a 1.2 m overhang. At noon in June the sun is to the north and the south wall gets no sun. At noon in December the sun is to the south at 45.7°, the overhang shades 1.2 m below the eave, and the windows get 98% direct sun. The same overhang shuts out summer sun and admits winter sun, because the sun's height changes with the season. That suits Hanoi's cold months. Ho Chi Minh City is different: the December noon sun is higher, so that same overhang leaves only 52% of the windows in the sun, and the city has no clear cold season that needs that sun.

The shading calculation uses the vertical shadow angle, also called the profile angle: the shadow of an overhang falls down the wall to a depth equal to its projection times the tangent of the sun's altitude, divided by the cosine of the angle between the sun's ray and the wall's normal. The model computes exactly that.

## What the Model Leaves Out

The model has only direct sun on a house standing in an empty field. Neighboring houses, trees, the building across the street, the bright sky, and light reflected from walls or pavement all change the picture. Wind, the entrance, the views, and which way your actual plot faces matter too. Le Corbusier once turned a glass wall toward the sun, and as Reyner Banham tells it in *The Architecture of the Well-tempered Environment* (1969, ch. 8), the Cité de Refuge later needed opening windows and a brise-soleil. A good orientation is one that has been tested against sun, wind, and the land together.

## A Five-Minute Exercise with a Phone Compass

Tonight or this weekend, stand where you sit most in the house. Open the compass on your phone and note the direction each window faces. Then pick a city, orientation, and hour in the model that match what you noted, and see whether sun hits at the hours you feel hot. If you want to know which light is worth keeping inside, read on to [Good Light Is Not Plenty of Light](/en/bai-viet/anh-sang-tot-khong-phai-anh-sang-nhieu/).

> **Note.** The information comes from my research in books, together with my personal discussion. The diagrams are drawn to illustrate ideas and are for reference only.
