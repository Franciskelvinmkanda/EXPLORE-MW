import {afterEach,describe,expect,it,vi} from 'vitest';
import {MemoryRouter} from 'react-router-dom';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';

afterEach(cleanup);
vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);
vi.mock('./api',()=>({api:vi.fn(async(path:string)=>{if(path==='/auth/me/')throw new Error('Not signed in');return []}),apiAll:vi.fn(async()=>[])}));

import App from './App';

describe('EXPLORE MW map-led homepage',()=>{
 it('starts with the full-country map story',()=>{
  render(<MemoryRouter><App/></MemoryRouter>);
  expect(screen.getByRole('heading',{name:/Discover the shape/i})).toBeInTheDocument();
  expect(screen.getByRole('region',{name:'Explore Malawi on an interactive geographic map'})).toBeInTheDocument();
 });
 it('filters the map by category',()=>{
  render(<MemoryRouter><App/></MemoryRouter>);
  const culture=screen.getByRole('button',{name:'Culture'});
  fireEvent.click(culture);
  expect(culture).toHaveClass('active');
 });
 it('searches places from the map interface',()=>{
  render(<MemoryRouter><App/></MemoryRouter>);
  const search=screen.getByRole('textbox',{name:'Search destinations on the map'});
  fireEvent.change(search,{target:{value:'Cape Maclear'}});
  expect(search).toHaveValue('Cape Maclear');
 });
});
