import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { load as loadYaml } from 'js-yaml';

import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import partytown from '@astrojs/partytown';
import icon from 'astro-icon';
import compress from 'astro-compress';
import type { AstroIntegration } from 'astro';

import astrowind from './vendor/integration';

import { unified } from '@astrojs/markdown-remark';
import rehypeSlug from 'rehype-slug';
import { readingTimeRemarkPlugin, responsiveTablesRehypePlugin, lazyImagesRehypePlugin } from './src/utils/frontmatter';

import { changelog } from './src/changelog/integration';
import { isChangelogEnabled } from './src/utils/changelog-switch';

import react from '@astrojs/react';

import netlify from '@astrojs/netlify';
import jopSoftwarecookieconsent from '@jop-software/astro-cookieconsent';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const analyticsVendors = (
  loadYaml(fs.readFileSync(path.resolve(__dirname, 'src/config.yaml'), 'utf8')) as {
    analytics: { vendors: Record<'googleAnalytics' | 'posthog' | 'leadfeeder', { id: string }> };
  }
).analytics.vendors;

// Cookie names as set by the vendors' scripts (derived from the IDs in src/config.yaml)
const gaCookie = `_ga_${analyticsVendors.googleAnalytics.id.replace(/^G-/, '')}`;
const posthogCookie = `ph_${analyticsVendors.posthog.id}_posthog`;

