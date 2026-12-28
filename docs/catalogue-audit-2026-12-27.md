# EXPLORE MW destination catalogue audit

Audit date: 2026-12-27  
Audit branch: `catalogue-audit-and-media`  
Baseline: `implementation/platform`

## Scope and publication safeguards

The starter seed contains 44 destination records. The seed command creates starter destinations as drafts; the public catalogue must not expose them until editorial, source, image and location checks are complete. The initial audit found that the seed command explicitly set seeded destination images to approved, overriding the model's unapproved default. This PR changes the seed to leave all seeded images unapproved and adds a regression test. No production database status has been changed. Do not bulk-publish records or approve images solely because metadata exists in the seed.

## Baseline inventory

A structured read of `backend/apps/catalog/management/commands/seed_malawi_destinations.py` found:

- 44 starter destination records.
- 27 records have an image metadata tuple; 17 have no image metadata tuple.
- 31 records now include coordinate pairs and source URLs. Eight more were added in this pass: Zomba Plateau, Majete Wildlife Reserve, Vwaza Marsh Wildlife Reserve, Senga Bay, Dzalanyama Forest Reserve, Lengwe National Park, Zomba War Memorial and Nkhotakota Wildlife Reserve.
- The other 13 records have no sufficiently reliable, destination-specific coordinate source in this audit and are intentionally left without coordinates. A broad district centroid, unrelated weather station or vague regional location is not used as a substitute.
- Image metadata presence is not proof that the file exists, depicts the named destination, has the stated licence, or is approved for publication. Of the 27 image tuples, 26 exact file pages have now been checked. The Mua Mission file page remains unverified; its category listing alone is not enough to validate creator and licence metadata.

## Verified corrections / findings

### Seed image approval safeguard

The seed command originally set `is_approved=True` for every seeded destination image. This bypassed the moderation default even though destination records remained drafts. The seed now writes `is_approved=False`; a regression test checks that a seed run creates no approved images. This code change does not retroactively alter image approvals already stored in any database. Before production publication, inspect existing image approval flags and manually review any images that were previously approved by the old seed behaviour.


### Eight additional destination references

- Zomba Plateau: -15.32715, 35.32094 — Mapcarta's named plateau landform feature. It is not a visitor entrance. https://mapcarta.com/14192254
- Majete Wildlife Reserve: -15.9215, 34.6194 — Key Biodiversity Areas central coordinate. It is a reserve reference point, not the main gate. https://www.keybiodiversityareas.org/en/site/factsheet/201404
- Vwaza Marsh Wildlife Reserve: -11.0113, 33.48221 — Mapcarta's named reserve feature. It is not a visitor entrance. https://mapcarta.com/28067662
- Senga Bay: -13.75, 34.61667 — GeoNames-derived bay feature. It is not a particular beach or lodge. https://mapcarta.com/14193560
- Dzalanyama Forest Reserve: -14.3706, 33.6107 — Key Biodiversity Areas central coordinate. It is not the lodge or reserve gate. https://www.keybiodiversityareas.org/en/site/factsheet/6673/site
- Lengwe National Park: -16.25778, 34.75139 — GeoNames park feature. It is not a specific visitor entrance. https://www.geonames.org/9613580/lengwe-national-park.html
- Zomba War Memorial: -15.3938, 35.31202 — OpenStreetMap monument feature for the King's African Rifles War Memorial. https://mapcarta.com/N902534157
- Nkhotakota Wildlife Reserve: -12.8725, 34.0350 — Key Biodiversity Areas central coordinate. It is not a visitor entrance or lodge. https://www.keybiodiversityareas.org/en/site/factsheet/6671

### Five Blantyre and Mangochi heritage-site points

The following destination pins use named OpenStreetMap features surfaced by Mapcarta. The source pages expose the feature type and coordinates; the notes distinguish a building or monument point from the surrounding district:

