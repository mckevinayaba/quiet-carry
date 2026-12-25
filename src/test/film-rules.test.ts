import {test,expect} from 'bun:test';
import {featureActive,validDuration,isPublished} from '../lib/films/types';
import {inspectStoredMp4,parseMovie} from '../lib/films/mp4';
test('90-second film boundary is inclusive',()=>{expect(validDuration(90)).toBe(true);expect(validDuration(90.001)).toBe(false);expect(validDuration(0)).toBe(false);expect(validDuration(NaN)).toBe(false);});
test('Christmas feature ends at start of 1 January in South Africa',()=>{const end='2026-12-31T22:00:00Z';expect(featureActive(null,end,Date.parse('2026-12-31T21:59:59Z'))).toBe(true);expect(featureActive(null,end,Date.parse(end))).toBe(false);});
test('future and draft films are not public',()=>{const now=Date.parse('2026-12-25T00:00:00Z');expect(isPublished({status:'published',publish_at:'2026-12-24T22:00:00Z'},now)).toBe(true);expect(isPublished({status:'published',publish_at:'2027-01-01T00:00:00Z'},now)).toBe(false);expect(isPublished({status:'draft',publish_at:'2026-12-24T00:00:00Z'},now)).toBe(false);});
test('malformed MP4 metadata is rejected',()=>{expect(()=>parseMovie(new Uint8Array([1,2,3]))).toThrow();});
test('unverifiable oversized media is rejected',async()=>{await expect(inspectStoredMp4(async()=>new Uint8Array(),151*1024*1024)).rejects.toThrow();});
