# Destination Data and Image Provenance

**Status:** Expanded sourced starter catalogue. All seeded destinations remain drafts.

Every destination has a controlled `destination_type`: nature, wildlife, lakeshore, mountain, island, town, historical site, museum, cultural heritage, religious heritage or other. The public API returns this value and supports filtering with `?type=`.

## Expanded starter catalogue

Run from the backend directory: `python manage.py seed_malawi_destinations`.

The idempotent command creates or updates **43 destination records** across all three regions, with **73 source records** and **27 credited cover images**. Records remain drafts and have no coordinates unless verified.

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
