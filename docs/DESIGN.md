# Why it is the way it is

Notes on the decisions behind Lake It Easy, so I remember the reasons and not only the result.

## The name

Lake It Easy is "take it easy", on a lake. It was called Wickmere before that, from the wick of a lantern and an old word for a lake, but nobody could guess what it meant.

## Where it started

I wanted one place for a whole year: habits, plans, books, goals and a journal. A koi pond reel was the first spark. Everyone was making koi ponds, though, so I wanted something of my own. The lanterns come from the Tangled boat scene, the letters and owl from Harry Potter, and the constellations from loving space.

## Rules I kept coming back to

**Being tired is normal.** Any past day, or a whole week, can be filled in later. A rest day never breaks a run. Nothing turns red.

**Few taps at the end of the day.** An early version had too much going on. I cut it back to a list where one tap logs a habit, and the village lights up as the reward.

**Different every day.** The sky, weather, season and village change, so there is a reason to look. Pearl clouds replaced the northern lights after I came across a reel of nacreous clouds over Norway.

**The moon is how the day felt.** Pick a mood and the moon over the lake becomes it: a thin crescent for heavy, full for glowing. Until then it is the real moon.

**Something to look forward to.** Each day kept adds a star. At the end of the month they turn out to be a creature, and a letter tells you how the month went.

**Plan around energy, not only time.** A free hour at 10 pm is not the same as a free hour at 10 am. The planner asks how much light you've got, then shrinks or leaves out what won't fit.

**A journal should feel like paper.** Stickers, tape and handwriting. The brain dump pulls a tangle into threads you deal with one at a time.

**Books belong on a shelf.** Not in a table.

**The village is the to-do list.** For a while Today was a lake with a grid of tiles under it, so every habit was drawn twice. I wasn't happy with it. Now each habit is a building on the hill and you tap the building: water fills the tank, studying lights the observatory, and the boat opens the plan. Everything a tired evening needs fits on the first screen.

**Every hour has its own colours.** One teal page got monotonous. The scene and the page below it go from blue dawn to teal day, plum dusk and indigo night.

**Below the village is under the lake.** The notes used to sit on a flat colour, as if the page had run out. Now you scroll under the water, with weed at the bottom and a shoal going past, and the day's line is a message in a bottle.

**Calm beats detailed.** For one evening every surface had texture: streaked rock, a white waterfall, sharp reflections. Each looked good alone and together they shouted. Now the hill, the water and the sky stay quiet and only the windows you light are bright.

**Sharp beats smooth.** The first 3D version dropped its resolution when a phone was slow, and phones in battery saver looked blurry. It now drops frames instead. The scene drifts, so nobody misses them.

**Progress is a garden.** It was rows of dots, which looked like a report. Each day is a flower: how tall it grew is how much got done, and its colour is how the day felt. A rest is a mushroom. A missed day is grass, which gardens are mostly made of. Each habit is a pot that fills out.

**The year is a planet.** A month fits in a meadow, but a year didn't. So a path winds round a small planet, one step for each day, and what grew that day stands beside it. The cat stands on today.

**The body log keeps to itself.** Aches, periods, sick days and doctor's visits sit in their own store, apart from the days. The calendar can hide them, no shared picture includes them, and the cycle dates are shown as guesses, because that is what they are.

**A laptop is not a big phone.** Wide screens get a rail on the left, the village beside the desk, and a journal that lies open with the month on one page and the day on the other.

**It started as mine, and shouldn't stay that way.** The film list was my taste, the post office was my job hunt, and the body log assumed periods. Each now asks a question or two, and works without an answer.

**The names are on signs.** Labels floated over the buildings and never looked right, so they became painted boards in the scene. The real buttons are still there for keyboards and screen readers.

**The greeting is allowed to be silly.** One line, different through the day, never about what wasn't done.

**A jar for sparks.** Habits only record what I meant to do. The jar is for the rest: something learnt, a rabbit hole, an idea, a conversation, a quote. The month's letter reads some of them back.

**The drawer opens onto other places.** Dawdle, Move, Watch and the post office began as separate pages I'd made. They don't share a theme on purpose: a hotel, a studio, a cinema and a post office should not look alike.

**One thing at a time.** Move offers one session, Watch one film, the post office one letter to send today. Long lists are still there, just not first.

## Technical choices

**No server.** Free to host, nothing to leak, and it works offline. The cost is that a lake lives on one device, so backups have to be easy. Two devices are kept in step by hand: a backup from one can be added to the lake on the other, and nothing already there is removed.

**IndexedDB, one record per day.** The first version kept everything in one block of localStorage and rewrote all of it on every tap. Now a tap writes one small record, so five years of days save as fast as one.

**No framework.** Most of the app is one scene and a handful of short lists.

**One library, for the village.** The first lake was painted by hand on a 2D canvas, and the houses always looked stuck on. three.js gives real light, shadow and reflections. It costs about 150 KB compressed, so it loads after the page is already usable. The labels and buttons are ordinary HTML laid over the scene, which keeps them readable for screen readers and keyboards. If a phone can't draw 3D the habits show as tiles, if it is slow the scene gets less sharp, and "reduce motion" holds it still.

**The exercise figure is drawn from angles.** Each move is two poses. Joint angles are eased between them, so arms and legs never change length.

**The planner is a small scoring function, not an AI model.** It is instant, free, private and can be tested.

## Ideas for later

- Move a lake between devices without a file
- Let people draw their own building
- Split `src/app` into real modules. The files share one scope today.
