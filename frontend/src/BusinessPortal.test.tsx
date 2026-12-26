import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
afterEach(cleanup);
const mocks=vi.hoisted(()=>({api:vi.fn()}));
vi.mock('./api',()=>({api:mocks.api}));
import BusinessPortal from './BusinessPortal';
describe('business workspace',()=>{it('shows a business and loads its enquiries',async()=>{mocks.api.mockImplementation(async(path:string)=>path==='/businesses/me/'?[{id:'biz-1',name:'Lake Lodge',slug:'lake-lodge',category:'accommodation',description:'Lakefront stay',status:'submitted',is_verified:false,is_premium:false,branches:[{id:'branch-1',name:'Main',address:'',locality:'Mangochi',phone:'',email:'',booking_url:''}]}]:[{id:'enquiry-1',name:'Amina',email:'amina@example.com',phone:'',message:'Availability?',status:'received',created_at:'2026-01-01',branch:'branch-1'}]);render(<BusinessPortal enabled/>);expect(await screen.findByText('Lake Lodge')).toBeInTheDocument();fireEvent.click(screen.getByRole('button',{name:/View enquiries/i}));expect(await screen.findByText('Availability?')).toBeInTheDocument();});});