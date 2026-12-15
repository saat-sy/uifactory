# Interview checklist

The design tree for stage 1. Each item is a decision; prerequisites come first. Skip anything the user's prompt or the project already answers, and say what you inferred.

## Root
1. **What and who**: what the site is, who it is for, and the one action a visitor should take.
2. **Scope**: single page or a list of pages; new build or redesign of an existing site.

## Depends on root
3. **References** (the most important item): 2–5 sites, screenshots or images the user loves, and for each one *what exactly* they like (the type, the scroll feel, the photography, the layout). Start from the reference images stage 0 found and what you saw in them; confirm what to take from each. Recommend 2–3 candidates that fit the answers so far. Never accept "anything nice".
4. **Tone**: one extreme, not an average: editorial, brutalist, soft, utilitarian, luxury, playful, technical, austere, atmospheric. "Clean and modern" is not a tone.
5. **Vibe in specifics**: 4–8 concrete words or phrases (type, colour temperature, density, texture), plus an anchor colour if there is one.
6. **Stack**: plain HTML, React + shadcn, Next.js, or an existing repo. Look it up yourself if a project exists.

## Depends on references and tone
7. **Signature moment**: the one thing a visitor remembers, and the only place with real motion. If the user has none, propose 2–3 grounded in their strongest real material.
8. **Content and material**: real copy, photos, logo, numbers, quotes with names, screenshots. Start from the assets stage 0 found: confirm which ones go on the site and where, and raise any flagged as too small or off-tone. Whatever is missing becomes a marked placeholder; numbers, quotes and logos are never invented.
9. **Avoid list**: things the user dislikes (dark mode, gradients, a font, card grids, stock photos).
10. **Constraints**: brand colours or fonts that are fixed, accessibility needs, deadline, hosting.

The interview is done when every item is answered or explicitly delegated ("you pick"). Then write `brief.md`.
