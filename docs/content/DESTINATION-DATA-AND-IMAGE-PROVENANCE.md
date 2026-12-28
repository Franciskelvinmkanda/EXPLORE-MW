# Destination Data and Image Provenance

**Status:** Expanded sourced starter catalogue. All seeded destinations remain drafts.

Every destination has a controlled `destination_type`: nature, wildlife, lakeshore, mountain, island, town, historical site, museum, cultural heritage, religious heritage or other. The public API returns this value and supports filtering with `?type=`.

## Expanded starter catalogue

Run from the backend directory: `python manage.py seed_malawi_destinations`.

The idempotent command creates or updates **43 destination records** across all three regions, with **81 source records** and **27 credited cover images**. Records remain drafts and have no coordinates unless verified.

### Northern Region (12)
- Nyika National Park
- Nkhata Bay
- Likoma Island
- Livingstonia
- Viphya Highlands
- Vwaza Marsh Wildlife Reserve
- Chintheche
- Karonga
- Culture and Museum Centre Karonga
- Livingstonia Mission Stone House Museum
- Bandawe Mission Historic Site
- Chizumulu Island

### Central Region (10)
- Kasungu National Park
- Nkhotakota Wildlife Reserve
- Chongoni Rock Art Area
- Senga Bay
- Dzalanyama Forest Reserve
- Mua Mission
- National Memorial Tower
- Kamuzu Mausoleum
- Nkhotakota Historic Heritage Sites
- Kungoni Centre of Culture and Art

### Southern Region (21)
- Cape Maclear
- Liwonde National Park
- Mount Mulanje
- Zomba Plateau
- Majete Wildlife Reserve
- Lengwe National Park
- Thyolo Tea Estates
- Blantyre
- Lake Chilwa
- Mangochi Lakeshore
- Monkey Bay
- Mandala House and Museum
- Chichiri Museum
- St Michael and All Angels Church
- Independence Arch
- Mangochi Historic Monuments
- Lake Malawi Museum
- Mtengatenga Postal Hut Museum
- Zomba Historic Town
- Zomba War Memorial
- Khulubvi and Mbona Sacred Shrines

These are discovery records, not a claim that every item is staffed or open daily. Some are areas or clusters of heritage points rather than single ticketed attractions. Confirm access arrangements before publication. Sacred sites require consultation with recognised custodians and respectful visitor protocols.

## Sources

The catalogue uses Visit Malawi's Museums and Monuments, regional and city pages; Malawi Tourism's regional and heritage guides; UNESCO's Chongoni Rock-Art record; and the Kungoni Centre's own site. Source records are attached to individual destinations. Editors must recheck them before publication.

- https://visitmalawi.mw/museums-and-monuments/
- https://visitmalawi.mw/blantyre-city/
- https://visitmalawi.mw/zomba/
- https://visitmalawi.mw/northern-region/
- https://visitmalawi.mw/likoma-and-chizumulu-islands/
- https://whc.unesco.org/en/list/476/
- https://www.kungoni.org/
- https://www.malawitourism.com/experiences/culture/museums-historical-sites/
- https://www.malawitourism.com/regions/south-malawi/mangochi/
- https://www.malawitourism.com/regions/central-malawi/nkhotakota/
- https://www.malawitourism.com/news-blogs/in-the-footsteps-of-david-livingstone-discovering-nkhotakotas-historic-past/
- https://www.malawitourism.com/news-blogs/malawi-home-to-three-unesco-world-heritage-sites-and-counting/

## Images and reuse rights

Existing credited Wikimedia Commons image records are preserved with their creator, exact file page, licence, attribution and alt text. Three additional heritage photographs are credited for Mandala House (Wandumi, CC BY-SA 3.0), Chichiri Museum (Wandumi, CC BY-SA 3.0) and Culture and Museum Centre Karonga (Michaelphoya, CC BY-SA 4.0). Further verified destination-specific photographs now cover St Michael and All Angels Church, Government House Zomba, Livingstonia Stone House, Bandawe Mission, Independence Arch and Mua Mission. Other new museum and historical-site records are not assigned generic images. A destination-specific photograph must be sourced, its exact file page and licence checked, and attribution recorded before it is added. Do not publish an unrelated or unlicensed image to fill a gallery slot.

Before production, validate and optimise approved image files and store them in controlled object storage. Commons should not be treated as the production image CDN.

Additional Commons image file pages:
- Mandala Manager's House, Blantyre: https://commons.wikimedia.org/wiki/File:Mandala_Manager%27s_House,_Blantyre.jpg
- Chichiri Museum, Blantyre: https://commons.wikimedia.org/wiki/File:Chichiri_Museum,_Blantyre.jpg
- Karonga Museum: https://commons.wikimedia.org/wiki/File:Karonga_Museum.jpg

## Editorial workflow

1. Review destination name, type, district, summary and description against cited sources.
2. Confirm public access, permission requirements, guide requirements and any restricted areas.
3. For sacred sites, consult recognised custodians and record visitor protocols.
4. Verify each photograph, creator, licence, alt text and visible attribution.
5. Publish only after factual, access and image review.

