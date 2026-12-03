import { afterEach, expect, it, vi } from 'vitest';
import { executePipeline } from '@geonmoo/opencli/pipeline';
import { getRegistry } from '@geonmoo/opencli/registry';
import './search.js';

afterEach(() => vi.unstubAllGlobals());

it('requests and maps a Free Dictionary entry', async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json([{
    word: 'serendipity',
    phonetic: '/ˌsɛ.ɹən.ˈdɪ.pɪ.ti/',
    meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'A fortunate discovery.' }] }],
  }]));
  vi.stubGlobal('fetch', fetchMock);

  const { pipeline } = getRegistry().get('dictionary/search');
  const rows = await executePipeline(null, pipeline, { args: { word: 'serendipity' } });

  expect(fetchMock).toHaveBeenCalledWith(
    'https://api.dictionaryapi.dev/api/v2/entries/en/serendipity',
    expect.objectContaining({ method: 'GET' }),
  );
  expect(rows).toEqual([{
    word: 'serendipity',
    phonetic: '/ˌsɛ.ɹən.ˈdɪ.pɪ.ti/',
    type: 'noun',
    definition: 'A fortunate discovery.',
  }]);
});
