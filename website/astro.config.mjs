import { defineConfig } from 'astro/config';

// The public address, used only for canonical links and the social image. Vercel and Netlify provide it.
const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL: vercel, NETLIFY, URL: netlify } = process.env;
const site = SITE_URL || (vercel && `https://${vercel}`) || (NETLIFY && netlify) || undefined;

export default defineConfig({ site, trailingSlash: 'always' });
