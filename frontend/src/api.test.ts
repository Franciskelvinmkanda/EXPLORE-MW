import {afterEach,describe,expect,it,vi} from 'vitest';
import {apiAll} from './api';

afterEach(()=>vi.unstubAllGlobals());

describe('apiAll',()=>{
 it('follows every pagination link through the same-origin API proxy',async()=>{
  const fetchMock=vi.fn()
   .mockResolvedValueOnce({ok:true,json:async()=>({count:3,next:'https://explore-mw-api.onrender.com/api/v1/catalog/destinations/?page=2',results:[{id:'one'},{id:'two'}]})})
   .mockResolvedValueOnce({ok:true,json:async()=>({count:3,next:null,results:[{id:'three'}]})});
  vi.stubGlobal('fetch',fetchMock);
  const values=await apiAll<{id:string}>('/destinations/');
  expect(values.map(value=>value.id)).toEqual(['one','two','three']);
  expect(fetchMock.mock.calls.map(call=>call[0])).toEqual(['/api/v1/catalog/destinations/','/api/v1/catalog/destinations/?page=2']);
 });
 it('supports an unpaginated array response',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>[{id:'one'}]}));
  await expect(apiAll<{id:string}>('/destinations/')).resolves.toEqual([{id:'one'}]);
 });
 it('rejects repeated pagination links instead of looping forever',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({next:'https://explore-mw-api.onrender.com/api/v1/catalog/destinations/',results:[]})}));
  await expect(apiAll('/destinations/')).rejects.toThrow('repeated pagination link');
 });
});
