/** Every way to reach Mauricio, in one place. */
export const CONTACT = {
  email: 'maug.n@m-kaos.com',
  whatsappUrl: 'https://wa.me/5218128779137',
  whatsappLabel: '+52 81 2877 9137',
  salesHubUrl: 'https://www.instagram.com/mortonemprende/',
  musicUrl: 'https://music.m-kaos.com',
  gamesUrl: 'https://gg.m-kaos.com',
} as const;

export type SocialId = 'github' | 'x' | 'linkedin' | 'instagram';

/** Profiles shown next to the contact buttons (hero, about, card). */
export const SOCIALS: Array<{ id: SocialId; label: string; url: string }> = [
  { id: 'github', label: 'GitHub', url: 'https://github.com/devmkaos' },
  { id: 'x', label: 'X', url: 'https://x.com/war_navarro' },
  { id: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/mauricio-guerra-955628273/' },
  { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/maug_n' },
];

/** Links in the footer, as they were on the previous site. */
export const FOOTER_LINKS: Array<{ label: string; url: string }> = [
  { label: 'GitHub', url: 'https://github.com/m-kaos' },
  { label: 'Twitter', url: 'https://x.com/war_navarro' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/mauricio-guerra-955628273/' },
];
