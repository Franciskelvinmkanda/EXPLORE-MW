import {afterEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
afterEach(cleanup);
const mocks=vi.hoisted(()=>({api:vi.fn()}));
vi.mock('./api',()=>({api:mocks.api}));
import ProviderCard from './ProviderCard';
describe('provider enquiries',()=>{it('submits an enquiry to the selected business branch',async()=>{mocks.api.mockResolvedValue({id:'enquiry-1'});render(<ProviderCard branchId="branch-1" title="Lake Lodge" kind="Lodge" locality="Mangochi" details="On the lakeshore" phone="" email="" bookingUrl=""/>);fireEvent.click(screen.getByRole('button',{name:/Send enquiry/i}));fireEvent.change(screen.getByLabelText('Your name'),{target:{value:'Amina'}});fireEvent.change(screen.getByLabelText('Email address'),{target:{value:'amina@example.com'}});fireEvent.change(screen.getByLabelText('Message'),{target:{value:'Do you have rooms available?'}});fireEvent.click(screen.getByRole('button',{name:/Send enquiry/i}));await waitFor(()=>expect(mocks.api).toHaveBeenCalledWith('/enquiries/',expect.objectContaining({method:'POST'})));expect(await screen.findByText(/Your enquiry has been sent/i)).toBeInTheDocument();});});