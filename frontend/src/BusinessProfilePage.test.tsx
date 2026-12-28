import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,render,screen} from '@testing-library/react';
import {MemoryRouter,Route,Routes} from 'react-router-dom';

afterEach(cleanup);
const mocks=vi.hoisted(()=>({api:vi.fn()}));
vi.mock('./api',()=>({api:mocks.api}));

import BusinessProfilePage from './BusinessProfilePage';

describe('published business profile',()=>{
  it('shows the official website and verified branch contact details',async()=>{
    mocks.api.mockResolvedValue({
      id:'biz-1',
      name:'Blue Zebra Island Lodge',
      slug:'blue-zebra-island-lodge',
      category:'accommodation',
      description:'An island lodge on Nankoma Island.',
      website_url:'https://bluezebra.mw/',
      is_verified:false,
      is_premium:false,
      images:[{id:'image-1',url:'https://images.example.com/island.jpg',alt_text:'Aerial view of the island lodge',credit:'Photographer, CC BY-SA 4.0'}],
      branches:[{
        id:'branch-1',
        business_name:'Blue Zebra Island Lodge',
        business_slug:'blue-zebra-island-lodge',
        name:'Nankoma Island',
        address:'Nankoma Island, Lake Malawi National Park, Central Region, Malawi',
        locality:'Nankoma Island, Lake Malawi National Park',
        phone:'+265 992 244 244',
        email:'info@bluezebra.mw',
        booking_url:'',
        latitude:null,
        longitude:null
      }]
    });
    render(<MemoryRouter initialEntries={['/providers/blue-zebra-island-lodge']}><Routes><Route path="/providers/:slug" element={<BusinessProfilePage/>}/></Routes></MemoryRouter>);
    expect(await screen.findByRole('heading',{name:'Blue Zebra Island Lodge'})).toBeInTheDocument();
    expect(screen.getByRole('img',{name:'Aerial view of the island lodge'})).toHaveAttribute('src','https://images.example.com/island.jpg');
    expect(screen.getByText('Photographer, CC BY-SA 4.0')).toBeInTheDocument();
    expect(screen.getByRole('link',{name:/Official website/i})).toHaveAttribute('href','https://bluezebra.mw/');
    expect(screen.getByText(/Nankoma Island, Lake Malawi National Park/)).toBeInTheDocument();
    expect(screen.getByRole('link',{name:/Call/i})).toHaveAttribute('href','tel:+265 992 244 244');
  });
});
