# Aangan: Multi-Age Museum AR Guide

Advanced UI/UX, Problem No. 59. Supreet N, USN 1EP24CS155.

**Live prototype:** https://supreetnarain-design.github.io/aangan-museum-ar-guide/

## Run it

- **Quickest:** open `index.html` in Chrome, Edge or Firefox. No install and no internet needed.
- **With the live camera on a laptop:** in this folder run `python -m http.server 8000`, open `http://localhost:8000`, go to the Finder and press "Use my camera".
- **With the live camera on a phone:** browsers allow the camera only on https. Upload this folder to any static host (GitHub Pages, Netlify Drop) and open that link on the phone.

## What is in the prototype

| Report section | Where to see it |
|---|---|
| 4. Critical task flows | Set up group; find object; read, reveal and solve together |
| 7. Design system | `css/style.css`: colours, type and components |
| 8. Final screens | Welcome, Our group, Gallery plan, Finder, Object view, Eyes up, Shared clues, Visit recap |
| 8. Edge states | Buttons in the side panel: loading, empty, object not found, offline, camera refused |
| 9. Usability testing | Side panel: five timed tasks, results table, "Copy results" |

On a phone, press "Test tools" on the Welcome screen to reach the side panel.

## How it answers the three core challenges

- **Shared experience:** one phone for the group. Each person gets a different clue to tell the others, and the question is answered together.
- **Attention:** "Eyes up" sends the group back to the real object before the shared question.
- **Content layering:** every point is written three ways (Play, Story, Easy). "Everyone" shows them together. Layers are never locked by age.

## What is simulated

- There is no image recognition. In the drawn gallery the finder locks on by direction; in camera mode the visitor places the object by hand.
- Offline and loading can be shown on demand. The offline banner also appears if the browser really loses its connection.
- The gallery, its distances and its visit time are invented. The 3D objects are simplified models, and the signs on the seal are not a real inscription.
- Test results are stored only in the browser used for the test.

## Files

`js/content.js` gallery text, `js/scene.js` 3D view, `js/app.js` screens and test kit, `css/style.css` styles.

## Fact sources

- Barapasaurus: Natural History Museum Dino Directory; Wikipedia, "Barapasaurus"
- Bidriware: Wikipedia, "Bidriware"; SOAS, "Learning through objects: Bidriware"
- Indus seal: British Museum 1947,0416.3; Cleveland Museum of Art 1973.161; harappa.com

## Third-party parts

three.js r160 (MIT). Fonts: Rozha One and Atkinson Hyperlegible, both under the SIL Open Font License.
