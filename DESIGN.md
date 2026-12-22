---
name: Mohar
description: A stamp card is an unfinished kolam. Each visit draws the line round one more dot.
colors:
  red: "#d21f3c"
  red-light: "#ff5a3c"
  maroon: "#3a0510"
  night: "#24040b"
  turmeric: "#ffb800"
  leaf: "#087a4c"
  white: "#ffffff"
  bezel: "#17060a"
  bezel-edge: "#5b3a41"
  powder-blue: "#1d4fd8"
  powder-pink: "#e0245e"
typography:
  display:
    fontFamily: "Baloo 2, system-ui, sans-serif"
    fontSize: "clamp(54px, 8.5vw, 150px)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Baloo 2, system-ui, sans-serif"
    fontSize: "clamp(44px, 6.4vw, 96px)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Baloo 2, system-ui, sans-serif"
    fontSize: "42px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  staff-message:
    fontFamily: "Baloo 2, system-ui, sans-serif"
    fontSize: "44px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  subhead:
    fontFamily: "Baloo 2, system-ui, sans-serif"
    fontSize: "25px"
    fontWeight: 800
    lineHeight: "28px"
  note:
    fontFamily: "Baloo 2, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: "30px"
  lead:
    fontFamily: "Baloo 2, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: "30px"
  body:
    fontFamily: "Baloo 2, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: "27px"
  small:
    fontFamily: "Baloo 2, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: "23px"
  button-label:
    fontFamily: "Baloo 2, system-ui, sans-serif"
    fontSize: "25px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.01em"
rounded:
  chip: "12px"
  paint: "14px"
  button: "16px"
  card: "18px"
  code: "24px"
  sheet: "28px"
spacing:
  space-1: "4px"
  space-2: "8px"
  space-3: "12px"
  space-4: "16px"
  space-5: "24px"
  space-6: "32px"
  space-7: "48px"
  space-8: "64px"
  space-9: "112px"
components:
  button-guest:
    backgroundColor: "{colors.white}"
    textColor: "{colors.red}"
    typography: "{typography.button-label}"
    rounded: "{rounded.button}"
    padding: "6px 24px 0"
    height: "72px"
    width: "100%"
  button-staff:
    backgroundColor: "{colors.turmeric}"
    textColor: "{colors.maroon}"
    typography: "{typography.button-label}"
    rounded: "{rounded.button}"
    padding: "6px 24px 0"
    height: "72px"
    width: "100%"
  button-staff-blocked:
    backgroundColor: "{colors.maroon}"
    textColor: "{colors.white}"
  button-home:
    backgroundColor: "{colors.turmeric}"
    textColor: "{colors.maroon}"
    rounded: "{rounded.button}"
    padding: "6px 28px 0"
    height: "64px"
  nav-link:
    backgroundColor: "{colors.maroon}"
    textColor: "{colors.white}"
    rounded: "{rounded.chip}"
    padding: "10px 16px 6px"
  kolam-card:
    backgroundColor: "{colors.red}"
    textColor: "{colors.white}"
    rounded: "{rounded.card}"
    padding: "18px 10px 6px"
  qr-panel:
    backgroundColor: "{colors.white}"
    textColor: "{colors.maroon}"
    rounded: "{rounded.code}"
    padding: "24px 24px 12px"
  sheet-deciding:
    backgroundColor: "{colors.night}"
    textColor: "{colors.white}"
    rounded: "{rounded.sheet}"
  sheet-stamped:
    backgroundColor: "{colors.leaf}"
    textColor: "{colors.white}"
    rounded: "{rounded.sheet}"
  sheet-blocked:
    backgroundColor: "{colors.turmeric}"
    textColor: "{colors.maroon}"
    rounded: "{rounded.sheet}"
---

# Design System: Mohar

## Overview

**Creative North Star: "The Doorstep Kolam"**

A kolam is drawn at the door each morning: dots first, then one line round them, then coloured powder. Mohar's stamp card works the same way. Each visit draws the line round one more dot and drops a heap of powder there. When the reward is used, the card is swept clean.

The screen is the doorstep. Colour covers it edge to edge. On it sit a thick white line, rough heaps of powder and big round letters. The line and the heaps look like real material: they have grain and a thin shadow.

The owner chose this look on 20 December 2026. Two earlier looks were turned down for looking AI-made: cream paper with serif type and terracotta, and a pink coupon on grey with heavy condensed green type. Do not go back to either.

