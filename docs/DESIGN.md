# Why it is the way it is

Notes on the decisions behind Wickmere, so I remember the reasons and not only the result.

## The name

A wick is the part of a lantern that burns, and mere is an old word for a lake.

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

**Every habit has its own colour.** One teal page got monotonous. Now each building is a small scene that is dark until it's done, and the ground below the lake changes with the hour.

**The drawer opens onto other places.** Dawdle, Move, Watch and the post office began as separate pages I'd made. They don't share a theme on purpose: a hotel, a studio, a cinema and a post office should not look alike.

**One thing at a time.** Move offers one session, Watch one film, the post office one letter to send today. Long lists are still there, just not first.

## Technical choices

**No server.** Free to host, nothing to leak, and it works offline. The cost is that a lake lives on one device, so backups have to be easy.

**IndexedDB, one record per day.** The first version kept everything in one block of localStorage and rewrote all of it on every tap. Now a tap writes one small record, so five years of days save as fast as one.

**No framework.** Most of the app is a canvas scene and a handful of short lists. There are no runtime dependencies at all.

**The exercise figure is drawn from angles.** Each move is two poses. Joint angles are eased between them, so arms and legs never change length.

**The planner is a small scoring function, not an AI model.** It is instant, free, private and can be tested.

## Ideas for later

- Move a lake between devices without a file
- Let people draw their own building
- Split `src/app` into real modules. The files share one scope today.