- Mandala House and Museum: -15.792720, 35.011510 — https://mapcarta.com/N4377684339
- Chichiri Museum: -15.804080, 35.039480 — https://mapcarta.com/N3047298959
- St Michael and All Angels Church: -15.784140, 35.020760 — https://mapcarta.com/W266259053
- Independence Arch: -15.804410, 35.043550 — https://mapcarta.com/W265971916
- Lake Malawi Museum: -14.480000, 35.272360 — https://mapcarta.com/N902487985

### Chintheche and Monkey Bay settlements

GeoNames provides populated-place reference points for both settlements:
- Chintheche: -11.830950, 34.167030 — https://www.geonames.org/930727/chintheche.html
- Monkey Bay: -14.082390, 34.916520 — https://www.geonames.org/926308/monkey-bay.html

These are settlement references, not individual beaches, jetties or accommodation entrances.

### Cape Maclear, Liwonde and Nyika visitor references

- Cape Maclear: GeoNames populated-place reference at -14.016670, 34.850000. This represents the village, not a particular beach or lodge. https://www.geonames.org/931618/cape-maclear.html
- Liwonde National Park: OpenStreetMap's Liwonde National Park Main Entrance Gate feature at -15.038520, 35.254220. This is the visitor gate, not a park-centre or wildlife-sighting point. https://mw.geoview.info/liwonde_national_park_main_entrance_gate,437238527w
- Nyika National Park: Nyika-Vwaza Trust's visitor guide lists Thazima Entrance at 10°50′ S, 33°35′ E. This is one visitor gate, not the park centroid. https://nyika-vwaza-trust.org/wp-content/uploads/Sig-Book-CC-04.07.23-PDF-version-indd-file.pdf#page=4

### PCGN coordinate references

The UK Government's Permanent Committee on Geographical Names (PCGN) Malawi Toponymic Factfile provides official reference points for named islands, Mount Mulanje and district administrative centres. The seed uses these as feature or town reference points, not as specific visitor entrances:

- Chizumulu Island: 12°01′11″ S, 34°37′25″ E.
- Likoma Island: 12°03′58″ S, 34°43′50″ E.
- Mount Mulanje: 15°56′59″ S, 35°35′37″ E.
- Blantyre administrative centre: 15°47′13″ S, 35°00′50″ E.
- Karonga administrative centre: 09°56′00″ S, 33°56′00″ E.
- Nkhata Bay administrative centre: 11°36′30″ S, 34°17′53″ E.
- Zomba administrative centre: 15°23′09″ S, 35°19′08″ E.

Reference: https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf

### Bandawe Mission coordinate

GeoNames identifies Old Bandawe Church as a church feature in Nkhata Bay District, Northern Region at -11.921180, 34.171850. The seed uses that specific church point as the mission-site reference and does not imply it is the boundary of the wider historic estate.

Reference: https://www.geonames.org/12178166/old-bandawe-church.html

### Livingstonia coordinate

GeoNames identifies Livingstonia as a populated place in Rumphi District at -10.606030, 34.107880. The seed stores the gazetteer page as the coordinate source and explicitly describes the pin as the wider town and mission settlement reference, not the entrance to the Stone House Museum.

Reference: https://www.geonames.org/927856/livingstonia.html

### Mua Mission coordinate

The official Kungoni Centre location page links to a Google Maps place pin for Mua Mission. The linked place URL contains coordinates 14.198542° S, 34.525144° E. The seed stores -14.198542, 34.525144 and records that this is a visitor reference point for the mission, not a boundary for the wider estate.

References:
- https://kungoni.org/location-contact.html
- https://www.google.mw/maps/place/Mua/@-14.201528,33.9645338,9z/data=!4m5!3m4!1s0x18df883dd6d016ef:0x65835991a1e0eb4d!8m2!3d-14.1985423!4d34.525144?hl=en

### Nankoma Island coordinate

Blue Zebra Island Lodge's official directions PDF identifies the lodge location on Nankoma Island as 13°54′08″ S, 34°37′37″ E. The seed stores this as -13.902222, 34.626944, with the PDF as the coordinate source. The same PDF separately marks 13.8138° S, 34.5929° E as the Matundu Cottage mainland collection point; that is not the island lodge coordinate. Blue Zebra's current contact page names Whistlers Cottage in Senga Bay as its boat pick-up point, so do not conflate the island lodge with either mainland reference.

