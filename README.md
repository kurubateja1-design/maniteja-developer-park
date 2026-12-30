# Maniteja — Developer Park

A personal portfolio for Kuruba Maniteja, based on his resume. An original interactive low-poly 3D park illustrates software development with a laptop, two project stations and a movable marker. No old person's photo, original game characters, audio, tracking, or API keys are included.

## Run it
Extract the ZIP and open this folder in VS Code. Right-click index.html and choose Open with Live Server. No npm or additional libraries needed.

## Files
- index.html — all text, projects, skills and page structure.
- style.css — layout, colours, phone support and still-view fallback.
- main.js — original lightweight WebGL park, keyboard controls and two batched draw calls.
- MY-FACTS.md — verified facts used from the resume.
- LICENSE.md — original MIT copyright and permission notice.
- .gitignore — prevents local secrets like .env from being committed.

## Update your projects
Edit the two project cards in index.html when your projects change. Update the linked park labels if you change a card's ID. No invented project links are included.

## Credit
Inspired by Andrew Woan's open-source [Bella's Park](https://github.com/andrewwoan/bellas-park), copyright 2025 Andrew Woan, MIT licence. The original licence is preserved in LICENSE.md; the original park model, music, characters, photographs and text are not reused. The 3D scene and personal website layout are newly created. The public footer includes the credit.

## Performance and accessibility
The 3D scene uses two batched WebGL draw calls per rendered frame, a pixel ratio capped at 2, no image downloads, a loading state and a still fallback for reduced motion or unavailable WebGL. The page content is HTML and works even if JavaScript fails. Arrow/WASD keys and on-screen buttons move the marker. Project labels link to the accessible project cards.
