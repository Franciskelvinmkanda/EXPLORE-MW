# EXPLORE MW destination catalogue audit

Audit date: 2026-12-27  
Audit branch: `catalogue-audit-and-media`  
Baseline: `implementation/platform`

## Scope and publication safeguards

The starter seed contains 44 destination records. The seed command intentionally creates starter destinations as drafts; the public catalogue must not expose them until editorial, source, image and location checks are complete. Destination images are separately moderated and default to unapproved. Do not bulk-publish records or approve images solely because metadata exists in the seed.

## Baseline inventory

A structured read of `backend/apps/catalog/management/commands/seed_malawi_destinations.py` found:

- 44 starter destination records.
- 27 records have an image metadata tuple; 17 have no image metadata tuple.
- Only 2 records currently include coordinate pairs and coordinate source URLs: Chongoni Rock Art Area and Lake Chilwa.
- The other 42 records have no sourced coordinates in the starter seed.
- Image metadata presence is not proof that the file exists, depicts the named destination, has the stated licence, or is approved for publication.

## Verified corrections / findings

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
- Bandawe Mission Historic Site
- Chizumulu Island

Do not fill these gaps with generic Malawi landscape images, AI-generated documentary-looking photographs, or photographs of a different destination. For each new image, record the exact file/page URL, creator, licence and licence URL, attribution text, descriptive alt text, and editorial approval. For commercial reuse, confirm the licence permits the intended use and comply with attribution/share-alike requirements.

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
