import {afterEach,describe,expect,it,vi} from 'vitest';
import {fireEvent,render,screen} from '@testing-library/react';
import MalawiScrollExperience from './MalawiScrollExperience';
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();});
describe('MalawiScrollExperience',()=>{it('shows the country story and allows visitors to select a region',()=>{vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);const onRegionChange=vi.fn();render(<MalawiScrollExperience destinations={[]} onRegionChange={onRegionChange} onDestinationSelect={vi.fn()}/>);expect(screen.getByRole('region',{name:'Explore Malawi through a 3D animated terrain map'})).toBeInTheDocument();expect(screen.getByText('Where the land')).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:/01 \/ THE NORTH/}));expect(onRegionChange).toHaveBeenLastCalledWith('Northern Region');});});
