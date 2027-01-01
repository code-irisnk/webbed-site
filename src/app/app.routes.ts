import { Routes } from '@angular/router';
import { BLOG_POSTS } from './pages/blog/blog-registry';
import { ogResolver } from './services/og.resolver';
import { BLOG_INDEX_JSON_LD, HOME_JSON_LD, blogPostingJsonLd } from './services/structured-data';

export const routes: Routes = [
  {
    path: '',
    title: 'Iris Nkrichronos',
    data: { jsonLd: HOME_JSON_LD },
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'git',
    title: 'Git',
    data: {
      description: 'Git forges and repositories.',
    },
    loadComponent: () => import('./pages/git/git.component').then((m) => m.GitComponent),
  },
  {
    path: 'contact',
    title: 'Contact',
    data: {
      description: 'How to contact me.',
    },
    loadComponent: () => import('./pages/contact/contact.component').then((m) => m.ContactComponent),
  },
  {
    path: 'keys',
    title: 'Keys',
    data: {
      description: 'PGP, SSH, age and minisign public keys.',
    },
    loadComponent: () => import('./pages/keys/keys.component').then((m) => m.KeysComponent),
  },
  {
    path: 'support',
    title: 'Support',
    data: {
      description: 'Buy me a coffee or something.',
    },
    loadComponent: () => import('./pages/support/support.component').then((m) => m.SupportComponent),
  },
  {
    path: 'music',
    title: 'Music',
    data: {
      description: 'I make music and you could listen to it, I guess.',
    },
    loadComponent: () => import('./pages/music/music.component').then((m) => m.MusicComponent),
  },
  {
    path: 'blog',
    title: 'Blog',
    data: {
      description: 'Music reviews and random musings.',
      jsonLd: BLOG_INDEX_JSON_LD,
    },
    loadComponent: () => import('./pages/blog/blog.component').then((m) => m.BlogComponent),
  },
  ...BLOG_POSTS.map((post) => ({
    path: `blog/${post.slug}`,
    title: `${post.title} - a post by Iris`,
    loadComponent: post.loadComponent,
    data: { jsonLd: blogPostingJsonLd(post) },
    resolve: { og: ogResolver(post) },
  })),

  {
    path: 'privacy',
    title: 'Privacy',
    data: { noindex: true, unlisted: true },
    loadComponent: () => import('./pages/privacy/privacy.component').then((m) => m.PrivacyComponent),
  },
  {
    path: 'about',
    title: 'About',
    data: { noindex: true, unlisted: true },
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  },

  {
    path: '404',
    title: 'Page not found',
    data: { noindex: true, unlisted: true },
    loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },

  {
    path: '**',
    title: 'Page not found',
    data: { noindex: true },
    loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