References:
- https://bluezebra.mw/wp-content/uploads/2020/03/Blue-Zebra-Directions-Matundu-Cottage-Collection-Point.pdf#page=1
- https://bluezebra.mw/contact-us/

### Liwonde National Park image metadata

Seed image: `Liwonde-Park.jpg`  
Creator: Dr. Ferdinand Groeger

The Wikimedia Commons file page identifies the photograph as Liwonde National Park beside the Shire River and lists both the GNU Free Documentation License 1.2 or later and Creative Commons Attribution-ShareAlike 3.0 Unported. The seed currently records only GFDL 1.2 or later. This is not necessarily an invalid licence selection, but the source record should accurately preserve the available dual-licence information and the exact Commons file-page URL. Do not silently substitute the separate elephant photograph or crocodile banner.

Reference: https://commons.wikimedia.org/wiki/File:Liwonde-Park.jpg

### Kasungu National Park image metadata

Seed image: `Buffalo herd in Kasungu National Park.jpg`  
Creator: Salix Oculus

The Commons page confirms the file subject is a buffalo herd in Kasungu National Park, dated 11 October 2017, and licensed CC BY-SA 4.0. This is a destination-matched image record. Preserve the author attribution, licence link and file-page source in the published attribution.

Reference: https://commons.wikimedia.org/wiki/File:Buffalo_herd_in_Kasungu_National_Park.jpg

### Destination source references

Official tourism references reviewed include:

- Visit Malawi scenery: https://visitmalawi.mw/scenery/
- Visit Malawi northern region: https://visitmalawi.mw/northern-region/
- Visit Malawi central region: https://visitmalawi.mw/central-region/
- Visit Malawi southern region: https://visitmalawi.mw/southern-region/
- Malawi Tourism Council best places: https://mtc.mw/best-places-to-visit/
- Malawi Tourism south region: https://www.malawitourism.com/regions/south-malawi/

These are useful regional and destination context sources. They do not independently verify every individual attraction, visitor access detail, coordinate or image.

## Image gaps

The following 17 records have no image tuple in the starter seed and need a destination-specific photograph or an explicit no-image decision:

- Chintheche
- Karonga
- Dzalanyama Forest Reserve
- Blantyre
- Mangochi Lakeshore
- Monkey Bay
- Mangochi Historic Monuments
- Lake Malawi Museum
- Mtengatenga Postal Hut Museum
- Zomba War Memorial
- Khulubvi and Mbona Sacred Shrines
- National Memorial Tower
- Kamuzu Mausoleum
- Nkhotakota Historic Heritage Sites
- Kungoni Centre of Culture and Art
- Chizumulu Island
- Nankoma Island

Do not fill these gaps with generic Malawi landscape images, AI-generated documentary-looking photographs, or photographs of a different destination. For each new image, record the exact file/page URL, creator, licence and licence URL, attribution text, descriptive alt text, and editorial approval. For commercial reuse, confirm the licence permits the intended use and comply with attribution/share-alike requirements.

The Bandawe file page identifies the historic mission station in northern Malawi and shows a Public Domain Mark 1.0. Its original source metadata also says "Contact the repository for details". The subject match is verified, but keep the image unapproved until the repository rights statement is clarified.

## Blue Zebra Island Lodge media

The existing Blue Zebra business seed publishes the business and Nankoma Island location, but the current Business model has no business-image/gallery relation. The lodge's official website provides its own gallery and Nankoma Island information:

- https://bluezebra.mw/gallery/
- https://bluezebra.mw/nankoma-island/
- https://bluezebra.mw/about-us/

These pages establish a primary source for the lodge and its own photographs, but public availability is not a reuse licence. Request written permission or obtain a clearly stated licence before copying the lodge's images into EXPLORE MW. Until then, link to the official gallery or use a photograph supplied with explicit permission. The business image implementation should store image source, creator/rights holder, licence/permission evidence, alt text, ordering and approval status.

