import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import MalawiScrollExperience,{geometryPath,getStageDestinations,getVerifiedDestinations,normalizeGeoFeatures,projectMalawiPoint} from './MalawiScrollExperience';
import type {Destination} from './data';
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
const feature={type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[33,-10],[34,-10],[34,-11],[33,-11],[33,-10]]]}};
function mockGeography(){vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({type:'FeatureCollection',features:[feature]})}));}
const pin=(id:string,region:string,latitude:string|null,longitude:string|null,coordinates_verified=true)=>({id,name:id,region:{name:region,slug:region.toLowerCase().replace(/ /g,'-')},latitude,longitude,coordinates_verified} as Destination);
const renderMap=(destinations:Destination[]=[],onDestinationSelect=vi.fn())=>render(<MalawiScrollExperience destinations={destinations} onRegionChange={vi.fn()} onDestinationSelect={onDestinationSelect} category="All places" onCategoryChange={vi.fn()} query="" onQueryChange={vi.fn()} loading={false} apiError=""/>);

describe('Malawi geographic atlas',()=>{
 it('renders the full-country atlas and the north-to-south story stages',async()=>{
  mockGeography();renderMap();
  expect(screen.getByRole('region',{name:'Explore Malawi on an interactive geographic map'})).toBeInTheDocument();
  expect(screen.getByText('Discover the shape')).toBeInTheDocument();
  expect(screen.getByText('Where the land')).toBeInTheDocument();
  expect(screen.getByText('A meeting place')).toBeInTheDocument();
  expect(screen.getByText('Big landscapes.')).toBeInTheDocument();
  await waitFor(()=>expect(screen.getByRole('img',{name:/Map of Malawi showing official district and regional boundaries/})).toBeInTheDocument());
 });

 it('uses a real SVG map rather than the previous WebGL terrain canvas',async()=>{
  mockGeography();const {container}=renderMap();
  expect(container.querySelector('svg.malawi-atlas')).toBeInTheDocument();
  expect(container.querySelector('canvas.terrain-canvas')).not.toBeInTheDocument();
  await waitFor(()=>expect(container.querySelectorAll('.malawi-districts path')).toHaveLength(1));
 });
 it('updates the active region when a regional story is selected',async()=>{
  mockGeography();const onRegionChange=vi.fn();render(<MalawiScrollExperience destinations={[]} onRegionChange={onRegionChange} onDestinationSelect={vi.fn()} category="All places" onCategoryChange={vi.fn()} query="" onQueryChange={vi.fn()} loading={false} apiError=""/>);
  fireEvent.click(screen.getByRole('button',{name:/01 \/ THE NORTH/}));
  await waitFor(()=>expect(onRegionChange).toHaveBeenLastCalledWith('Northern Region'));
 });
 it('builds actual SVG polygon paths from geographic boundary coordinates',()=>{
  expect(geometryPath(feature.geometry)).toContain('M57.14,119.05');
  expect(geometryPath(feature.geometry)).toContain('Z');
 });

 it('normalizes the Malawi NSO/OCHA feature-array format as well as GeoJSON FeatureCollections',()=>{
  const actualDataset=[{ADM2_EN:'Chitipa',geometry:{type:'MultiPolygon',coordinates:[[[[33,-10],[34,-10],[34,-11],[33,-10]]]]}}];
  const normalized=normalizeGeoFeatures(actualDataset);
  expect(normalized).toHaveLength(1);
  expect(normalized[0].properties?.ADM2_EN).toBe('Chitipa');
  expect(normalized[0].geometry.type).toBe('MultiPolygon');
 });
 it('projects known geographic coordinates within the Malawi atlas viewBox',()=>{
  expect(projectMalawiPoint(32.4,-9)).toEqual({x:0,y:0});
  expect(projectMalawiPoint(36.6,-17.4)).toEqual({x:400,y:1000});
 });
 it('only accepts sourced coordinates inside Malawi bounds',()=>{
  const results=getVerifiedDestinations([pin('Cape Maclear','Southern Region','-14.016670','34.850000'),pin('Unverified','Northern Region','-10.5','33.5',false),pin('Outside map','Central Region','-13.2','37.2'),pin('Missing','Northern Region',null,null)]);
  expect(results.map(place=>place.id)).toEqual(['Cape Maclear']);
 });
 it('filters verified destination pins by the active region while keeping all pins in country view',()=>{
  const results=getVerifiedDestinations([pin('Nyika','Northern Region','-10.8','33.58'),pin('Dedza','Central Region','-14.3','34.3'),pin('Mulanje','Southern Region','-15.95','35.59')]);
  expect(getStageDestinations(results,1).map(place=>place.id)).toEqual(['Nyika']);
  expect(getStageDestinations(results,2).map(place=>place.id)).toEqual(['Dedza']);
  expect(getStageDestinations(results,3).map(place=>place.id)).toEqual(['Mulanje']);
  expect(getStageDestinations(results,0).map(place=>place.id)).toEqual(['Nyika','Dedza','Mulanje']);
 });
 it('opens a real catalogue destination when its verified map pin is activated',async()=>{
  mockGeography();const destination=pin('Cape Maclear','Southern Region','-14.016670','34.850000');const onSelect=vi.fn();renderMap([destination,pin('No coordinates','Northern Region',null,null,false)],onSelect);
  const marker=await screen.findByRole('button',{name:'Explore Cape Maclear'});
  expect(screen.queryByRole('button',{name:'Explore No coordinates'})).not.toBeInTheDocument();
  fireEvent.click(marker);expect(onSelect).toHaveBeenCalledWith(destination);
 });
 it('allows keyboard activation of a map destination pin',async()=>{
  mockGeography();const destination=pin('Cape Maclear','Southern Region','-14.016670','34.850000');const onSelect=vi.fn();renderMap([destination],onSelect);
  const marker=await screen.findByRole('button',{name:'Explore Cape Maclear'});fireEvent.keyDown(marker,{key:'Enter'});expect(onSelect).toHaveBeenCalledWith(destination);
 });
});