**Key Characteristics:**
- Full-strength colour from edge to edge.
- One thick line that joins dots.
- Matte, grainy powder.
- One round, heavy typeface.
- The cafe's colour leads on guest pages.
- Staff screens are dark, big and nearly still.

## Colors

Hibiscus red, turmeric, leaf green and rice-flour white, with deep maroon for dark text. All are used at full strength.

### Primary
- **Hibiscus Red** (#d21f3c): The doorstep. It is the ground of the home page's first and last sections, and the fallback when a cafe's colour can't be read.
- **Sunlit Red** (#ff5a3c): Only the soft light in the top right of the home page's first screen. No text sits on it.

### Secondary
- **Turmeric** (#ffb800): The home page's main action, the staff action, the "Go on, stamp one" section, and the first powder. On the scanner it also means "blocked".

### Tertiary
- **Leaf Green** (#087a4c): A powder, and the scanner's "stamped" colour.
- **Powder Blue** (#1d4fd8) and **Powder Pink** (#e0245e): Spare powders, used when a cafe's colour hides one of the first three.

### Neutral
- **Rice-flour White** (#ffffff): The line, the dots, text on strong colours, and the panel behind a QR code.
- **Deep Maroon** (#3a0510): Dark text on light or yellow grounds, QR codes, and the home page's "What you won't need" section. It takes the place of black text.
- **Night** (#24040b): The ground of staff screens.
- **Phone Black** (#17060a) and **Phone Edge** (#5b3a41): Only the frames of the two demo phones.

### Named Rules

**The One Colour Rule.** A cafe gives one colour. `cafeTheme()` in `lib/colour.ts` works out the rest: the colour becomes the ground; text and line are white or maroon, whichever reads better; then come the first three powders that stand out from the ground, tried in the order turmeric, white, leaf, blue, pink. Each powder gets its own readable date colour. Never pick these by hand.

**The Whole Sheet Answers Rule.** On the scanner, the whole sheet changes colour. Night means staff are still deciding. Leaf means stamped. Turmeric means blocked. Words always say the same thing, so colour is never the only sign.

**The Plain Code Rule.** A QR code is always maroon on plain white, whatever the cafe's colour.

## Typography

**Display and Body Font:** Baloo 2 (then system-ui, sans-serif), served from our own site.

**Character:** Round and heavy, like the kolam line. One family does every job; size and weight do the sorting. Baloo has matching Tamil, Kannada, Telugu and Devanagari families for later translations.

### Hierarchy
- **Display** (800, clamp(54px, 8.5vw, 150px), 0.92): The first and last headlines on the home page.
- **Headline** (800, clamp(44px, 6.4vw, 96px), 0.95): Home page sections. The demo headline grows to clamp(64px, 7.6vw, 132px) from 900px wide.
- **Title** (800, 42px, 1): The one heading on a guest or sign-in page.
- **Staff message** (800, 44px, 1): "Stamped. 1 of 8." Blocked messages are longer, so they use 38px.
- **Subhead** (800, 25px, 28px): Headings inside long text, such as the privacy page.
- **Note** (600, 24px, 30px): What staff read before they press.
- **Lead** (600, 22px, 30px): One or two sentences under a home headline, at most 34 characters wide.
- **Body** (500, 18px, 27px): Everything else.
- **Small** (500, 16px, 23px): Guest small print.
- **Button label** (800, 25px, 1.1): The main action.

### Named Rules

**The Sits-High Rule.** Baloo's letters sit high in their line. Buttons carry 5 to 6px of extra space on top so the label looks centred. Keep it.

## Layout

The home page is a stack of full-width colour sections: red, turmeric, the colour you pick, maroon, red. Side space is `clamp(16px, 4.4vw, 64px)`. Sections have 64px above on phones and 112px from 900px wide. Big things run off the edge on purpose: the opening kolam leaves the top and sides, and the demo phones sink below their section.

- **Below 900px:** one column. The guest phone comes first, with the staff phone overlapping it.
- **From 900px:** the demo phones stand side by side, the colour section has two columns, and each fact is a row of loop, big words and detail.
- **From 1280px:** the phones move up beside the headline.

Guest pages are one left-aligned column, at most 472px wide, with 16px gaps. On the landing page the kolam runs past both sides of the phone.

The scanner fills the screen. A sheet, at most 520px wide, rises from the bottom, so the main button sits near the thumb.

Spacing follows the nine steps from 4px to 112px.

## Elevation & Depth

Depth shows what an object is. Rice flour has thickness, powder sits in heaps, and buttons and phones rest on the ground. Sections themselves are flat and meet at a clean edge.

### Shadow Vocabulary
- **Button** (`0 10px 22px -8px rgb(0 0 0 / 0.45)`): The main button. Drops to `0 3px 8px -4px rgb(0 0 0 / 0.5)` when pressed.
- **Home button** (`0 14px 26px -10px rgb(60 0 12 / 0.7)`): The home page's WhatsApp button, with a red-brown shadow.
- **QR panel** (`0 22px 40px -18px rgb(0 0 0 / 0.55)`): Lifts the white panel off the ground.
- **Scanner sheet** (`0 -20px 50px rgb(0 0 0 / 0.5)`): Separates the sheet from the camera.
- **Card on the scanner** (`0 0 0 3px #ffffff, 0 14px 24px -12px rgb(0 0 0 / 0.55)`): The white edge keeps a card clear even if its colour matches the sheet.
- **Demo phone** (`0 44px 60px -24px rgb(80 30 0 / 0.65)`): Only the two phones on the home page.

### Named Rules

**The Rice Flour Rule.** The kolam line has a dark copy of itself 3.5 to 4px below, at 20 to 22% black, or 40% on maroon. This belongs to the drawn line only. Buttons and panels use soft shadows.

**The Matte Powder Rule.** Powder has a ragged edge, with dark and light specks all through it (`components/Grain.tsx`). Beside the large kolams, a few loose grains miss the heap. No shine, no highlight, no smooth ball. Dates on a heap sit on plain powder, without specks, so they stay at 4.5:1 or better.

## Shapes

Everything is round, because the line is round. The line is 8 units thick in a grid of 100 units per dot, with round ends and corners.

- **Corners:** 12px for small chips, 14px for paint buttons, 16px for buttons, 18px for cards, 24px for the QR panel, and 28px on the top of the scanner sheet.
- **Borders:** 3px solid, in the text colour. Used on outline buttons, paint buttons and the light switch.
- **Reward:** a coffee tumbler in its davara, one flat colour, inside a ring on the last dot.

### Named Rules

**The One Line Rule.** Each large kolam is one unbroken line that passes round every dot. A test follows the line and fails if it breaks (`tests/f03-card-design.test.ts`). Draw new shapes with `lib/kolam.ts` and add them to `SHAPES`, so the test covers them. On the stamp card, each visit is its own closed loop that meets the next one.

## Components

### Buttons
Big, round and solid. One main action per screen. A 10-year-old should know what to press: say what to do in the heading, and show other choices only when they are needed.
- **Shape:** full width, at least 72px tall, 16px corners.
- **Colour:** On a cafe's ground, the button takes the text colour and its label takes the ground colour (`cafeStyle()`): white with red text on Mohar's red. Turmeric with maroon text on staff screens. Maroon with white text on a blocked sheet.
- **Home button:** turmeric with maroon text, at least 64px tall, as wide as its label.
- **Hover (mouse only):** lifts 2px with a longer shadow.
- **Press:** shrinks to 97% in 160ms.
- **Disabled:** 60% opacity. While saving, the label says "Saving".
- **Focus:** a 3px outline in the text colour, 4px away.
- **Outline button:** 60px tall, 3px border, no fill.
- **Staff cancel:** plain text, still 72px tall.

### Chips
- **Paint buttons:** filled with the paint itself, named in words, 60px tall. The chosen one has an outer ring.
- **Visit counts:** plain text, 48px tall. The chosen one fills with the text colour.

### Cards / Containers
- **Steps:** three numbered pictures (phone, stamp, coffee). The current step has a turmeric line under it, never a filled box, because a box reads as a button.
- **QR panel:** white, 24px corners, code up to 236px wide, with "Show this to the staff. They’ll add your stamp." below.

### Navigation
- **Home page:** the name Mohar at 34px on the left, and one maroon link on the right.
- **Guest and staff pages:** no menu.
- **Owner screens:** four tabs, Numbers, Card, Staff and Poster, each with a drawn icon. On a phone they are a bar fixed to the bottom; from 760px they sit under the red band and stay there as you scroll. The current tab is red with a pale red patch behind its icon.

### Kolam Card
The stamp card, and the heart of the product (`components/KolamCard.tsx`).
- **Layout:** two rows of dots, for 6, 8 or 10 stamps. Cafe name on the left, place on the right.
- **Still to come:** a small dot, with the line's route in faint dashes.
- **Stamped:** a thick loop and a heap of powder with the visit date on it. Powders take turns.
- **New stamp:** powder is thrown from above, grains skid out, then the line draws itself round.
- **Full:** powder petals open above and below.
- **Reward used:** the drawing is swept off to the right.
- **On the scanner:** the card gets its own patch of the cafe's colour, with 18px corners.

### Doorstep Kolam
The large kolam on the home page (`wide`) and the cafe's landing page (`small`). It draws itself once, from the centre out. Touching a dot drops powder; touching again changes the colour.

### Scanner Sheet
Shows the card, then one line of text, then one button. After a stamp it goes back to the camera by itself in 1.5 seconds.

### Scan Frame
One kolam line looped at each corner. Everything outside it is dimmed.

### Motion
Motion shows something being drawn, dropped, spread or swept.
- **Curves:** things that arrive use `cubic-bezier(0.23, 1, 0.32, 1)`. Lines and sweeps use `cubic-bezier(0.77, 0, 0.175, 1)`.
- **Times:** press 160ms, sheet 220ms, powder 260 to 340ms, petals 380ms, line 420 to 620ms, paint spreading over a section 700ms.
- **Scroll:** on the home page, the three fact loops and the closing border draw as you scroll. Without browser support they simply show complete.
- **Reduced motion:** drawing, dropping and sweeping become a 200ms fade. Flying powder, loose grains and scroll drawing are off. The scanner sheet just appears.

**The Quiet Counter Rule.** Staff see hundreds of cards a day. On the scanner, cards arrive already drawn. Only the sheet and the new stamp move.

## Owner screens
The owner pages are the one white part of Mohar (`[data-theme="owner"]` in `styles/tokens.css`): white page, maroon ink, red for actions and the current tab. A red band at the top carries the cafe's name and the page title. They live in `components/owner/`, so the app and the GitHub Pages demo draw the same screens.

### Setup
`/setup`, the first thing a new install shows. One question per screen: the cafe's name and area, its colour, the reward and the number of stamps, then the owner's name. The whole page takes the cafe's colour as soon as it is picked, and the real KolamCard sits beside the questions, so the owner sees their card while they make it. Dots show how far along they are. Problems show under the field, in a sentence that says what to do.

### Card, Staff and Poster
- **Card:** the same fields as setup, with the card preview on top on a phone and beside the form, held in place, on a computer. Once guests have cards the stamp count is locked, with a sentence that says why.
- **Staff:** one list, owners first. "Add someone" asks for a name and what they may do, then shows their link as a big QR with "Send on WhatsApp" and "Copy link". Removing someone asks once more in place; there are no pop-up boxes.
- **Poster:** an A5 poster in the cafe's colour with the QR on a white panel, ready for "Print poster". Print hides everything else.

### Dashboard charts
Charts are hand-built, no library.
One colour per chart. Busy hours colours only the busiest bar in red; the rest are a pale red. Bars are at most 24px wide with 4px rounded tops and a square base. Ranked bars (funnel, staff) are one red, thin, with the number at the end. Axes are quiet; text is maroon, never the bar colour. Every chart has a tap, hover and arrow-key readout and a "Show as numbers" table. Bars grow once; reduced motion is a fade.

### Demo band
On GitHub Pages the owner screens carry a turmeric band at the top: "Demo with made-up numbers. Nothing is saved."

## Do's and Don'ts

### Do:
- **Do** fill the screen or section with one strong colour.
- **Do** let the cafe's colour lead on guest pages, through `cafeStyle()`.
- **Do** use Baloo 2 for everything, at weight 800 for headings and main buttons.
- **Do** make every staff target at least 72px tall.
- **Do** keep QR codes maroon on plain white.
- **Do** keep long reading text maroon on white, as on the privacy page.
- **Do** give every new movement a reduced-motion version.
- **Do** write short, plain English.

### Don't:
- **Don't** go back to cream paper, serif type and terracotta.
- **Don't** go back to the pink coupon on grey with condensed green type.
- **Don't** make powder shiny, smooth or ball-like.
- **Don't** show stamps as a plain grid of circles. The line must join them.
- **Don't** break the line in a large kolam.
- **Don't** put white text on turmeric, or any text on Sunlit Red.
- **Don't** add decoration or extra motion to staff screens.
- **Don't** type colour codes into components. Use `styles/tokens.css` or `lib/colour.ts`.