## Release gate for each destination

A destination is publish-ready only when all of the following are true:

1. Name, category, region and district are checked against reliable sources.
2. Description and visitor/access claims have a source and are not misleading or stale.
3. Map coordinates are a valid pair, have an HTTPS source, and are labelled accurately (entrance, settlement centroid, protected-area reference point, etc.).
4. Every displayed image depicts the destination and has a verified source, creator/rights holder, licence or written permission, attribution and alt text.
5. The cover image is explicitly approved; image moderation is not bypassed.
6. Publication is an intentional editorial decision, not a bulk status update.

## Next implementation sequence

1. Complete a per-record source and image review for all 44 entries.
2. Resolve and document all 42 missing coordinate pairs from authoritative mapping/location sources, distinguishing representative reference points from visitor entrances.
3. Add a reusable business photo/gallery model and API representation with moderation and rights metadata; add migrations and tests.
4. Add approved Blue Zebra media only after permission is documented.
5. Publish only records that pass the release gate.
6. Redesign the web experience around the published catalogue: one persistent Malawi map, scroll camera journey North → Centre → South, real location pins, and image-led destination previews.

## Audit limitations

This is an initial source/code audit, not a completed approval of all 44 records. It does not authorise publishing every draft. No production database statuses or image approvals have been changed by this audit.


## Additional Commons file-page checks

The following existing image assignments were checked against their Wikimedia Commons file pages. Their page descriptions match the destination/subject named in the seed, and the licence shown below is available on the file page. These are source/metadata checks only; image quality, current remote availability, cropping, and production rendering still need a separate visual check.

