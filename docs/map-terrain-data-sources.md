# EXPLORE MW terrain data and map behaviour

## Elevation source

The homepage terrain mesh is sampled from the public Terrarium elevation tiles in the AWS Terrain Tiles bucket, originally assembled by Tilezen/Mapzen:

- Tile pattern: `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`
- Format: 256 × 256 Terrarium RGB elevation tiles.
- Tile zoom: 7 for the current Malawi overview.
- Current Malawi coverage: x=75–77, y=67–70 (12 tiles).
- Terrarium decoding: `height_m = R * 256 + G + B / 256 - 32768`.

The AWS endpoint documentation notes that the S3 tiles are intended for efficient networking from AWS infrastructure rather than as an uncached public browser endpoint. EXPLORE MW therefore requests them through the same-origin Cloudflare Worker route `/terrain/{z}/{x}/{y}.png`, which validates tile coordinates, adds CORS-safe image headers and caches successful tiles. Do not remove the proxy without replacing its caching and access controls.

References:
- https://github.com/tilezen/joerd/blob/master/docs/use-service.md
- https://github.com/tilezen/joerd/blob/master/docs/attribution.md
- https://registry.opendata.aws/terrain-tiles/

## Required attribution

Tilezen's attribution guidance identifies the relevant global elevation sources and requires attribution. The map displays these credits:

- SRTM and GMTED2010: courtesy of the U.S. Geological Survey.
- Global ETOPO1: NOAA.
- Tilezen/AWS Terrain Tiles as the tile packaging and distribution source.

Tilezen also lists regional providers for other parts of the world. If the terrain coverage or source mix changes, review its attribution page and update the displayed credits.

## Geographic layers

- Malawi district boundaries: geoBoundaries ADM2 GeoJSON, licensed CC BY 3.0 IGO.
- Major lake outlines: Natural Earth-derived lake geometry currently consumed from the existing project data source.
- The map uses Web Mercator north/south coordinates for the boundary mask, elevation crop, and marker projection so these layers align.
- The Lake Malawi label and destination markers are projected with the same animated camera transform as the 3D terrain.

## Destination pin rules

A destination is eligible for a map pin only when:
- `coordinates_verified` is true;
- latitude and longitude are both present and finite;
- the destination matches the active region and category/search filters.

The current starter seed contains 44 destinations, and 31 now have sourced coordinate pairs. The remaining 13 have no sufficiently reliable, destination-specific coordinate source in this audit and intentionally remain without coordinates. Do not use guessed coordinates, unrelated facilities or vague regional labels as destination pins. Each sourced point records a source URL and a note distinguishing an entrance, monument, settlement, landform or protected-area reference point.

## Scroll narrative

The homepage presents four camera stages:
1. Whole-country Malawi view.
2. Northern Region.
3. Central Region.
4. Southern Region.

The regional story cards and the camera share the same active stage. The map remains sticky while the story scrolls, so it is one continuous map-led experience rather than a separate map section after a conventional hero.
