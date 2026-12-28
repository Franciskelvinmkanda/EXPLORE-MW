import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowDown,ArrowUpRight,Compass,Search} from 'lucide-react';
import type {Destination} from './data';

type Props={
 destinations:Destination[];
 onRegionChange:(region:string)=>void;
 onDestinationSelect:(destination:Destination)=>void;
 category:string;
 onCategoryChange:(category:string)=>void;
 query:string;
 onQueryChange:(query:string)=>void;
 loading:boolean;
 apiError:string;
};
type GeoFeature={type:'Feature';geometry:{type:string;coordinates:any};properties?:Record<string,unknown>};
type GeoData={type?:string;features?:GeoFeature[]};
const DISTRICTS_URL='/geo/malawi/districts';
const REGIONS_URL='/geo/malawi/regions';
const COUNTRY_URL='/geo/malawi/country';
const LAKE_URL='/geo/malawi/lake';
const B={west:32.4,east:36.6,south:-17.4,north:-9};
const WIDTH=400,HEIGHT=1000;
const CATEGORIES=['All places','Nature','Culture','Lake & beaches','Wildlife','Adventure'];
const STAGES=[
 {region:'Malawi',eyebrow:'THE WARM HEART OF AFRICA',title:['A country shaped by water,','mountains and wonder.'],body:'Begin with the whole country. Follow the Great Rift Valley south, from the high northern plateau to the Shire Valley.',place:'MALAWI · EASTERN AFRICA',center:[34.45,-13.2] as [number,number],zoom:1},
 {region:'Northern Region',eyebrow:'01 / THE NORTH',title:['Where the land','reaches for the sky.'],body:'High plateaus, wild places and a quieter stretch of lakeshore. Follow the ridgelines into Malawi’s northern highlands.',place:'NYIKA · V WAZA · NKHATA BAY',center:[33.9,-10.9] as [number,number],zoom:2.05},
 {region:'Central Region',eyebrow:'02 / THE CENTRE',title:['A meeting place','of culture and water.'],body:'Travel between the central highlands and the lake. Find living heritage, welcoming towns and long horizons.',place:'NKHOTAKOTA · DEDZA · SALIMA',center:[34.1,-13.0] as [number,number],zoom:2.05},
 {region:'Southern Region',eyebrow:'03 / THE SOUTH',title:['Big landscapes.','Bolder adventures.'],body:'Ancient mountains, dramatic escarpments and the Shire Valley make the south a journey of its own.',place:'MULANJE · ZOMBA · LIWONDE',center:[35.0,-15.6] as [number,number],zoom:2.05}
];
export function normalizeGeoFeatures(data:unknown):GeoFeature[]{if(Array.isArray(data))return data.flatMap((item:any)=>{if(item?.type==='Feature'&&item.geometry?.type)return[item as GeoFeature];if(item?.geometry?.type&&item.geometry.coordinates)return[{type:'Feature',geometry:item.geometry,properties:item} as GeoFeature];return[];});if((data as GeoData)?.type==='FeatureCollection')return((data as GeoData).features||[]).filter(f=>f?.type==='Feature'&&!!f.geometry?.type);if((data as GeoFeature)?.type==='Feature'&&(data as GeoFeature).geometry?.type)return[data as GeoFeature];return[];}
export function getVerifiedDestinations(destinations:Destination[]){return destinations.filter(destination=>{const latitude=Number(destination.latitude),longitude=Number(destination.longitude);return destination.coordinates_verified&&destination.latitude!==null&&destination.longitude!==null&&Number.isFinite(latitude)&&Number.isFinite(longitude)&&latitude>=B.south&&latitude<=B.north&&longitude>=B.west&&longitude<=B.east;});}
export function getStageDestinations(destinations:Destination[],stageIndex:number){const stage=STAGES[stageIndex]||STAGES[0];return getVerifiedDestinations(destinations).filter(destination=>stage.region==='Malawi'||(destination.region?.name||'').trim().toLowerCase()===stage.region.toLowerCase());}
export function projectMalawiPoint(longitude:number,latitude:number){return{x:(longitude-B.west)/(B.east-B.west)*WIDTH,y:(B.north-latitude)/(B.north-B.south)*HEIGHT};}
function ringPath(ring:number[][]){return ring.map(([lon,lat],i)=>{const p=projectMalawiPoint(lon,lat);return(i?'L':'M')+p.x.toFixed(2)+','+p.y.toFixed(2);}).join(' ')+' Z';}
export function geometryPath(geometry:{type:string;coordinates:any}){const polygons=geometry.type==='Polygon'?[geometry.coordinates]:geometry.type==='MultiPolygon'?geometry.coordinates:[];return polygons.map((polygon:any)=>polygon.map((ring:number[][])=>ringPath(ring)).join(' ')).join(' ');}
export function transformForStage(index:number){const stage=STAGES[index]||STAGES[0],center=projectMalawiPoint(...stage.center),scale=stage.zoom;return`translate(${(WIDTH/2-center.x*scale).toFixed(2)} ${(HEIGHT/2-center.y*scale).toFixed(2)}) scale(${scale})`;}
export default function MalawiScrollExperience({destinations,onRegionChange,onDestinationSelect,category,onCategoryChange,query,onQueryChange,loading,apiError}:Props){
 const[active,setActive]=useState(0),[districts,setDistricts]=useState<GeoFeature[]>([]),[regions,setRegions]=useState<GeoFeature[]>([]),[country,setCountry]=useState<GeoFeature[]>([]),[lakes,setLakes]=useState<GeoFeature[]>([]),[geoState,setGeoState]=useState<'loading'|'ready'|'error'>('loading'),[geoError,setGeoError]=useState('');
 const activeRef=useRef(active);activeRef.current=active;
 const verified=useMemo(()=>getVerifiedDestinations(destinations),[destinations]);
 const pins=useMemo(()=>getStageDestinations(verified,active),[active,verified]);
 const stageTransform=useMemo(()=>transformForStage(active),[active]);
 // Convert detailed geographic geometry into SVG paths once, not on every scroll/story render.
 const districtPaths=useMemo(()=>districts.map((feature,index)=>({key:index,path:geometryPath(feature.geometry)})),[districts]);
 const regionPaths=useMemo(()=>regions.map((feature,index)=>({key:index,path:geometryPath(feature.geometry)})),[regions]);
 const countryPath=useMemo(()=>country.map(feature=>geometryPath(feature.geometry)).join(' '),[country]);
 const lakePaths=useMemo(()=>lakes.map((feature,index)=>({key:index,path:geometryPath(feature.geometry)})),[lakes]);
 useEffect(()=>{onRegionChange(active===0?'':STAGES[active].region);},[active,onRegionChange]);
 useEffect(()=>{const cards=Array.from(document.querySelectorAll<HTMLElement>('.terrain-story'));if(!cards.length||typeof IntersectionObserver==='undefined')return;const io=new IntersectionObserver(entries=>{const hit=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];const n=Number((hit?.target as HTMLElement|undefined)?.dataset.stage);if(Number.isInteger(n)&&n>=0&&n<4)setActive(n);},{rootMargin:'-34% 0px -38% 0px',threshold:[.15,.35,.6]});cards.forEach(card=>io.observe(card));return()=>io.disconnect();},[]);
 useEffect(()=>{
  const controller=new AbortController();
  const load=(url:string)=>fetch(url,{signal:controller.signal,cache:'force-cache'}).then(response=>{if(!response.ok)throw Error(`Geography request failed: ${url}`);return response.json();});
  // Show the country outline as soon as its small payload arrives; district detail must not
  // block the first meaningful map paint. All layers download concurrently.
  load(COUNTRY_URL).then(data=>{if(controller.signal.aborted)return;const features=normalizeGeoFeatures(data);if(!features.length)throw Error('National boundary data returned no geometry');setCountry(features);}).catch(error=>{if(!controller.signal.aborted){setGeoState('error');setGeoError(error instanceof Error?error.message:String(error));}});
  Promise.all([load(DISTRICTS_URL),load(REGIONS_URL)]).then(([districtData,regionData])=>{
   if(controller.signal.aborted)return;
   const d=normalizeGeoFeatures(districtData),r=normalizeGeoFeatures(regionData);
   if(!d.length||!r.length)throw Error(`Official Malawi boundary data returned incomplete geometry (districts: ${d.length}, regions: ${r.length})`);
   setDistricts(d);setRegions(r);setGeoState('ready');
  }).catch(error=>{if(!controller.signal.aborted){setGeoState('error');setGeoError(error instanceof Error?error.message:String(error));console.error('EXPLORE MW geography could not be loaded',error);}});
  load(LAKE_URL).then(data=>{if(!controller.signal.aborted)setLakes(normalizeGeoFeatures(data));}).catch(error=>{if(!controller.signal.aborted)console.warn('Lake Malawi polygon is temporarily unavailable',error);});
  return()=>controller.abort();
 },[]);
 const palette=category==='Culture'?'heritage':category==='Nature'?'nature':category==='Lake & beaches'?'water':category==='Wildlife'?'wildlife':category==='Adventure'?'adventure':'default';
 return <section className="terrain-experience map-first-experience" id="map" aria-label="Explore Malawi on an interactive geographic map">
  <div className="terrain-intro"><span className="terrain-kicker">A COUNTRY, ONE CONTINUOUS JOURNEY</span><h2>Discover the shape<br/><em>of Malawi.</em></h2><p>Start with the whole country. Scroll north to south and discover the places that make Malawi extraordinary.</p><div className="terrain-controls"><div className="terrain-filters" role="group" aria-label="Filter destinations by category">{CATEGORIES.map(item=><button type="button" key={item} className={category===item?'active':''} onClick={()=>onCategoryChange(item)}>{item}</button>)}</div><label className="terrain-search"><Search size={15}/><input aria-label="Search destinations on the map" placeholder="Find a place or district…" value={query} onChange={event=>onQueryChange(event.target.value)}/></label></div>{(loading||apiError)&&<p className="terrain-data-status" role="status">{loading?'Loading published destinations…':'Destination data is temporarily unavailable.'}</p>}<span className="terrain-scroll-cue"><ArrowDown size={14}/> SCROLL TO TRAVEL THROUGH MALAWI</span></div>
  <div className="terrain-layout map-first-layout">
   <div className="terrain-visual map-first-visual"><div className="terrain-visual-head"><span><Compass size={13}/> MALAWI · GEOGRAPHIC ATLAS</span><span>{String(active+1).padStart(2,'0')} / 04</span></div><div className="terrain-scene map-first-scene" data-palette={palette}>
    <div className="map-atlas-grid" aria-hidden="true"/><div className="map-country-stage">
     <svg className="malawi-atlas" viewBox="0 0 400 1000" role="img" aria-label="Map of Malawi showing official district and regional boundaries and Lake Malawi">
      <defs><linearGradient id="malawi-land" x1="0" x2="1" y1="0" y2="1"><stop offset="0%" stopColor="#e9e3d3"/><stop offset="100%" stopColor="#c9d4c6"/></linearGradient><filter id="map-shadow" x="-30%" y="-10%" width="160%" height="130%"><feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#061e30" floodOpacity=".25"/></filter></defs>
      <g className="malawi-map-geography" transform={stageTransform}>
       {lakePaths.map(feature=><path key={'lake-'+feature.key} className="malawi-lake" d={feature.path}/>)}
       <g className="malawi-districts" filter="url(#map-shadow)">{districtPaths.map(feature=><path key={'district-'+feature.key} d={feature.path} />)}</g>
       <g className="malawi-regions">{regionPaths.map(feature=><path key={'region-'+feature.key} d={feature.path} />)}</g>
       <path className="malawi-country-outline" d={countryPath}/>
       <text className="map-label lake-label" x="226" y="505" transform="rotate(-5 226 505)">LAKE MALAWI</text>
       <text className="map-label country-label" x="116" y="518" transform="rotate(-90 116 518)">MALAWI</text>
       {pins.map(destination=>{const p=projectMalawiPoint(Number(destination.longitude),Number(destination.latitude));return <g key={destination.id} className="malawi-destination-pin" role="button" tabIndex={0} aria-label={'Explore '+destination.name} onClick={()=>onDestinationSelect(destination)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();onDestinationSelect(destination);}}} transform={`translate(${p.x} ${p.y})`}><circle className="pin-halo" r="13"/><circle className="pin-core" r="5.5"/><circle className="pin-center" r="2"/><title>{destination.name}</title></g>;})}
      </g>
     </svg>
    </div>
    <div className="map-region-caption"><span>{STAGES[active].eyebrow}</span><strong>{STAGES[active].region==='Malawi'?'The whole country':STAGES[active].region}</strong><small>{pins.length?`${pins.length} verified destination${pins.length===1?'':'s'} in view`:'No public destinations with verified coordinates yet'}</small></div>
    {geoState==='loading'&&<div className="map-geography-status">Drawing Malawi from geographic boundary data…</div>}
    {geoState==='error'&&<div className="map-geography-status error">Map boundary data could not be loaded: {geoError}</div>}
    <div className="terrain-data-note">DISTRICT & REGION BOUNDARIES · NSO MALAWI / OCHA HDX CC BY 4.0 · LAKE POLYGON · NATURAL EARTH · <a href="https://github.com/bitacanalytics/mwmapdata" target="_blank" rel="noreferrer">DATA & ATTRIBUTION</a></div>
   </div><div className="terrain-visual-foot"><span>{pins.length} VERIFIED PLACES</span><span>SCROLL TO MOVE THROUGH THE REGIONS <ArrowDown size={12}/></span></div></div>
   <div className="terrain-stories">{STAGES.map((stage,index)=><article key={stage.region} className={'terrain-story'+(active===index?' is-active':'')} data-stage={index} data-region={stage.region} aria-current={active===index?'step':undefined}><button className="terrain-story-button" type="button" onClick={()=>setActive(index)}><span className="terrain-story-eyebrow">{stage.eyebrow}</span><strong>{stage.title.map(line=><span key={line}>{line}</span>)}</strong><span className="terrain-story-body">{stage.body}</span><span className="terrain-story-place">{stage.place}</span><span className="terrain-story-action">{index===0?'BEGIN THE JOURNEY':'EXPLORE THIS REGION'} <ArrowUpRight size={14}/></span></button></article>)}</div>
  </div>
 </section>;
}
