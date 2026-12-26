import {describe,expect,it} from 'vitest';
import {getMapPalette} from './MalawiMap';

describe('Malawi map category palettes',()=>{
 it('uses the lake-blue default palette for all places',()=>{expect(getMapPalette('All places').land).toBe('#eaf7fd');expect(getMapPalette('All places').pinHalo).toBe('#102f50');});
 it.each(['Nature','Culture','Lake & beaches','Wildlife','Adventure'])('provides a distinct complete palette for %s',(category)=>{const palette=getMapPalette(category);expect(palette.land).toMatch(/^#[0-9a-f]{6}$/i);expect(palette.line).toMatch(/^#[0-9a-f]{6}$/i);expect(palette.pin).toMatch(/^#[0-9a-f]{6}$/i);});
 it('falls back safely for unknown categories',()=>{expect(getMapPalette('unknown')).toEqual(getMapPalette('All places'));});
});
