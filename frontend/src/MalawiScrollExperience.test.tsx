import {afterEach,describe,expect,it,vi} from 'vitest';
import {fireEvent,render,screen} from '@testing-library/react';
import MalawiScrollExperience,{getTerrainTileRange,getStageDestinations,getVerifiedDestinations,projectTerrainPoint} from './MalawiScrollExperience';
import type {Destination} from './data';
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();});
describe('MalawiScrollExperience',()=>{it('shows the country story and allows visitors to select a region',()=>{vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);const onRegionChange=vi.fn();render(<MalawiScrollExperience destinations={[]} onRegionChange={onRegionChange} onDestinationSelect={vi.fn()} category="All places" onCategoryChange={vi.fn()} query="" onQueryChange={vi.fn()} loading={false} apiError=""/>);expect(screen.getByRole('region',{name:'Explore Malawi through real elevation terrain'})).toBeInTheDocument();expect(screen.getByText('Where the land')).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:/01 \/ THE NORTH/}));expect(onRegionChange).toHaveBeenLastCalledWith('Northern Region');});});

it('requests the complete terrain tile rectangle for Malawi at the selected zoom',()=>{expect(getTerrainTileRange()).toEqual({xStart:75,xEnd:77,yStart:67,yEnd:70});});
it('projects the centre of Malawi to the centre of the terrain viewport',()=>{const point=projectTerrainPoint(34.5,-13.236189540186242,0,{focus:0,zoom:1,pitch:0,yaw:0});expect(point.left).toBeCloseTo(50,5);expect(point.top).toBeCloseTo(50,5);});

it('keeps the terrain visual before the regional story panels in one shared layout',()=>{vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);const {container}=render(<MalawiScrollExperience destinations={[]} onRegionChange={vi.fn()} onDestinationSelect={vi.fn()} category="All places" onCategoryChange={vi.fn()} query="" onQueryChange={vi.fn()} loading={false} apiError=""/>);expect(container.querySelector('.terrain-layout')?.firstElementChild).toHaveClass('terrain-visual');expect(container.querySelector('.terrain-layout')?.lastElementChild).toHaveClass('terrain-stories');});

const pin=(id:string,region:string,latitude:string|null,longitude:string|null,coordinates_verified=true)=>({id,name:id,region:{name:region,slug:region.toLowerCase().replace(/ /g,'-')},latitude,longitude,coordinates_verified} as Destination);
describe('destination map pins',()=>{
 it('only accepts sourced coordinates inside the Malawi terrain bounds',()=>{
  const results=getVerifiedDestinations([
   pin('Cape Maclear','Southern Region','-14.016670','34.850000'),
   pin('Unverified','Northern Region','-10.5','33.5',false),
   pin('Outside map','Central Region','-13.2','37.2'),
   pin('Missing','Northern Region',null,null)
  ]);
  expect(results.map(place=>place.id)).toEqual(['Cape Maclear']);
 });
 it('keeps verified destination pins aligned to the selected regional stage',()=>{
  const results=getVerifiedDestinations([
   pin('Nyika','Northern Region','-10.8','33.58'),
   pin('Dedza','Central Region','-14.3','34.3'),
   pin('Mulanje','Southern Region','-15.95','35.59')
  ]);
  expect(getStageDestinations(results,1).map(place=>place.id)).toEqual(['Nyika']);
  expect(getStageDestinations(results,2).map(place=>place.id)).toEqual(['Dedza']);
  expect(getStageDestinations(results,3).map(place=>place.id)).toEqual(['Mulanje']);
  expect(getStageDestinations(results,0).map(place=>place.id)).toEqual(['Nyika','Dedza','Mulanje']);
 });
});

it('opens a catalogue destination when its verified map pin is selected',()=>{
 vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);
 const destination=pin('Cape Maclear','Southern Region','-14.016670','34.850000');
 const onDestinationSelect=vi.fn();
 render(<MalawiScrollExperience destinations={[destination,pin('No coordinates','Northern Region',null,null,false)]} onRegionChange={vi.fn()} onDestinationSelect={onDestinationSelect} category="All places" onCategoryChange={vi.fn()} query="" onQueryChange={vi.fn()} loading={false} apiError=""/>);
 const marker=screen.getByRole('button',{name:'Open Cape Maclear'});
 expect(screen.queryByRole('button',{name:'Open No coordinates'})).not.toBeInTheDocument();
 fireEvent.click(marker);
 expect(onDestinationSelect).toHaveBeenCalledWith(destination);
});
