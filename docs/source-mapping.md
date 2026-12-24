# Source mapping and content decisions

The user confirmed January 2–11, 2027 as the active trek in a revised day-by-day program supplied on December 23, 2026. That direct instruction supersedes the earlier worksheet schedule. The supplied documents remain references, not files for public distribution. No source workbook, private roster, room allocation, or sample account detail is committed.

## Participant hub

| Site content                                                                                  | Source                                              | Decision                                                                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| January 2–11, 2027                                                                            | User’s revised program, December 23, 2026           | Use the user’s direct day-by-day schedule in place of the earlier January 3 start.                                                                                                                                                                                       |
| Seoul, Paju, Busan, Gyeongju                                                                  | Deck slides 5–10                                    | Correct “Gyoengju” spelling to Gyeongju.                                                                                                                                                                                                                                 |
| Politics/economy, nature, culture                                                             | Deck slide 6                                        | Use as trek themes.                                                                                                                                                                                                                                                      |
| January 2–11 daily activities                                                                 | User’s revised program, clarified December 23, 2026 | Publish the supplied sequence: arrival, Seoul and Paju visits, Busan, Gyeongju temple stay, Seoul farewell, and morning checkout. The trek concludes after checkout on January 11; onward travel is individual and must not be described as a required return to Boston. |
| January 6 HKS Alumni dinner                                                                   | User’s revised program, December 23, 2026           | Mark this dinner as tentative.                                                                                                                                                                                                                                           |
| January 7 Panstar visit and dinner                                                            | User’s revised program, December 23, 2026           | Treat both as scheduled itinerary items rather than an optional outing.                                                                                                                                                                                                  |
| $1,800 participation fee                                                                      | Deck slide 28; logistics `budget` B4                | Both sources support the fee. Do not invent a deposit amount or complete list of inclusions.                                                                                                                                                                             |
| $500 single-room supplement                                                                   | Logistics `budget` A5:B5                            | Mark subject to confirmation and availability.                                                                                                                                                                                                                           |
| Intercity travel included                                                                     | Deck slide 28                                       | Preserve inclusion but disclose train-versus-bus disagreement with `plan` H9:H17, J8:J10, K16:K23.                                                                                                                                                                       |
| Full participation, significant others, other schools, visa sponsorship, dietary restrictions | Deck slide 28                                       | Use FAQ statements. Refer visa applicants to official sources without asserting current immigration rules.                                                                                                                                                               |
| Organizing team and professional email addresses                                              | Deck slide 2                                        | Use listed names, programs, and professional contacts. Contact listing does not confer organizer access.                                                                                                                                                                 |
| Registration status                                                                           | Deck slide 29                                       | Do not present the historical application window as currently open. The slide's weekday labels are inconsistent and no deadline time zone is given. Direct people to the organizers.                                                                                     |

## Conflicts deliberately left unresolved

- `eng.plan`, `plan_cleaned`, and `plan_cleaned_eng` describe the March/Jeju route and are excluded from the current program.
- The January `plan` and `hotels` tabs disagree on the Busan property. The participant hub does not promise a particular hotel.
- The deck advertises round-trip train tickets, while the January working plan uses bus transfers. The hub labels the final mode as pending.
- The participant itinerary presents the institutional and speaker visits supplied in the user’s revised program. The HKS Alumni dinner alone is explicitly labeled tentative; broader aspirational deck visits are not inserted.
- Meals and transport coverage have unresolved notes in the budget. Do not describe all meals or all local transportation as included.
- The room-assignment tabs, `personal information`, `Visitor Information (eng)`, and actual payment rows are not public content.

## Organizer payment system

Authoritative structure: **Paymet_Log_Template.xlsx → Payment Request!A1:K1**. The logistics workbook contains a similarly named tab, but the user explicitly selected the standalone template as the payment-system reference.

The updated A–L headers are tested; J holds request date, K completion date, and L notes. These fields describe **outgoing payment requests / reimbursements**, not participant receipts. The app adds workflow and audit fields in R:Y, leaving M:Q intact.

Source template examples in rows 2–3 are marked `(예시)` and do not become real requests. Standalone `완료` markers without transaction details are not counted.

The template's M10 rate is a sample, not a verified current exchange rate. N10 and O10 use different fixed ranges, so appending rows cannot be assumed to update all original summaries. N11 converts KRW to USD; P12 combines USD and converted KRW. P13/P14 use an unexplained sample budget and four-way allocation. The website reproduces only the meaningful conversion relationship using an explicitly entered rate. It does not adopt the sample budget, allocation, or rate as current trek settings. Original cells are preserved and marked as legacy references in the setup guide.

## Interactive map

Public-place pins and their individual geographic source URLs are maintained in `content/locations.ts` and available in the landing page's Location sources disclosure. Map dates follow the same January draft used by the itinerary. Coordinates do not imply that a visit is confirmed. Imjingak represents the Paju/DMZ area only; the source plan does not specify the exact DMZ meeting point. Samsung Innovation Museum is correctly located in Suwon and grouped with Seoul-area activities. Hotels and unspecified meeting venues are not mapped.

## Participant discovery pages