| Destination | Commons file | Creator | Verified licence |
|---|---|---|---|
| Cape Maclear | [Sunset at Cape Macclear (Malawi).jpg](https://commons.wikimedia.org/wiki/File:Sunset_at_Cape_Macclear_(Malawi).jpg) | Hans Hillewaert | CC BY-SA 4.0 |
| Mount Mulanje | [Mulanje Mountain, Malawi.jpg](https://commons.wikimedia.org/wiki/File:Mulanje_Mountain,_Malawi.jpg) | Wetcha116 | CC BY-SA 4.0 |
| Nyika National Park | [Nyika National Park, Malawi (2489516573).jpg](https://commons.wikimedia.org/wiki/File:Nyika_National_Park,_Malawi_(2489516573).jpg) | Joachim Huber | CC BY-SA 2.0 |
| Zomba Plateau | [Zomba Plateau seen from south.jpg](https://commons.wikimedia.org/wiki/File:Zomba_Plateau_seen_from_south.jpg) | Felefuchs | CC BY-SA 3.0 |
| Majete Wildlife Reserve | [Majete wildlife reserve.jpg](https://commons.wikimedia.org/wiki/File:Majete_wildlife_reserve.jpg) | David Davies | CC BY-SA 2.0 |
| Nkhata Bay | [Nkhatabay Malawi.jpg](https://commons.wikimedia.org/wiki/File:Nkhatabay_Malawi.jpg) | Chenthwere | CC0 1.0 |
| Likoma Island | [Ilala in Likoma Island.jpg](https://commons.wikimedia.org/wiki/File:Ilala_in_Likoma_Island.jpg) | Davidktorza | CC BY-SA 4.0 |
| Livingstonia | [The Livingstonia Mission. The manse at Livingstonia.jpg](https://commons.wikimedia.org/wiki/File:The_Livingstonia_Mission._The_manse_at_Livingstonia.jpg) | Society of Malawi, Historical and Scientific | CC BY-SA 4.0 |
| Viphya Highlands | [Viphya1.jpg](https://commons.wikimedia.org/wiki/File:Viphya1.jpg) | Dr. Thomas Wagner | GFDL 1.2+ and CC BY-SA options |
| Vwaza Marsh Wildlife Reserve | [Kazuni 1.jpg](https://commons.wikimedia.org/wiki/File:Kazuni_1.jpg) | Dr. Thomas Wagner | CC BY-SA 3.0 |
| Kasungu National Park | [Buffalo herd in Kasungu National Park.jpg](https://commons.wikimedia.org/wiki/File:Buffalo_herd_in_Kasungu_National_Park.jpg) | Salix Oculus | CC BY-SA 4.0 |
| Nkhotakota Wildlife Reserve | [Nkhotakota Wildlife Reserve, Malawi (2499240070).jpg](https://commons.wikimedia.org/wiki/File:Nkhotakota_Wildlife_Reserve,_Malawi_(2499240070).jpg) | Joachim Huber | CC BY-SA 2.0 |
| Chongoni Rock Art Area | [Chongoni rock art.jpg](https://commons.wikimedia.org/wiki/File:Chongoni_rock_art.jpg) | Malawi | Public domain dedication |
| Senga Bay | [Senga Bay Strand.JPG](https://commons.wikimedia.org/wiki/File:Senga_Bay_Strand.JPG) | Brian Dell | Public domain dedication |
| Lengwe National Park | [Lengwe.jpg](https://commons.wikimedia.org/wiki/File:Lengwe.jpg) | Dr. Thomas Wagner | GFDL 1.2+ and CC BY-SA options |
| Thyolo Tea Estates | [Teeplantage bei Thyolo.jpg](https://commons.wikimedia.org/wiki/File:Teeplantage_bei_Thyolo.jpg) | Dr. Ferdinand Groeger | GFDL 1.2+ and CC BY-SA 3.0 |
| Lake Chilwa | [Chilwa.jpg](https://commons.wikimedia.org/wiki/File:Chilwa.jpg) | NASA | Public domain (NASA World Wind screenshot) |
| Mandala House and Museum | [Mandala Manager's House, Blantyre.jpg](https://commons.wikimedia.org/wiki/File:Mandala_Manager%27s_House,_Blantyre.jpg) | Wandumi | CC BY-SA 3.0 |
| Chichiri Museum | [Chichiri Museum, Blantyre.jpg](https://commons.wikimedia.org/wiki/File:Chichiri_Museum,_Blantyre.jpg) | Wandumi | CC BY-SA 3.0 |
| St Michael and All Angels Church | [St Michael and All Angels Church facade, Blantyre, Malawi.JPG](https://commons.wikimedia.org/wiki/File:St_Michael_and_All_Angels_Church_facade,_Blantyre,_Malawi.JPG) | AndrewDressel | CC BY-SA 3.0 (also GFDL 1.2+) |
| Independence Arch | [Independence Arch, Blantyre.jpg](https://commons.wikimedia.org/wiki/File:Independence_Arch,_Blantyre.jpg) | Wandumi | CC BY-SA 3.0 |
| Zomba Historic Town | [Government House Zomba-Nyasaland.jpg](https://commons.wikimedia.org/wiki/File:Government_House_Zomba-Nyasaland.jpg) | National Archives of Malawi | CC BY-SA 4.0 |
| Culture and Museum Centre Karonga | [Karonga Museum.jpg](https://commons.wikimedia.org/wiki/File:Karonga_Museum.jpg) | Michael Phoya | CC BY-SA 4.0 |
| Livingstonia Mission Stone House Museum | [Stone House, Livingstonia.jpg](https://commons.wikimedia.org/wiki/File:Stone_House,_Livingstonia.jpg) | Michael Phoya | CC BY-SA 3.0 |
| Bandawe Mission Historic Site | ["Old Mission Station, Bandawe, Livingstonia", Malawi, ca.1910](https://commons.wikimedia.org/wiki/File:%22Old_Mission_Station,_Bandawe,_Livingstonia%22,_Malawi,_ca.1910_(imp-cswc-GB-237-CSWC47-LS4-1-003).jpg) | Unknown photographer; International Mission Photography Archive / USC Digital Library collection | Public Domain Mark 1.0 (page also says contact repository for rights details) |

The exact Mua image file page still requires direct page-level verification. The Commons category confirms that a file with the seeded name exists, but that is not sufficient to validate creator/licence metadata or confirm that the image depicts the mission building as the seed alt text claims.
