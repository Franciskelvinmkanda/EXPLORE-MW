import {afterEach,describe,expect,it,vi} from 'vitest';
import {fireEvent,render,screen} from '@testing-library/react';
import MalawiScrollExperience,{getTerrainTileRange} from './MalawiScrollExperience';
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();});
describe('MalawiScrollExperience',()=>{it('shows the country story and allows visitors to select a region',()=>{vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);const onRegionChange=vi.fn();render(<MalawiScrollExperience destinations={[]} onRegionChange={onRegionChange} onDestinationSelect={vi.fn()} category="All places" onCategoryChange={vi.fn()} query="" onQueryChange={vi.fn()} loading={false} apiError=""/>);expect(screen.getByRole('region',{name:'Explore Malawi through real elevation terrain'})).toBeInTheDocument();expect(screen.getByText('Where the land')).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:/01 \/ THE NORTH/}));expect(onRegionChange).toHaveBeenLastCalledWith('Northern Region');});});

it('requests the complete terrain tile rectangle for Malawi at the selected zoom',()=>{expect(getTerrainTileRange()).toEqual({xStart:75,xEnd:77,yStart:67,yEnd:70});});