The landing page and shared navigation link to `/people`, `/places`, `/things-to-do`, and `/food`. Content is maintained in `content/explore.ts`; places reuse `content/locations.ts`. People and activities follow the user’s revised January program, with Park Soo-Young added to the Busan day and the HKS Alumni dinner marked tentative. Food entries use named itinerary stops without inventing menus or tastings.

Shared navigation expands on mobile; guide cards stack, payment controls have touch targets, and payment rows retain the mobile card layout. On December 13, 2026, strikethrough formatting was removed from the Payment Request sheet, with all cell values and formulas verified unchanged.

## Card photographs and profiles

`content/photos.json` records local images, alt text, attribution, and source links; `content/photo-mapping.ts` assigns them to participant cards. The four organizer portraits are extracted from slide 2 and matched by the labeled columns (Yohan: image23; Taejun: image41; Hyeji: image18; Jiwon: image4). Organizer introductions use only their supplied HKS programs and graduation years. Guest portraits and travel photos primarily come from the supplied deck. Park Young-sun’s Rockefeller Foundation profile supplies her portrait and former minister role. Additional place and food photos use Wikimedia Commons, with individual author and license links on `/photo-credits`. Destination cards use distinct, location-specific photos so neighboring itinerary stops do not repeat generic imagery. Food photos and past group photos are labeled as previews. Source images are retained locally; Next Image handles responsive delivery and lazy loading.

Portrait framing uses square CSS viewports with per-photo crop coordinates in `content/photo-framing.ts`, reviewed together as a contact sheet. Source photographs are unchanged. Guest and organizer frames retain their aspect ratios on mobile; captions overlay the photo edge to keep adjacent card headings aligned.

## Refined imagery and navigation

The prospective-conversations section was removed at the organizer’s request; Lee Myung-bak and Ban Ki-moon are no longer displayed on the People page or credits. Available Commons photos were upgraded from their source image records at up to 1920px. Image delivery uses quality 90 and larger responsive candidates for cropped portraits, retaining the original people’s appearance. Low-resolution source portraits remain limited by their source detail.

Korean and CJK glyphs use locally hosted Nanum Myeongjo (regular and bold), from Google Fonts’ official repository, with OFL license included under `public/fonts`. Unicode ranges keep English typography unchanged. The floating navigation dial shows the active route, current section, and scroll progress; its panel includes page links, local section anchors, and map/itinerary shortcuts. Escape closes the panel and returns focus to its toggle.

Header tabs, page tabs, and dial links use a shared navigation controller. Page selections explicitly reset to scroll position zero, including repeated clicks on the active route. Section selections align with the measured sticky-header height and focus the destination without scrolling again. Modified clicks retain browser behavior; back/forward navigation is left to Next.js. Discovery pages use stable section IDs, and the dial includes a page-start shortcut.

## Final participant presentation

At the organizer’s request, participant pages use finished travel-guide language. The revised December 23 program is the current schedule; Panstar is scheduled, and the HKS Alumni dinner is tentative. Expanded descriptions add cultural context rather than new bookings, menus, access permissions, or meeting times. Room assignments and precise group meeting instructions remain private. Destination context was checked against Visit Seoul, Korea Tourism Organization, Samsung Newsroom, UNESCO, and Panstar’s official location page. Links appear in each page’s “Discover more” section and the map’s destination sources.

## English maps and daily route animation

The Leaflet basemap uses Esri’s Light Gray Base and English Light Gray Reference services with provider attribution. Map controls, route labels, and destination popups use English; outbound Google Maps links request English. `content/routes.ts` follows the revised January 2–11 sequence. New public-place pins cover Bukchon, Seodaemun Prison History Hall, Changdeokgung, Panstar’s published Busan headquarters, Haedong Yonggungsa, the forced-mobilization museum, and Gukje Market. City references on transfer days are explicitly labeled and are not pickup addresses. Venue-specific meetings without verified coordinates remain in the day’s narrative rather than receiving speculative pins. Routes are schematic, with no claim to road geometry, journey duration, or turn-by-turn guidance. Playback supports pause/resume, restart, whole-trek progression, manual day/stop selection, reduced-motion preferences, and pausing when the tab becomes hidden.

The original OpenStreetMap basemap was restored at the user’s request. The home overview control and daily route playback remain available. Basemap labels follow OpenStreetMap’s original local-language labeling.

### English street map correction

The detailed basemap now uses Esri World Basemap vector streets through MapLibre's Leaflet adapter. Labels prefer `_name_en`, then the provider's global name; untranslated non-Latin labels are omitted (some Korean streets have no English name in the source). Pins, centered selections, daily route animation, and the home overview button remain in Leaflet. The English Light Gray raster basemap is a compatibility fallback. Source styling: https://basemaps.arcgis.com/arcgis/rest/services/World_Basemap_v2/VectorTileServer/resources/styles/root.json ; localization reference: https://doc.arcgis.com/en/data-appliance/2024/vector-basemaps/localize-vb-styles.htm . Validated style, label expressions, and live tiles/font/sprite endpoints; all 36 tests and production build passed. Browser visual verification was not available in this session.
