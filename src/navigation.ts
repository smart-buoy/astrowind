import { getPermalink, getBlogPermalink, getHomePermalink } from './utils/permalinks';
import { hasChangelog } from './utils/changelog-feed';

const showChangelog = await hasChangelog();

export const headerData = {
  links: [
    {
      text: 'the-buoy',
      href: getHomePermalink()
    },
    {
      text: 'skipper',
      href: getPermalink('/skipper')
    },
    {
      text: 'operator',
      href: getPermalink('/operator')
    },
    {
      text: 'blog',
      href: getBlogPermalink()
    },
    {
      text: 'company',
      links: [
        { text: 'about', href: getPermalink('/about') },
        { text: 'team', href: getPermalink('/team') },
      ]
    },
    {
      text: 'contact',
      href: getPermalink('/contact')
    }
  ],
  actions: [],
};

export const footerData = {
  links: [
    {
      title: 'product',
      links: [
        { text: 'the-buoy', href: getHomePermalink() },
        { text: 'skipper', href: getPermalink('/skipper') },
        { text: 'operator', href: getPermalink('/operator') }
      ],
    },
    {
      title: 'company',
      links: [
        { text: 'about', href: getPermalink('/about') },
        { text: 'team', href: getPermalink('/team') },
        { text: 'blog', href: getBlogPermalink() },
        { text: 'sdg', href: getPermalink('/sdg') },
      ],
    },
    {
      title: 'support',
      links: [
        { text: 'contact', href: getPermalink('/contact') },
        ...(showChangelog ? [{ text: 'changelog', href: getPermalink('/changelog') }] : []),
      ],
    },
  ],
  secondaryLinks: [
    { text: 'legal-notice', href: getPermalink('/legal-notice') },
    { text: 'privacy', href: getPermalink('/privacy') },
    { text: 'terms', href: getPermalink('/terms') },
  ],
  socialLinks: [
    // { ariaLabel: 'X', icon: 'tabler:brand-x', href: '#' },
    { ariaLabel: 'Instagram', icon: 'tabler:brand-instagram', href: 'https://www.instagram.com/smartbuoy.docking' },
    { ariaLabel: 'LinkedIn', icon: 'tabler:brand-linkedin', href: 'https://www.linkedin.com/company/smartbuoy-gmbh/' },
    { ariaLabel: 'Facebook', icon: 'tabler:brand-facebook', href: 'https://www.facebook.com/profile.php?id=61553150710926' },
    // { ariaLabel: 'RSS', icon: 'tabler:rss', href: getAsset('/rss.xml') },
    // { ariaLabel: 'Github', icon: 'tabler:brand-github', href: 'https://github.com/onwidget/astrowind' },
  ]
};
