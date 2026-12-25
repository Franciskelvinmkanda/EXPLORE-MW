# Destination Data and Image Provenance

**Status:** Initial implementation and starter import. Starter destinations remain drafts.

## Destination sources

Each destination can have multiple source records containing source type, title, publisher, HTTPS URL and internal editorial notes. Public API responses expose source title, publisher, URL and record timestamp. Internal notes are never exposed.

The starter dataset uses Visit Malawi, Malawi Tourism Council and Malawi Tourism destination guidance. Sources support editorial review; they do not guarantee that every statement is current. Editors must check the cited pages before publication.

## Images and reuse rights

Each destination image stores:
- HTTPS image URL and source page URL
- creator or rights holder
- licence name and licence URL
- attribution text
- descriptive alternative text
- cover-image flag, approval state and display order

The starter set uses Wikimedia Commons files. The licence stated on each individual file page is stored with the image. Attribution and licence details must remain available wherever an image is displayed. CC BY-SA and GFDL reuse may carry share-alike obligations.

The seeded images have their source and licence metadata recorded and are marked approved for image metadata review. Their parent destinations remain drafts, so neither the destinations nor their galleries are returned by the public API until the destination is published.

Before production, download and validate the approved original files, generate optimised derivatives and store them in controlled object storage. Commons should not be treated as the production image CDN.

## Starter dataset

Run from the backend directory:

`python manage.py seed_malawi_destinations`

The idempotent command now creates or updates **25 destination records** across all three regions:

### Northern Region (7)
- Nyika National Park, Rumphi (the park extends into Chitipa and Karonga)
- Nkhata Bay, Nkhata Bay
- Likoma Island, Likoma
- Livingstonia, Rumphi
- Viphya Highlands, Mzimba
- Vwaza Marsh Wildlife Reserve, Rumphi
- Chintheche, Nkhata Bay
- Karonga, Karonga

### Central Region (6)
- Kasungu National Park, Kasungu
- Nkhotakota Wildlife Reserve, Nkhotakota
- Chongoni Rock Art Area, Dedza
- Senga Bay, Salima
- Dzalanyama Forest Reserve, Lilongwe
- Mua Mission, Dedza

### Southern Region (12)
- Cape Maclear, Mangochi
- Liwonde National Park, Machinga
- Mount Mulanje, Mulanje
- Zomba Plateau, Zomba
- Majete Wildlife Reserve, Chikwawa
- Lengwe National Park, Chikwawa
- Thyolo Tea Estates, Thyolo
- Blantyre, Blantyre
- Lake Chilwa, Zomba
- Mangochi Lakeshore, Mangochi
- Monkey Bay, Mangochi

The command records two regional tourism sources for each destination. It seeds credited cover images only where a destination-specific image and reuse licence have been checked; other destinations intentionally have no image record yet rather than receiving a generic or misleading photograph. The expanded set contains 17 credited images and 50 source records. It does not publish destinations, mark them featured or add unverified coordinates. The district is a catalogue anchor; protected areas may span more than one district.

## Editorial workflow

1. Run the seed command in development.
2. Review destination name, district, summary and description against source pages.
3. Check that the image depicts the named destination.
4. Recheck the file page, creator and licence before production reuse.
5. Confirm alt text and visible attribution.
6. Publish only after factual and image review.

## API fields

Destination responses include:
- `sources`: source type, title, publisher, URL and record timestamp
- `images`: approved image URL, source URL, creator, licence, attribution, alt text, cover flag and sort order

Unapproved images and internal source notes are excluded from public responses. Draft and archived destinations remain hidden.

## Source register

- Visit Malawi, Scenery: https://visitmalawi.mw/scenery/
- Visit Malawi, Top Destinations: https://visitmalawi.mw/top-destinations/
- Visit Malawi, Southern Region: https://visitmalawi.mw/southern-region/
- Visit Malawi, Central Region: https://visitmalawi.mw/central-region/
- Visit Malawi, Northern Region: https://visitmalawi.mw/northern-region/
- Malawi Tourism, North Malawi: https://www.malawitourism.com/regions/north-malawi/
- Malawi Tourism, Central Malawi: https://www.malawitourism.com/regions/central-malawi/
- Malawi Tourism, South Malawi: https://www.malawitourism.com/regions/south-malawi/
- Malawi Tourism Council, Best Places to Visit: https://mtc.mw/best-places-to-visit/
- Malawi Tourism, First-timers Guide: https://www.malawitourism.com/news-blogs/a-first-timers-guide-to-malawi/
- Malawi Tourism, Lake Malawi National Park: https://www.malawitourism.com/regions/south-malawi/lake-malawi-national-park/

The individual image file pages are stored in each image record's `source_url` field and control the creator and licence metadata.


## Starter source-type mapping

- Visit Malawi is recorded as `official_tourism`.
- Malawi Tourism Council is recorded as `tourism_council`.
- Malawi Tourism editorial guides are recorded as `other`, not as a government or tourism-council publisher.

The seed command records one image for each starter destination. Image credits and licence names are preserved verbatim as reuse metadata, and the image file page remains the authority for the exact licence conditions.
