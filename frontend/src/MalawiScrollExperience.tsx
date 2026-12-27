import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowDown,ArrowUpRight,Compass,MapPin,Search} from 'lucide-react';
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
const DISTRICTS_URL='https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/MWI/ADM2/geoBoundaries-MWI-ADM2_simplified.geojson';
const LAKE_URL='https://bitacanalytics.r-universe.dev/mwmapdata/data/major_lakes/json';
const B={west:32.4,east:36.6,south:-17.4,north:-9};
const TERRAIN_ZOOM=7;
const CATEGORIES=['All places','Nature','Culture','Lake & beaches','Wildlife','Adventure'];
export function getVerifiedDestinations(destinations:Destination[]){return destinations.filter(destination=>{const latitude=Number(destination.latitude),longitude=Number(destination.longitude);return destination.coordinates_verified&&destination.latitude!==null&&destination.longitude!==null&&Number.isFinite(latitude)&&Number.isFinite(longitude)&&latitude>=B.south&&latitude<=B.north&&longitude>=B.west&&longitude<=B.east;});}
const STAGES=[
 {region:'Malawi',eyebrow:'THE WARM HEART OF AFRICA',title:['A country shaped by water,','mountains and wonder.'],body:'Begin above the landscape. Follow the Great Rift Valley south, from the high northern plateau to the Shire Valley.',place:'MALAWI · EASTERN AFRICA',focus:0},
 {region:'Northern Region',eyebrow:'01 / THE NORTH',title:['Where the land','reaches for the sky.'],body:'High plateaus, wild places and a quieter stretch of lakeshore. Follow the ridgelines into Malawi’s northern highlands.',place:'NYIKA · V WAZA · NKHATA BAY',focus:.62},
 {region:'Central Region',eyebrow:'02 / THE CENTRE',title:['A meeting place','of culture and water.'],body:'Travel between the central highlands and the lake. Find living heritage, welcoming towns and long horizons.',place:'NKHOTAKOTA · DEDZA · SALIMA',focus:.02},
 {region:'Southern Region',eyebrow:'03 / THE SOUTH',title:['Big landscapes.','Bolder adventures.'],body:'Ancient mountains, dramatic escarpments and the Shire Valley make the south a journey of its own.',place:'MULANJE · ZOMBA · LIWONDE',focus:-.62}
];
export function getStageDestinations(destinations:Destination[],stageIndex:number){const stage=STAGES[stageIndex]||STAGES[0];return getVerifiedDestinations(destinations).filter(destination=>stage.region==='Malawi'||(destination.region?.name||'').trim().toLowerCase()===stage.region.toLowerCase());}
function tileX(longitude:number,zoom:number){return (longitude+180)/360*2**zoom;}
function tileY(latitude:number,zoom:number){const lat=Math.max(-85.05112878,Math.min(85.05112878,latitude))*Math.PI/180;return (1-Math.asinh(Math.tan(lat))/Math.PI)/2*2**zoom;}
type CameraState={focus:number;zoom:number;pitch:number;yaw:number};
export function projectTerrainPoint(longitude:number,latitude:number,height:number,camera:CameraState){const u=(longitude-B.west)/(B.east-B.west),w=(tileY(latitude,1)-tileY(B.north,1))/(tileY(B.south,1)-tileY(B.north,1));let x=(u-.5)*.76,y=height,z=(1-2*w)*1.62-camera.focus;const cy=Math.cos(camera.yaw),sy=Math.sin(camera.yaw),rotatedX=cy*x-sy*z;z=sy*x+cy*z;x=rotatedX;const cx=Math.cos(camera.pitch),sx=Math.sin(camera.pitch),rotatedY=cx*y-sx*z,rotatedZ=sx*y+cx*z,clipW=2.1+rotatedZ*.19;return{left:(x*camera.zoom/clipW+1)*50,top:(1-rotatedY*camera.zoom*1.06/clipW)*50};}
export function getTerrainTileRange(bounds=B,zoom=TERRAIN_ZOOM){return{xStart:Math.floor(tileX(bounds.west,zoom)),xEnd:Math.floor(tileX(bounds.east,zoom)),yStart:Math.floor(tileY(bounds.north,zoom)),yEnd:Math.floor(tileY(bounds.south,zoom))};}
function blankCanvas(){const canvas=document.createElement('canvas');canvas.width=2;canvas.height=2;return canvas;}
function features(data:any):any[]{if(Array.isArray(data))return data.filter(f=>f?.type==='Feature');if(data?.type==='FeatureCollection')return(data.features||[]).filter((f:any)=>f?.type==='Feature');return data?.type==='Feature'?[data]:[];}
function textureCanvas(data:any,outline=false){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024;const ctx=canvas.getContext('2d');if(!ctx)return canvas;const north=tileY(B.north,1),south=tileY(B.south,1);features(data).forEach(f=>{const g=f.geometry;if(!g)return;const polys=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];polys.forEach((poly:any)=>poly.forEach((ring:any)=>{if(!ring?.length)return;ctx.beginPath();ring.forEach((p:any,i:number)=>{const x=(p[0]-B.west)/(B.east-B.west)*canvas.width,y=(tileY(p[1],1)-north)/(south-north)*canvas.height;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.closePath();if(outline){ctx.strokeStyle='rgba(190,232,248,.42)';ctx.lineWidth=1.2;ctx.stroke();}else{ctx.fillStyle='#fff';ctx.fill('evenodd');}}));});return canvas;}
async function loadTerrainCanvas(signal:AbortSignal){
 const range=getTerrainTileRange(),tileSize=256;
 const mosaic=document.createElement('canvas');
 mosaic.width=(range.xEnd-range.xStart+1)*tileSize;
 mosaic.height=(range.yEnd-range.yStart+1)*tileSize;
 const context=mosaic.getContext('2d');
 if(!context)throw new Error('Terrain canvas unavailable');
 const requests:Promise<void>[]=[];
 for(let y=range.yStart;y<=range.yEnd;y++)for(let x=range.xStart;x<=range.xEnd;x++){
  requests.push((async()=>{
   const response=await fetch('/terrain/'+TERRAIN_ZOOM+'/'+x+'/'+y+'.png',{signal});
   if(!response.ok)throw new Error('Terrain elevation tile unavailable');
   const bitmap=await createImageBitmap(await response.blob());
   context.drawImage(bitmap,(x-range.xStart)*tileSize,(y-range.yStart)*tileSize,tileSize,tileSize);
   bitmap.close();
  })());
 }
 await Promise.all(requests);
 if(signal.aborted)throw new DOMException('Aborted','AbortError');
 const cropped=document.createElement('canvas');cropped.width=512;cropped.height=1024;
 const cropContext=cropped.getContext('2d');if(!cropContext)throw new Error('Terrain crop canvas unavailable');
 const sx=(tileX(B.west,TERRAIN_ZOOM)-range.xStart)*tileSize;
 const ex=(tileX(B.east,TERRAIN_ZOOM)-range.xStart)*tileSize;
 const sy=(tileY(B.north,TERRAIN_ZOOM)-range.yStart)*tileSize;
 const ey=(tileY(B.south,TERRAIN_ZOOM)-range.yStart)*tileSize;
 cropContext.drawImage(mosaic,sx,sy,ex-sx,ey-sy,0,0,cropped.width,cropped.height);
 return cropped;
}
const VS='attribute vec2 aPos;attribute vec2 aUv;attribute float aHeight;attribute float aLight;uniform float uTime,uFocus,uZoom,uPitch,uYaw;varying vec2 vUv;varying float vHeight,vLight;void main(){float x=aPos.x,z=aPos.y,h=aHeight;vec3 p=vec3(x*.76,h,z*1.62-uFocus);float cy=cos(uYaw),sy=sin(uYaw),px=p.x;p.x=cy*px-sy*p.z;p.z=sy*px+cy*p.z;float cx=cos(uPitch),sx=sin(uPitch),py=cx*p.y-sx*p.z,pz=sx*p.y+cx*p.z;p.y=py;p.z=pz;gl_Position=vec4(p.x*uZoom,p.y*uZoom*1.06,p.z*.08,2.1+p.z*.19);vUv=aUv;vHeight=h;vLight=aLight;}';
const FS='precision mediump float;uniform sampler2D uLand,uLake,uLines;uniform float uTime,uPalette;varying vec2 vUv;varying float vHeight,vLight;void main(){float land=texture2D(uLand,vUv).r,lake=texture2D(uLake,vUv).r;if(land<.12&&lake<.12)discard;if(lake>.12){float wave=.012*sin(vUv.y*72.0+uTime*.45);gl_FragColor=vec4(.025+wave,.16+wave,.28+wave,.99);return;}float elevation=clamp(vHeight/.34,0.0,1.0);vec3 low=vec3(.055,.22,.20),mid=vec3(.16,.40,.30),high=vec3(.78,.82,.72);if(uPalette>0.5&&uPalette<1.5){low=vec3(.045,.19,.12);mid=vec3(.23,.39,.22);high=vec3(.73,.77,.56);}else if(uPalette>1.5&&uPalette<2.5){low=vec3(.25,.15,.10);mid=vec3(.55,.29,.18);high=vec3(.83,.69,.48);}else if(uPalette>2.5&&uPalette<3.5){low=vec3(.06,.19,.25);mid=vec3(.16,.39,.45);high=vec3(.76,.81,.72);}else if(uPalette>3.5&&uPalette<4.5){low=vec3(.22,.23,.12);mid=vec3(.47,.44,.22);high=vec3(.77,.72,.48);}else if(uPalette>4.5){low=vec3(.12,.19,.23);mid=vec3(.35,.43,.45);high=vec3(.78,.81,.79);}vec3 col=mix(low,mid,smoothstep(0.0,.52,elevation));col=mix(col,high,smoothstep(.68,1.0,elevation));float line=smoothstep(.08,.26,texture2D(uLines,vUv).r);col=mix(col,vec3(.66,.83,.80),line*.24);gl_FragColor=vec4(col*vLight,.99);}';
function init(canvas:HTMLCanvasElement){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'high-performance'});if(!gl)return null;
 const compile=(type:number,src:string)=>{const shader=gl.createShader(type);if(!shader)throw Error('Shader unavailable');gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'Shader error');return shader;};
 const program=gl.createProgram();if(!program)throw Error('Program unavailable');gl.attachShader(program,compile(gl.VERTEX_SHADER,VS));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,FS));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'Link error');gl.useProgram(program);
 const cols=112,rows=224,vertexCount=(cols+1)*(rows+1),indices:number[]=[],vertices=new Float32Array(vertexCount*6);
 for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){const u=x/cols,w=1-y/rows,index=(y*(cols+1)+x)*6;vertices[index]=u-.5;vertices[index+1]=w*2-1;vertices[index+2]=u;vertices[index+3]=w;vertices[index+4]=0;vertices[index+5]=.82;}
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const a=y*(cols+1)+x,b=a+cols+1;indices.push(a,b,a+1,a+1,b,b+1);}
 const vb=gl.createBuffer(),ib=gl.createBuffer();if(!vb||!ib)throw Error('Buffer unavailable');
 gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 const stride=24,position=gl.getAttribLocation(program,'aPos'),uv=gl.getAttribLocation(program,'aUv'),height=gl.getAttribLocation(program,'aHeight'),light=gl.getAttribLocation(program,'aLight');
 gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,stride,0);
 gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,stride,8);
 gl.enableVertexAttribArray(height);gl.vertexAttribPointer(height,1,gl.FLOAT,false,stride,16);
 gl.enableVertexAttribArray(light);gl.vertexAttribPointer(light,1,gl.FLOAT,false,stride,20);
 const textures=[gl.createTexture(),gl.createTexture(),gl.createTexture()];if(textures.some(texture=>!texture))throw Error('Texture unavailable');
 const uploadTexture=(texture:WebGLTexture,source:HTMLCanvasElement)=>{gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,1);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);};
 textures.forEach((texture,index)=>{gl.activeTexture(gl.TEXTURE0+index);uploadTexture(texture!,blankCanvas());gl.uniform1i(gl.getUniformLocation(program,['uLand','uLake','uLines'][index]!),index);});
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
 const upload=(land:HTMLCanvasElement,lake:HTMLCanvasElement,lines:HTMLCanvasElement,elevation:HTMLCanvasElement)=>{
  uploadTexture(textures[0]!,land);uploadTexture(textures[1]!,lake);uploadTexture(textures[2]!,lines);
  const dem=elevation.getContext('2d')?.getImageData(0,0,elevation.width,elevation.height).data;
  const water=lake.getContext('2d')?.getImageData(0,0,lake.width,lake.height).data;
  const heights=new Float32Array(vertexCount);
  for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){const u=x/cols,w=1-y/rows,px=Math.min(elevation.width-1,Math.round(u*(elevation.width-1))),py=Math.min(elevation.height-1,Math.round((1-w)*(elevation.height-1))),pixel=(py*elevation.width+px)*4,waterPixel=(Math.min(lake.height-1,Math.round((1-w)*(lake.height-1)))*lake.width+Math.min(lake.width-1,Math.round(u*(lake.width-1))))*4;let metres=dem?dem[pixel]*256+dem[pixel+1]+dem[pixel+2]/256-32768:0;if(water&&water[waterPixel]>32)metres=0;heights[y*(cols+1)+x]=Math.max(0,Math.min(3600,metres))*.000094;}
  for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){const i=y*(cols+1)+x,left=heights[y*(cols+1)+Math.max(0,x-1)],right=heights[y*(cols+1)+Math.min(cols,x+1)],north=heights[Math.max(0,y-1)*(cols+1)+x],south=heights[Math.min(rows,y+1)*(cols+1)+x],slopeX=(right-left)*8,slopeY=(south-north)*8,light=Math.max(.48,Math.min(1.12,.84-slopeX*.32+slopeY*.24)),offset=i*6;vertices[offset+4]=heights[i];vertices[offset+5]=light;}
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);
 };
 return{gl,program,count:indices.length,upload,u:{time:gl.getUniformLocation(program,'uTime'),focus:gl.getUniformLocation(program,'uFocus'),zoom:gl.getUniformLocation(program,'uZoom'),pitch:gl.getUniformLocation(program,'uPitch'),yaw:gl.getUniformLocation(program,'uYaw'),palette:gl.getUniformLocation(program,'uPalette')}};
}
export default function MalawiScrollExperience({destinations,onRegionChange,onDestinationSelect,category,onCategoryChange,query,onQueryChange,loading,apiError}:Props){
 const canvasRef=useRef<HTMLCanvasElement|null>(null),activeRef=useRef(0),categoryRef=useRef(category),markerLayerRef=useRef<HTMLDivElement|null>(null),lakeLabelRef=useRef<HTMLDivElement|null>(null),elevationCanvasRef=useRef<HTMLCanvasElement|null>(null),markerHeightsRef=useRef<Map<string,number>>(new Map());
 const[active,setActive]=useState(0),[webgl,setWebgl]=useState(true),[geoReady,setGeoReady]=useState(false),[terrainReady,setTerrainReady]=useState(false),[geoError,setGeoError]=useState(false),[terrainError,setTerrainError]=useState(false);
 activeRef.current=active;categoryRef.current=category;
 const verified=useMemo(()=>getVerifiedDestinations(destinations),[destinations]);
 const pins=useMemo(()=>getStageDestinations(verified,active),[active,verified]);
 const markerHeights=useMemo(()=>{const canvas=elevationCanvasRef.current,context=canvas?.getContext('2d');if(!canvas||!context||!terrainReady)return new Map<string,number>();const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;return new Map(verified.map(destination=>{const u=(Number(destination.longitude)-B.west)/(B.east-B.west),w=(tileY(Number(destination.latitude),1)-tileY(B.north,1))/(tileY(B.south,1)-tileY(B.north,1)),x=Math.min(canvas.width-1,Math.max(0,Math.round(u*(canvas.width-1)))),y=Math.min(canvas.height-1,Math.max(0,Math.round(w*(canvas.height-1)))),index=(y*canvas.width+x)*4,metres=pixels[index]*256+pixels[index+1]+pixels[index+2]/256-32768;return[String(destination.id),Math.max(0,Math.min(3600,metres))*.000094] as const;}));},[verified,terrainReady]);
 markerHeightsRef.current=markerHeights;
 useEffect(()=>{onRegionChange(active===0?'':STAGES[active].region);},[active,onRegionChange]);
 useEffect(()=>{const cards=Array.from(document.querySelectorAll<HTMLElement>('.terrain-story'));if(!cards.length||typeof IntersectionObserver==='undefined')return;const io=new IntersectionObserver(entries=>{const hit=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];const n=Number((hit?.target as HTMLElement|undefined)?.dataset.stage);if(Number.isInteger(n)&&n>=0&&n<4)setActive(n);},{rootMargin:'-34% 0px -38% 0px',threshold:[.15,.35,.6]});cards.forEach(card=>io.observe(card));return()=>io.disconnect();},[]);
 useEffect(()=>{const canvas=canvasRef.current;if(!canvas)return;let scene:ReturnType<typeof init>|null=null,raf=0,stopped=false,start=performance.now();try{scene=init(canvas);if(!scene){setWebgl(false);return;}}catch{setWebgl(false);return;}const focus=[0,.9345,-.0053,-.8962],reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false,abort=new AbortController();let cameraFocus=0,cameraZoom=1.28,cameraYaw=-.12;
  const draw=(now:number)=>{if(stopped||!scene)return;const gl=scene.gl,w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),ratio=Math.min(devicePixelRatio||1,1.5),cw=Math.round(w*ratio),ch=Math.round(h*ratio);if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;gl.viewport(0,0,cw,ch);}const t=(now-start)/1000,i=activeRef.current;gl.useProgram(scene.program);gl.uniform1f(scene.u.time,t);cameraFocus+=(focus[i]-cameraFocus)*.035;cameraZoom+=((i===0?1.28:1.68)-cameraZoom)*.035;cameraYaw+=((-.12+i*.07)-cameraYaw)*.035;const pitch=reduced?.82:.82+Math.sin(t*.22)*.018,yaw=reduced?cameraYaw:cameraYaw+Math.sin(t*.17)*.025;gl.uniform1f(scene.u.focus,cameraFocus);gl.uniform1f(scene.u.zoom,cameraZoom);gl.uniform1f(scene.u.pitch,pitch);gl.uniform1f(scene.u.yaw,yaw);gl.uniform1f(scene.u.palette,Math.max(0,CATEGORIES.indexOf(categoryRef.current)));markerLayerRef.current?.querySelectorAll<HTMLButtonElement>('.terrain-marker').forEach(marker=>{const point=projectTerrainPoint(Number(marker.dataset.longitude),Number(marker.dataset.latitude),markerHeightsRef.current.get(marker.dataset.destinationId||'')||0,{focus:cameraFocus,zoom:cameraZoom,pitch,yaw});marker.style.left=point.left+'%';marker.style.top=point.top+'%';marker.style.opacity=point.left<0||point.left>100||point.top<0||point.top>100?'0':'1';});if(lakeLabelRef.current){const lakePoint=projectTerrainPoint(34.6,-13.1,0,{focus:cameraFocus,zoom:cameraZoom,pitch,yaw});lakeLabelRef.current.style.left=lakePoint.left+'%';lakeLabelRef.current.style.top=lakePoint.top+'%';}gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,scene.count,gl.UNSIGNED_SHORT,0);raf=requestAnimationFrame(draw);};raf=requestAnimationFrame(draw);
  Promise.allSettled([fetch(DISTRICTS_URL,{signal:abort.signal}).then(response=>{if(!response.ok)throw Error('District geography unavailable');return response.json();}),fetch(LAKE_URL,{signal:abort.signal}).then(response=>{if(!response.ok)throw Error('Lake geography unavailable');return response.json();}),loadTerrainCanvas(abort.signal)]).then(results=>{if(stopped||!scene)return;const landData=results[0].status==='fulfilled'?results[0].value:null,lakeData=results[1].status==='fulfilled'?results[1].value:null,elevation=results[2].status==='fulfilled'?results[2].value:blankCanvas();scene.upload(landData?textureCanvas(landData):blankCanvas(),lakeData?textureCanvas(lakeData):blankCanvas(),landData?textureCanvas(landData,true):blankCanvas(),elevation);setGeoReady(Boolean(landData));setGeoError(results[0].status==='rejected');if(results[2].status==='fulfilled')elevationCanvasRef.current=elevation;setTerrainReady(results[2].status==='fulfilled');setTerrainError(results[2].status==='rejected');});
  return()=>{stopped=true;abort.abort();cancelAnimationFrame(raf);};
 },[]);
 return <section className="terrain-experience" id="map" aria-label="Explore Malawi through real elevation terrain">
  <div className="terrain-intro"><span className="terrain-kicker">A LANDSCAPE THAT UNFOLDS</span><h2>Get to know<br/><em>the shape of Malawi.</em></h2><p>Scroll through the country. The camera follows the real elevation model, from high northern plateaus to the southern highlands. Only destinations with verified coordinates appear as map pins.</p><div className="terrain-controls"><div className="terrain-filters" role="group" aria-label="Filter destinations by category">{CATEGORIES.map(item=><button type="button" key={item} className={category===item?'active':''} onClick={()=>onCategoryChange(item)}>{item}</button>)}</div><label className="terrain-search"><Search size={15}/><input aria-label="Search destinations on the map" placeholder="Find a place or district…" value={query} onChange={event=>onQueryChange(event.target.value)}/></label></div>{(loading||apiError)&&<p className="terrain-data-status" role="status">{loading?'Loading published destinations…':'Destination data is temporarily unavailable.'}</p>}<span className="terrain-scroll-cue"><ArrowDown size={14}/> SCROLL TO FLY OVER MALAWI</span></div>
  <div className="terrain-layout">
