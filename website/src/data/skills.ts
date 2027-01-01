import samples from './samples.json';

export type Sample = { label: string; src: string };
export type Skill = { slug: string; title: string; line: string; lead: string; prompts: string[]; needs?: string; samples?: Sample[] };

const concept = (id: string, label: string) => ({ label, src: `/samples/concept-visualiser/${id}.html` });
const background = (id: string, label: string) => ({ label, src: `/samples/background-designer/${id}.html` });

/** Every skill on the site, in display order. `slug` is the skill's folder name in the repository. */
export const skills: Skill[] = [
  {
    slug: 'music-forge',
    title: 'Music Forge',
    line: 'Original instrumental tracks, from lo-fi loops to film scores.',
    lead: 'Describe a mood, a length and a use. Your agent composes the piece and renders it to a stereo WAV on your computer, with an editable score beside it.',
    prompts: [
      'Compose a 30-second waltz for a puzzle game. Use soft keys, a descending bass and a bell answer. Make it loop.',
      'Write a calm lo-fi track I can study to, about two minutes long.',
      'Make a five-second jingle for my podcast, bright and a little playful.',
    ],
  },
  {
    slug: 'art-forge',
    title: 'Art Forge',
    line: 'Posters, wallpapers and covers, drawn from a description.',
    lead: 'Your agent designs the picture as a scene of shapes, light and texture, then renders it to a PNG. The scene stays editable, so you can ask for a warmer sky and keep everything else.',
    prompts: [
      'Create a wide illustrated mountain lake with a coral sun, a tiny sailboat and misty teal pines.',
      'Design a Bauhaus-style poster in red, navy and mustard.',
      'Make a pixel art wallpaper of a rainy lake at night.',
    ],
  },
  {
    slug: 'teach-me',
    title: 'Teach Me',
    line: 'A lesson in plain English on any topic, ready to save as a PDF.',
    lead: 'Ask about anything and get one readable page, with diagrams where they help. Say how deep you want to go, or let your agent work it out from your question.',
    prompts: [
      'Teach me how binary search works.',
      'Explain inflation quickly, in simple words.',
      'I have an interview on Friday. Teach me database indexes in full detail.',
    ],
    needs: 'Your agent can also make the PDF for you if Chrome, Chromium or Edge is installed.',
    samples: [
      { label: 'Inflation', src: '/samples/teach-me/inflation.html' },
      { label: 'Server-sent events', src: '/samples/teach-me/server-sent-events.html' },
    ],
  },
  {
    slug: 'codebase-visualiser',
    title: 'Codebase Visualiser',
    line: 'An interactive map of a codebase, with the source line behind each link.',
    lead: 'Your agent reads the repository and builds one HTML file you can explore. Expand modules, search, and play a flow step by step. Links it could not confirm in the source are marked as inferred.',
    prompts: [
      'Map this repository and show me what happens when a user logs in.',
      'I am new to this project. Map it so I know where to start.',
      'Show me how data moves from the API to the database.',
    ],
    samples: [{ label: 'This skill, mapped', src: '/samples/codebase-visualiser/map.html' }],
  },
  {
    slug: 'concept-visualiser',
    title: 'Concept Visualiser',
    line: 'Diagrams and step-by-step pictures that explain how something works.',
    lead: 'For the things that are easier to see than to read. Your agent decides what the picture should say and draws it as an SVG, a PNG or a page you can pan, zoom and step through.',
    prompts: [
      'Show me the flow of CI/CD.',
      'Visualise the system design of a URL shortener.',
      'Draw what happens when a hash map resizes, step by step.',
    ],
    needs: 'PNG files need Chrome, Chromium or Edge. SVG files and pages do not.',
    samples: [
      concept('ci-cd', 'CI/CD'), concept('oauth-login', 'Google sign-in'), concept('hash-map-resize', 'Hash map'),
      concept('url-shortener', 'URL shortener'), concept('caching-board', 'Caching'),
    ],
  },
  {
    slug: 'background-designer',
    title: 'Background Designer',
    line: 'Page backgrounds that suit the content and keep text readable.',
    lead: 'Your agent works out whether a page needs plain colour, a gradient, a pattern or a full scene, then builds it around the words. It measures a screenshot to check that the text can be read.',
    prompts: [
      'Design a hero background for my sleep app.',
      'This page looks flat. What should its background be?',
      'Build a colour palette for a background around #93C5FD.',
    ],
    samples: [background('scene', 'Scene'), background('folds', 'Folds'), background('dissolve', 'Dissolve'), background('stage', 'Stage')],
  },
];

export const { tracks } = samples;

/** Mixed shapes in this order fill even rows on the gallery. New scenes follow at the end. */
const hang = ['stillwater', 'bauhaus', 'ember', 'harbor', 'transit', 'mistwood', 'retro', 'ringed', 'rain'];
const place = (id: string) => (hang.indexOf(id) + 1 || hang.length + 1);
export const artwork = [...samples.artwork].sort((a, b) => place(a.id) - place(b.id));
