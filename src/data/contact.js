import { CONTACT_EMAIL } from '../lib/email';

export const CONTACT = {
  email: CONTACT_EMAIL,
  links: [
    {
      id: 'linkedin',
      label: 'LINKEDIN ↗',
      href: 'https://www.linkedin.com/in/rayan-arssi-3a189a41a',
      external: true,
    },
    {
      id: 'email',
      label: 'EMAIL ✉',
      href: `mailto:${CONTACT_EMAIL}`,
      external: false,
    },
  ],
  footer: {
    name: 'RAYAN ARSSI',
    tagline: 'DIGITAL DESIGNER × WEB & FRONTEND DEVELOPER',
    copyright: '©',
    madeWith: {
      prefix: 'MADE WITH',
      design: 'DESIGN',
      separator: '+',
      code: 'CODE',
    },
    backToTop: 'BACK TO TOP ↑',
  },
};
