import { UI_TEXT } from '../../core/i18n/ui-text';
import { disclosureLines } from './disclosure-lines';
import { ETAG_CONTENT_EN } from './etag/etag.content.en';
import { ETAG_DEFINITION } from './etag/etag.definition';

const TEXT = UI_TEXT.en;

function linesFor(disclosure: {
  storesOnServer: boolean;
  leavesLabDomain: boolean;
}): readonly string[] {
  return disclosureLines(
    {
      ...ETAG_DEFINITION,
      disclosure: { storesInBrowser: false, ...disclosure },
    },
    ETAG_CONTENT_EN,
    TEXT,
  );
}

describe('disclosureLines', () => {
  it("starts with the technique's own lines", () => {
    const lines = linesFor({ storesOnServer: false, leavesLabDomain: true });
    expect(lines).toEqual(ETAG_CONTENT_EN.disclosure);
  });

  it('adds how long the server keeps a record', () => {
    const lines = linesFor({ storesOnServer: true, leavesLabDomain: true });
    expect(lines).toEqual([...ETAG_CONTENT_EN.disclosure, TEXT.serverKeeps]);
  });

  it('says that nothing leaves the site only when that is true', () => {
    expect(linesFor({ storesOnServer: false, leavesLabDomain: false })).toEqual(
      [...ETAG_CONTENT_EN.disclosure, TEXT.staysOnSite],
    );
  });

  it('puts the server line before the line about the site', () => {
    expect(
      linesFor({ storesOnServer: true, leavesLabDomain: false }).slice(-2),
    ).toEqual([TEXT.serverKeeps, TEXT.staysOnSite]);
  });
});