const cookieConsentConfig = {
  guiOptions: {
    consentModal: { layout: 'cloud', position: 'bottom left', equalWeightButtons: true, flipButtons: false },
    preferencesModal: { layout: 'box', position: 'right', equalWeightButtons: true, flipButtons: false },
  },
  categories: {
    necessary: { readOnly: true },
    analytics: {
      // Scripts are tagged with data-service in src/components/common/{Analytics,Posthog,Leadfeeder}.astro
      services: {
        googleAnalytics: { label: 'Google Analytics', cookies: [{ name: '_ga' }, { name: gaCookie }] },
        posthog: { label: 'PostHog', cookies: [{ name: posthogCookie }] },
        leadfeeder: { label: 'Leadfeeder', cookies: [{ name: '_lfa' }] },
      },
    },
  },
  language: {
    default: 'de',
    autoDetect: 'document',
    translations: {
      de: {
        consentModal: {
          title: 'Deine Privatsphäre ist uns wichtig',
          description:
            'Wir verwenden Cookies, die für den Betrieb dieser Website zwingend erforderlich sind. Mit deiner Einwilligung setzen wir außerdem Analyse-Tools ein (Google Analytics, PostHog und Leadfeeder), um zu verstehen, wie unsere Website genutzt wird, und um sie zu verbessern. Du kannst deine Auswahl jederzeit ändern oder widerrufen.',
          acceptAllBtn: 'Alle akzeptieren',
          acceptNecessaryBtn: 'Alle ablehnen',
          showPreferencesBtn: 'Einstellungen verwalten',
          footer:
            '<a href="/de/datenschutz">Datenschutzerklärung</a>\n<a href="/de/agb">Allgemeine Geschäftsbedingungen</a>',
        },
        preferencesModal: {
          title: 'Cookie-Einstellungen',
          acceptAllBtn: 'Alle akzeptieren',
          acceptNecessaryBtn: 'Alle ablehnen',
          savePreferencesBtn: 'Einstellungen speichern',
          closeIconLabel: 'Fenster schließen',
          serviceCounterLabel: 'Dienst|Dienste',
          sections: [
            {
              title: 'Verwendung von Cookies',
              description:
                'Wir verwenden Cookies und ähnliche Technologien, um diese Website zu betreiben und – mit deiner Einwilligung – ihre Nutzung zu analysieren. Unten kannst du auswählen, welche Kategorien du zulässt. Deine Einwilligung kannst du jederzeit über „Cookie-Einstellungen“ im Footer ändern oder widerrufen. Weitere Informationen findest du in unserer <a class="cc__link" href="/de/datenschutz">Datenschutzerklärung</a>.',
            },
            {
              title: 'Streng notwendige Cookies <span class="pm__badge">Immer aktiviert</span>',
              description:
                'Diese Cookies sind für den Betrieb der Website erforderlich und können nicht deaktiviert werden.',
              linkedCategory: 'necessary',
              cookieTable: {
                caption: 'Notwendige Cookies',
                headers: { name: 'Cookie', service: 'Anbieter', description: 'Zweck', duration: 'Dauer' },
                body: [
                  {
                    name: 'cc_cookie',
                    service: 'SmartBuoy',
                    description: 'Speichert deine Cookie-Auswahl.',
                    duration: '6 Monate',
                  },
                ],
              },
            },
            {
              title: 'Analyse-Cookies',
              description:
                'Diese Tools helfen uns zu verstehen, wie Besucherinnen und Besucher unsere Website nutzen. Sie werden nur mit deiner Einwilligung geladen und können Cookies oder ähnliche Kennungen setzen. Dabei können Daten an Dienstleister in Drittländern (z. B. USA) übermittelt werden; Details dazu findest du in unserer <a class="cc__link" href="/de/datenschutz">Datenschutzerklärung</a>.<br><br><strong>Google Analytics</strong> (Google Ireland Limited): misst, wie viele Personen unsere Website besuchen, welche Seiten sie aufrufen und wie sie zu uns finden, damit wir Inhalte und Navigation verbessern können.<br><br><strong>PostHog</strong> (EU-Cloud): zeigt uns, wie Besucherinnen und Besucher unsere Website und ihre Funktionen nutzen, damit wir die Bedienbarkeit verbessern können.<br><br><strong>Leadfeeder</strong>: erkennt anhand der IP-Adresse Unternehmen, die unsere Website besuchen, damit wir sehen, welche Organisationen sich für SmartBuoy interessieren.',
              linkedCategory: 'analytics',
              cookieTable: {
                caption: 'Analyse-Cookies',
                headers: { name: 'Cookie', service: 'Dienst', description: 'Zweck', duration: 'Dauer' },
                body: [
                  {
                    name: '_ga',
                    service: 'Google Analytics (Google Ireland Limited)',
                    description: 'Unterscheidet Besucher und misst die Nutzung der Website.',
                    duration: '2 Jahre',
                  },
                  {
                    name: gaCookie,
                    service: 'Google Analytics (Google Ireland Limited)',
                    description: 'Speichert den Sitzungsstatus.',
                    duration: '2 Jahre',
                  },
                  {
                    name: 'ph_…_posthog',
                    service: 'PostHog (EU-Cloud)',
                    description: 'Speichert eine anonyme Kennung und Sitzungsinformationen für die Produktanalyse.',
                    duration: '1 Jahr',
                  },
                  {
                    name: '_lfa',
                    service: 'Leadfeeder',
                    description: 'Erkennt Unternehmen, die die Website besuchen (Zuordnung über die IP-Adresse).',
                    duration: '2 Jahre',
                  },
                ],
              },
            },
            {
              title: 'Weitere Informationen',
              description:
                'Bei Fragen zu Cookies und deinen Wahlmöglichkeiten schreib uns an <a class="cc__link" href="mailto:datenschutz@smartbuoy.eu">datenschutz@smartbuoy.eu</a>.',
            },
          ],
        },
      },
      en: {
        consentModal: {
          title: 'Your privacy matters to us',
          description:
            'We use cookies that are strictly necessary to run this website. With your consent, we also use analytics tools (Google Analytics, PostHog and Leadfeeder) to understand how our website is used and to improve it. You can change or withdraw your choice at any time.',
          acceptAllBtn: 'Accept all',
          acceptNecessaryBtn: 'Reject all',
          showPreferencesBtn: 'Manage preferences',
          footer: '<a href="/privacy">Privacy Policy</a>\n<a href="/terms">General Terms and Conditions</a>',
        },
        preferencesModal: {
          title: 'Cookie Settings',
          acceptAllBtn: 'Accept all',
          acceptNecessaryBtn: 'Reject all',
          savePreferencesBtn: 'Save preferences',
          closeIconLabel: 'Close dialog',
          serviceCounterLabel: 'Service|Services',
          sections: [
            {
              title: 'Cookie Usage',
              description:
                'We use cookies and similar technologies to run this website and, with your consent, to analyse how it is used. Below you can choose which categories you allow. You can change or withdraw your consent at any time via “Cookie Settings” in the footer. For more information, see our <a class="cc__link" href="/privacy">Privacy Policy</a>.',
            },
            {
              title: 'Strictly Necessary Cookies <span class="pm__badge">Always Enabled</span>',
              description: 'These cookies are required for the website to work and cannot be disabled.',
              linkedCategory: 'necessary',
              cookieTable: {
                caption: 'Necessary cookies',
                headers: { name: 'Cookie', service: 'Provider', description: 'Purpose', duration: 'Duration' },
                body: [
                  {
                    name: 'cc_cookie',
                    service: 'SmartBuoy',
                    description: 'Stores your cookie choice.',
                    duration: '6 months',
                  },
                ],
              },
            },
            {
              title: 'Analytics Cookies',
              description:
                'These tools help us understand how visitors use our website. They are only loaded with your consent and may set cookies or similar identifiers. Data may be transferred to service providers in third countries (e.g. the USA); for details see our <a class="cc__link" href="/privacy">Privacy Policy</a>.<br><br><strong>Google Analytics</strong> (Google Ireland Limited): measures how many people visit our website, which pages they view and how they find us, so we can improve our content and navigation.<br><br><strong>PostHog</strong> (EU cloud): shows us how visitors use our website and its features, so we can improve its usability.<br><br><strong>Leadfeeder</strong>: recognises companies visiting our website based on their IP address, so we can see which organisations are interested in SmartBuoy.',
              linkedCategory: 'analytics',
              cookieTable: {
                caption: 'Analytics cookies',
                headers: { name: 'Cookie', service: 'Service', description: 'Purpose', duration: 'Duration' },
                body: [
                  {
                    name: '_ga',
                    service: 'Google Analytics (Google Ireland Limited)',
                    description: 'Distinguishes visitors and measures website usage.',
                    duration: '2 years',
                  },
                  {
                    name: gaCookie,
                    service: 'Google Analytics (Google Ireland Limited)',
                    description: 'Stores the session state.',
                    duration: '2 years',
                  },
                  {
                    name: 'ph_…_posthog',
                    service: 'PostHog (EU cloud)',
                    description: 'Stores an anonymous identifier and session information for product analytics.',
                    duration: '1 year',
                  },
                  {
                    name: '_lfa',
                    service: 'Leadfeeder',
                    description: 'Recognises companies visiting the website (matched via IP address).',
                    duration: '2 years',
                  },
                ],
              },
            },
            {
              title: 'More information',
              description:
                'For any questions about cookies and your choices, please contact us at <a class="cc__link" href="mailto:datenschutz@smartbuoy.eu">datenschutz@smartbuoy.eu</a>.',
            },
          ],
        },
      },
    },
  },
};