<div className="terrain-visual"><div className="terrain-visual-head"><span><Compass size={13}/> REAL MALAWI ELEVATION</span><span>{String(active+1).padStart(2,'0')} / 04</span></div><div className="terrain-scene"><div className="terrain-atmosphere"/><canvas ref={canvasRef} className="terrain-canvas" aria-label="Three-dimensional terrain mesh derived from elevation data"/>{!webgl&&<div className="terrain-fallback">Your browser cannot render the 3D terrain. The regional story and destination list remain available.</div>}<div className={'terrain-marker-layer'+(active===0?' is-country-overview':'')} ref={markerLayerRef}>{pins.map(destination=><button key={destination.id} className="terrain-marker" data-destination-id={destination.id} data-longitude={destination.longitude} data-latitude={destination.latitude} type="button" title={destination.name} aria-label={'Open '+destination.name} onClick={()=>onDestinationSelect(destination)}><MapPin size={14}/><span>{destination.name}</span></button>)}</div><div className="terrain-map-label" ref={lakeLabelRef}>LAKE MALAWI</div><div className="terrain-coordinates">9°–17° S&nbsp;&nbsp; / &nbsp;&nbsp;32°–36° E</div><div className="terrain-data-note">{geoError?'GEOGRAPHY DATA UNAVAILABLE':terrainError?'ELEVATION DATA UNAVAILABLE · FLAT MAP':terrainReady&&geoReady?'ELEVATION · TILEZEN / AWS OPEN DATA':'LOADING GEOGRAPHY & ELEVATION'} · SRTM/GMTED2010 © USGS · ETOPO1 © NOAA · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noreferrer">terrain credits</a> · <a href="https://www.geoboundaries.org/" target="_blank" rel="noreferrer">geoBoundaries CC BY 3.0 IGO</a></div></div><div className="terrain-visual-foot"><span>{pins.length} VERIFIED PLACES</span><span>SCROLL TO MOVE THE CAMERA <ArrowDown size={12}/></span></div></div>
<div className="terrain-stories">{STAGES.map((stage,index)=><article key={stage.region} className={'terrain-story'+(active===index?' is-active':'')} data-stage={index} data-region={stage.region} aria-current={active===index?'step':undefined}><button className="terrain-story-button" type="button" onClick={()=>setActive(index)}><span className="terrain-story-eyebrow">{stage.eyebrow}</span><strong>{stage.title.map(line=><span key={line}>{line}</span>)}</strong><span className="terrain-story-body">{stage.body}</span><span className="terrain-story-place">{stage.place}</span><span className="terrain-story-action">{index===0?'BEGIN THE JOURNEY':'EXPLORE THIS REGION'} <ArrowUpRight size={14}/></span></button></article>)}</div>
  </div>
 </section>;
}
