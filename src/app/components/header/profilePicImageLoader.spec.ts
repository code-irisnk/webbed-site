import { profileImageLoader } from './profilePicImageLoader';

describe('profileImageLoader', () => {
  it.each([
    [50, '/index/pfp-50.webp'],
    [100, '/index/pfp-100.webp'],
    [200, '/index/pfp-200.webp'],
    [2048, '/index/pfp.webp'],
  ])('maps width %d to %s', (width, expected) => {
    expect(profileImageLoader({ src: '/index/pfp.webp', width })).toBe(expected);
  });

  it('defaults to the 50px variant when width is omitted or 0', () => {
    expect(profileImageLoader({ src: '/index/pfp.webp' })).toBe('/index/pfp-50.webp');
    expect(profileImageLoader({ src: '/index/pfp.webp', width: 0 })).toBe('/index/pfp-50.webp');
  });

  it('falls back to converting .png src to .webp for unmapped widths', () => {
    expect(profileImageLoader({ src: '/index/custom.png', width: 512 })).toBe('/index/custom.webp');
  });

  it('returns non-.png src unchanged for unmapped widths', () => {
    expect(profileImageLoader({ src: '/index/pfp.webp', width: 512 })).toBe('/index/pfp.webp');
  });
});