const hasExternalScripts = false;
const whenExternalScripts = (items: (() => AstroIntegration) | (() => AstroIntegration)[] = []) =>
  hasExternalScripts ? (Array.isArray(items) ? items.map((item) => item()) : [items()]) : [];

export default defineConfig({
  output: 'static',

  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'de'],
  },

  integrations: [
    sitemap(),
    mdx(),
    icon({
      include: {
        tabler: ['*'],
        'flat-color-icons': [
          'template',
          'gallery',
          'approval',
          'document',
          'advertising',
          'currency-exchange',
          'voice-presentation',
          'business-contact',
          'database',
        ],
      },
    }),
    ...whenExternalScripts(() =>
      partytown({
        config: { forward: ['dataLayer.push'] },
      })
    ),
    compress({
      CSS: true,
      HTML: {
        'html-minifier-terser': {
          removeAttributeQuotes: false,
        },
      },
      Image: false,
      JavaScript: true,
      SVG: false,
      Logger: 1,
    }),
    astrowind({
      config: './src/config.yaml',
    }),
    react(),
    ...(isChangelogEnabled() ? [changelog()] : []),
    jopSoftwarecookieconsent(cookieConsentConfig),
  ],

  image: {
    domains: ['cdn.pixabay.com'],
  },

  markdown: {
    processor: unified({
      remarkPlugins: [readingTimeRemarkPlugin],
      rehypePlugins: [rehypeSlug, responsiveTablesRehypePlugin, lazyImagesRehypePlugin],
    }),
  },

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
      },
    },
  },

  adapter: netlify({
    devFeatures: {
      images: false,
    },
  }),
});
