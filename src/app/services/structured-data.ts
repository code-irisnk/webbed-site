import { BLOG_POSTS, BlogPostMeta } from '../pages/blog/blog-registry';
import { ALBUMS, BANDCAMP_URL, TRACKS } from './discography';

const SITE_URL = 'https://irisnk.me';
const DEFAULT_IMAGE = `${SITE_URL}/index/pfp.png`;

export const PERSON_ID = `${SITE_URL}/#iris`;
const MUSIC_ID = `${SITE_URL}/#music`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const BLOG_ID = `${SITE_URL}/blog/#blog`;
const DORM_ID = 'https://friends.dorm.social/#dorm';

export type JsonLd = Record<string, unknown>;

const personNode: JsonLd = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Iris Nkrichronos',
  alternateName: ['irisnk'],
  email: 'self@irisnk.me',
  url: SITE_URL,
  image: {
    '@type': 'ImageObject',
    url: DEFAULT_IMAGE,
    width: 2048,
    height: 2048,
  },
  description:
    'Sysadmin and backend developer who runs the Dorm collective, and an independent musician who releases experimental and hyperpop music as Iris Nkrichronos.',
  jobTitle: 'Software Developer',
  hasOccupation: [
    { '@type': 'Occupation', name: 'Software developer' },
    { '@type': 'Occupation', name: 'Musician' },
  ],
  knowsAbout: [
    'Linux',
    'Java',
    'System administration',
    'Privacy',
    'Free and open source software',
    'Music production',
    'Ableton Live',
  ],
  sameAs: [
    'https://github.com/code-irisnk',
    'https://git.elrant.team/irisnk',
    'https://gitlab.com/irisnk/',
    'https://keyoxide.org/29AAE731164AFE97A2E8ECA83FB89E8ADB3D4BFC',
  ],
};

const musicNode: JsonLd = {
  '@type': 'MusicGroup',
  '@id': MUSIC_ID,
  name: 'Iris Nkrichronos',
  alternateName: ['NKRICHRONOS', 'nkrichronos', 'nyaambxr'],
  url: SITE_URL,
  image: 'https://f4.bcbits.com/img/0040832330_23.jpg',
  description: 'Independent artist making experimental, hyperpop and ambient music in Ableton Live.',
  genre: ['Experimental', 'Hyperpop', 'Ambient', 'Electronic'],
  founder: { '@id': PERSON_ID },
  member: { '@id': PERSON_ID },
  sameAs: [
    BANDCAMP_URL,
    'https://open.spotify.com/artist/3w0jrGnJZGGscmcu0DoLR5',
    'https://music.apple.com/us/artist/iris-nkrichronos/1596931514',
    'https://www.deezer.com/artist/152243372',
    'https://soundcloud.com/irisnk',
    'https://audiomack.com/irisnk',
    'https://www.youtube.com/@irisnkr',
    'https://music.youtube.com/channel/UCfk1477EBdhnhxCLqMIcplA',
    'https://tidal.com/artist/29415162',
    'https://genius.com/artists/Iris-nkrichronos',
  ],
  album: ALBUMS.map((release) => ({
    '@type': 'MusicAlbum',
    '@id': `${BANDCAMP_URL}/album/${release.slug}`,
    name: release.title,
    url: `${BANDCAMP_URL}/album/${release.slug}`,
    datePublished: release.date,
    ...(release.tracks ? { numTracks: release.tracks } : {}),
    byArtist: { '@id': MUSIC_ID },
  })),
  track: TRACKS.map((release) => ({
    '@type': 'MusicRecording',
    '@id': `${BANDCAMP_URL}/track/${release.slug}`,
    name: release.title,
    url: `${BANDCAMP_URL}/track/${release.slug}`,
    datePublished: release.date,
    byArtist: { '@id': MUSIC_ID },
  })),
};

const websiteNode: JsonLd = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: SITE_URL,
  name: 'Iris Nkrichronos',
  inLanguage: 'en',
  author: { '@id': PERSON_ID },
  publisher: { '@id': PERSON_ID },
};

const dormNode: JsonLd = {
  '@type': 'Organization',
  '@id': DORM_ID,
  name: 'Dorm',
  url: 'https://friends.dorm.social/',
  founder: { '@id': PERSON_ID },
  contactPoint: {
    '@type': 'ContactPoint',
    email: 'irisnk@dorm.social',
    contactType: 'systems administrator',
    availableLanguage: 'en',
    url: `${SITE_URL}/contact/`,
  },
};

export const HOME_JSON_LD: JsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfilePage',
      '@id': `${SITE_URL}/#profile`,
      url: `${SITE_URL}/`,
      name: 'Iris Nkrichronos',
      inLanguage: 'en',
      isPartOf: { '@id': WEBSITE_ID },
      mainEntity: { '@id': PERSON_ID },
    },
    personNode,
    musicNode,
    websiteNode,
    dormNode,
  ],
};

const postUrl = (post: BlogPostMeta): string => `${SITE_URL}/blog/${post.slug}/`;

export const BLOG_INDEX_JSON_LD: JsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Blog',
      '@id': BLOG_ID,
      url: `${SITE_URL}/blog/`,
      name: 'Iris Nkrichronos, blog',
      inLanguage: 'en',
      isPartOf: { '@id': WEBSITE_ID },
      author: { '@id': PERSON_ID },
      publisher: { '@id': PERSON_ID },
      blogPost: BLOG_POSTS.map((post) => ({
        '@type': 'BlogPosting',
        '@id': `${postUrl(post)}#post`,
        headline: post.title,
        url: postUrl(post),
        datePublished: post.date,
      })),
    },
    personNode,
    websiteNode,
  ],
};

export const blogPostingJsonLd = (post: BlogPostMeta): JsonLd => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BlogPosting',
      '@id': `${postUrl(post)}#post`,
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.date,
      inLanguage: 'en',
      isAccessibleForFree: true,
      image: post.ogImage ?? DEFAULT_IMAGE,
      url: postUrl(post),
      mainEntityOfPage: postUrl(post),
      isPartOf: { '@id': BLOG_ID },
      author: { '@id': PERSON_ID },
      publisher: { '@id': PERSON_ID },
      copyrightHolder: { '@id': PERSON_ID },
      copyrightYear: Number(post.date.slice(0, 4)),
    },
    personNode,
    {
      '@type': 'Blog',
      '@id': BLOG_ID,
      url: `${SITE_URL}/blog/`,
      name: 'Iris Nkrichronos, blog',
    },
  ],
});