Historical material about slavery, colonialism, religious missions and political history must be presented accurately and respectfully. Draft and archived destinations remain hidden from public API responses. Internal source notes and unapproved images are not exposed.


Additional heritage image records added in the latest catalogue update:
- St Michael and All Angels Church, Blantyre: AndrewDressel, CC BY-SA 3.0. Source: https://commons.wikimedia.org/wiki/File:St_Michael_and_All_Angels_Church_facade,_Blantyre,_Malawi.JPG
- Government House, Zomba: National Archives of Malawi, CC BY-SA 4.0. Source: https://commons.wikimedia.org/wiki/File:Government_House_Zomba-Nyasaland.jpg


Further destination-specific heritage images added:
- Livingstonia Stone House: Michael Phoya, CC BY-SA 3.0. https://commons.wikimedia.org/wiki/File:Stone_House,_Livingstonia.jpg
- Bandawe Mission historic station: Unknown photographer, International Mission Photography Archive, Public Domain Mark 1.0. https://commons.wikimedia.org/wiki/File:%22Old_Mission_Station,_Bandawe,_Livingstonia%22,_Malawi,_ca.1910_(imp-cswc-GB-237-CSWC47-LS4-1-003).jpg
- Independence Arch, Blantyre: Wandumi, CC BY-SA 3.0. https://commons.wikimedia.org/wiki/File:Independence_Arch,_Blantyre.jpg
- Mua Mission: Moongateclimber, CC BY-SA 3.0. https://commons.wikimedia.org/wiki/File:Mua_mission_malawi.jpg


## Visitor information, access and map data

Visitor information is deliberately incomplete where authoritative current details were not available. Blank opening hours, fees, visit duration and best-season fields mean **not verified**, not that a site is closed or free. Editors must confirm operational details with the responsible museum, park authority, local guide association or recognised custodians before publication.

Verified or source-attributed visitor notes added to the seed include:
- **Chongoni Rock-Art Area:** UNESCO lists the property reference coordinates as 14°13′06.675″S, 34°12′25.466″E. The stored decimal point is -14.218521, 34.207074. This represents the UNESCO property reference point, not an entrance. Malawi Tourism reports no visitor facilities or reception and recommends seeking local guidance. UNESCO notes that some sites are active ceremonial places and that formal access arrangements with traditional leaders and the Department of Forestry are important. Treat visits as permission-led and never assume unrestricted public access. Sources: https://whc.unesco.org/en/list/476/maps and https://www.malawitourism.com/regions/central-malawi/chongoni-rock-art/
- **Kungoni Centre / Chamare Museum:** the centre publishes Monday–Saturday 08:00–16:00, closed Sunday, with special arrangements possible by email; groups and cultural-course visitors should be arranged in advance. Confirm public and church holiday hours. Source: https://kungoni.org/location-contact.html
- **Culture & Museum Centre Karonga:** the centre publishes Monday–Saturday 08:30–17:00 and Sunday 13:00–17:00. Confirm directly before travel. Source: https://www.warmheartofmalawi.org/
- **Chichiri Museum:** a Malawi Embassy cultural guide publishes 08:00–16:00 daily. This is secondary, not a live museum notice, so the catalogue explicitly tells visitors to confirm with the Department of Museums and Monuments. Source: https://www.malawiembassy.de/.cm4all/uproc.php/0/Experience%20the%20Cultural%20Heritage.pdf?_=18a9842bbec&cdp=a
- **Zomba War Memorial:** Visit Malawi places it inside Cobbe Barracks. The catalogue flags restricted access and requires permission rather than suggesting walk-in access. Source: https://visitmalawi.mw/museums-and-monuments/
- **Liwonde, Majete and Nkhotakota:** official African Parks pages provide park context and contact routes. The catalogue instructs visitors to confirm entry, accommodation and activities with the park before travel. Sources: https://www.africanparks.org/the-parks/liwonde, https://www.africanparks.org/the-parks/majete, https://www.africanparks.org/the-parks/nkhotakota

Mount Mulanje, Nyika and Zomba Plateau carry practical preparation notes based on official tourism guidance. No invented admission prices, exact journey times, opening hours or fixed visit durations have been added.

Additional mapped and contact-source records:
- **Lake Chilwa:** Malawi's UNESCO Tentative List entry provides a wetland reference coordinate of -15.3000, 35.7000 and identifies the wetland across Machinga, Phalombe and Zomba. The coordinate is explicitly not a visitor access point. Source: https://whc.unesco.org/en/tentativelists/6906/
- **Liwonde National Park:** official African Parks visitor contact page: https://www.africanparks.org/the-parks/liwonde/contact
- **Majete Wildlife Reserve:** official African Parks visitor contact page: https://www.africanparks.org/the-parks/majete/contact
- **Nkhotakota Wildlife Reserve:** official African Parks visitor contact page: https://www.africanparks.org/the-parks/nkhotakota/contact
