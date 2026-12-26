import {useEffect,useMemo,useState} from 'react';
import {MapContainer,CircleMarker,Popup,GeoJSON,Marker,useMap} from 'react-leaflet';
import {divIcon,geoJSON} from 'leaflet';
import type {Feature,FeatureCollection,Geometry} from 'geojson';
import type {Destination} from './data';

type Props={destinations:Destination[];onDistrictSelect:(name:string)=>void;selectedDistrict?:string;selectedRegion?:string;category?:string};
type MapPalette={land:string;landHover:string;line:string;pin:string;pinHalo:string;accent:string;muted:string};
export const MAP_PALETTES:Record<string,MapPalette>={
  default:{land:'#eaf7fd',landHover:'#c9eaf8',line:'#83c5e5',pin:'#f6c76b',pinHalo:'#102f50',accent:'#56b9e9',muted:'#9fc9dc'},
  Nature:{land:'#e7efe5',landHover:'#c9ddc4',line:'#8ba98a',pin:'#d7b96b',pinHalo:'#244b3c',accent:'#759b7b',muted:'#a8c0a8'},
  Culture:{land:'#f3e8d8',landHover:'#e8cfad',line:'#c99d70',pin:'#b55c3e',pinHalo:'#6b382c',accent:'#bd8053',muted:'#d5b99a'},
  'Lake & beaches':{land:'#e1f2f4',landHover:'#bce4e8',line:'#72b8c5',pin:'#f4c76b',pinHalo:'#102f50',accent:'#39a5b9',muted:'#9bcbd1'},
  Wildlife:{land:'#ecebdc',landHover:'#d8d7b2',line:'#a6a16a',pin:'#d5a94c',pinHalo:'#4c542f',accent:'#9a9b55',muted:'#c2bd8d'},
  Adventure:{land:'#e9ecec',landHover:'#d2dcdf',line:'#9eafb5',pin:'#d99a53',pinHalo:'#354d5c',accent:'#718e9c',muted:'#b1c0c5'}
};
export function getMapPalette(category='All places'):MapPalette{return MAP_PALETTES[category]||MAP_PALETTES.default;}
const DISTRICT_BOUNDARY_URL='https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/MWI/ADM2/geoBoundaries-MWI-ADM2_simplified.geojson';
const LAKE_BOUNDARY_URL='https://bitacanalytics.r-universe.dev/mwmapdata/data/major_lakes/json';
const REGION_BOUNDARY_URL='https://bitacanalytics.r-universe.dev/mwmapdata/data/mw_level_1/json';
function asFeatureCollection(value:unknown):FeatureCollection<Geometry>|null{
 const candidate=value as any;
 const features=Array.isArray(candidate)?candidate:candidate?.type==='FeatureCollection'&&Array.isArray(candidate.features)?candidate.features:candidate?.type==='Feature'?[candidate]:[];
 const valid=features.filter((feature:any)=>feature?.type==='Feature'&&feature.geometry&&typeof feature.geometry.type==='string'&&feature.geometry.coordinates);
 return valid.length?{type:'FeatureCollection',features:valid} as FeatureCollection<Geometry>:null;
}
const regionLabels=[{name:'NORTHERN REGION',position:[-10.9,33.55] as [number,number]},{name:'CENTRAL REGION',position:[-13.25,33.55] as [number,number]},{name:'SOUTHERN REGION',position:[-15.55,34.0] as [number,number]}];
function MapBounds({selectedRegion,regionBoundary}:{selectedRegion:string;regionBoundary:FeatureCollection<Geometry>|null}){const map=useMap();useEffect(()=>{map.setMaxBounds([[-18.2,31.5],[-8.0,38.3]]);const region=regionBoundary?.features.find(feature=>feature.geometry&&String(feature.properties?.ADM1_EN||feature.properties?.name||'').trim().toLowerCase()===selectedRegion.toLowerCase());if(region){map.fitBounds(geoJSON(region as any).getBounds(),{padding:[45,45],maxZoom:7});}else if(!selectedRegion){map.fitBounds([[-17.1,32.4],[-9.2,36.0]],{padding:[18,18]});}},[map,selectedRegion,regionBoundary]);return null;}
export default function MalawiMap({destinations,onDistrictSelect,selectedDistrict='',selectedRegion='',category='All places'}:Props){
 const [boundary,setBoundary]=useState<FeatureCollection<Geometry>|null>(null);
 const [lakeBoundary,setLakeBoundary]=useState<FeatureCollection<Geometry>|null>(null);
 const [regionBoundary,setRegionBoundary]=useState<FeatureCollection<Geometry>|null>(null);
 const [boundaryError,setBoundaryError]=useState(false);
 const palette=getMapPalette(category);
 useEffect(()=>{let active=true;fetch(DISTRICT_BOUNDARY_URL).then(r=>{if(!r.ok)throw new Error('District boundary unavailable');return r.json();}).then(data=>{if(active){const normalized=asFeatureCollection(data);setBoundary(normalized);if(!normalized)setBoundaryError(true);}}).catch(()=>{if(active)setBoundaryError(true);});fetch(LAKE_BOUNDARY_URL).then(r=>{if(!r.ok)throw new Error('Lake boundary unavailable');return r.json();}).then((data:Feature[])=>{if(active)setLakeBoundary(asFeatureCollection(data));}).catch(()=>{});fetch(REGION_BOUNDARY_URL).then(r=>{if(!r.ok)throw new Error('Region boundary unavailable');return r.json();}).then((data:Feature[])=>{if(active)setRegionBoundary(asFeatureCollection(data));}).catch(()=>{});return()=>{active=false;};},[]);
 const verified=useMemo(()=>destinations.filter(p=>p.coordinates_verified&&p.latitude!==null&&p.longitude!==null&&Number.isFinite(Number(p.latitude))&&Number.isFinite(Number(p.longitude))),[destinations]);
 const districtCount=boundary?.features?.length||0;
 const styleRegion=(feature?:Feature)=>{const name=String(feature?.properties?.ADM1_EN||feature?.properties?.name||'').trim();const selected=Boolean(selectedRegion)&&name.toLowerCase()===selectedRegion.toLowerCase();return {color:selected?palette.pinHalo:'#ffffff',weight:selected?3.2:1.4,opacity:.95,fillColor:'transparent',fillOpacity:0};};
 const styleFeature=(feature?:Feature)=>{const name=String(feature?.properties?.shapeName||feature?.properties?.shapeName_en||'').replace(/\s+District$/i,'').trim();const selected=Boolean(selectedDistrict)&&name.toLowerCase()===selectedDistrict.toLowerCase();return {color:selected?palette.pinHalo:palette.line,weight:selected?2.8:1.15,opacity:1,fillColor:selected?palette.landHover:palette.land,fillOpacity:selected ? 0.98 : 0.94,lineCap:'round' as const,lineJoin:'round' as const};};
 return <div className="map-frame map-frame--editorial">
  <div className="map-topline"><span>EXPLORE THE COUNTRY</span><span>13° 15′ S · 34° 18′ E</span></div>
  <MapContainer center={[-13.3,34.05]} zoom={6} minZoom={5} maxZoom={9} scrollWheelZoom={false} doubleClickZoom className="leaflet-map editorial-leaflet" aria-label="Interactive geographical map of Malawi showing the three regions, district boundaries, Lake Malawi and verified destinations">
   <MapBounds selectedRegion={selectedRegion} regionBoundary={regionBoundary}/>
   {boundary&&<GeoJSON key={category+'-'+selectedDistrict} data={boundary} style={styleFeature} onEachFeature={(feature:Feature,layer:any)=>{const district=String(feature.properties?.shapeName||feature.properties?.shapeName_en||'District').replace(/\s+District$/i,'').trim();layer.bindTooltip(district,{sticky:true,direction:'auto',className:'district-tooltip'});layer.on('mouseover',()=>layer.setStyle({weight:2.2,fillOpacity:1}));layer.on('mouseout',()=>layer.setStyle(styleFeature(feature)));layer.on('click',()=>{onDistrictSelect(district);const map=layer._map;if(map)map.fitBounds(layer.getBounds(),{padding:[45,45],maxZoom:8});});}}/>}
   {regionBoundary&&<GeoJSON key={'regions-'+selectedRegion} data={regionBoundary} style={styleRegion}/>}
   {lakeBoundary&&<GeoJSON key={'lake-'+category} data={lakeBoundary} style={{color:'#0a2944',weight:1.2,fillColor:'#102f50',fillOpacity:1,opacity:1}}/>}
   {regionLabels.map(region=><Marker key={region.name} position={region.position} icon={divIcon({className:'explore-map-label region-label',html:`<span>${region.name}</span>`,iconSize:[150,24],iconAnchor:[75,12]})} interactive={false}/>)}
   <Marker position={[-12.15,34.55]} icon={divIcon({className:'explore-map-label lake-label',html:'<span>LAKE MALAWI</span>',iconSize:[130,24],iconAnchor:[65,12]})} interactive={false}/>
   {verified.map(p=><CircleMarker key={p.id} center={[Number(p.latitude),Number(p.longitude)]} radius={7} pathOptions={{color:palette.pinHalo,weight:2,fillColor:palette.pin,fillOpacity:1}}><Popup className="destination-map-popup"><strong>{p.name}</strong><br/>{p.summary}</Popup></CircleMarker>)}
  </MapContainer>
  <div className="map-bottomline"><span>{boundary?districtCount+' DISTRICT AREAS':boundaryError?'DISTRICT DATA UNAVAILABLE':'LOADING DISTRICT GEOGRAPHY'}</span><span>{verified.length} VERIFIED PLACES</span></div>
  <p className="map-attribution">District geography: geoBoundaries Malawi ADM2 · CC BY 3.0 IGO. Lake geometry: Natural Earth, distributed in mwmapdata. <a href="https://www.geoboundaries.org/" target="_blank" rel="noreferrer">District data</a> · <a href="https://bitacanalytics.r-universe.dev/mwmapdata" target="_blank" rel="noreferrer">Lake data and package licence</a>.</p>
 </div>;
}
