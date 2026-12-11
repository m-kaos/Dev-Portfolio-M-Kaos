import type { Language } from '../contexts/LanguageContext';

/**
 * Microcopy for the KAOS redesign: loader lines, cursor labels, jokes and
 * section labels that the original content never had. Portfolio content itself
 * (bio, services, work, posts) stays in translations.ts and the data files.
 */
export interface UiCopy {
  loader: string[];
  hint: { throw: string; throwTouch: string };
  stamps: { some: string; many: string };
  portal: string[];
  cursor: { throw: string; open: string; drag: string; read: string; flip: string; send: string };
  work: { lead: (count: number) => string; noPreview: string };
  menu: { open: string; close: string; label: string; language: string };
  contactTitle: string;
  blog: { latest: string; readMore: string; viewAll: string; allPosts: string; back: string; related: string; notFound: string };
  more: {
    title: string;
    explore: string;
    tagline: string;
    music: { title: string; description: string };
    games: { title: string; description: string };
  };
  finale: { line: string; card: string; top: string };
  card: { title: string; back: string; about: string; contact: string; services: string; stack: string; work: string; time: string; copy: string };
  skipLink: string;
}

export const UI: Record<Language, UiCopy> = {
  en: {
    loader: ['Warming up the chaos', 'Loading what your competition will hate', 'Almost. Do not blink.'],
    hint: { throw: 'Grab the K. Throw it.', throwTouch: 'Grab the K. Fling it.' },
    stamps: { some: 'Ok, ok. You can stop now.', many: 'Seriously. The work is right below.' },
    portal: ['Enter', 'through', 'the K'],
    cursor: { throw: 'Throw', open: 'Open', drag: 'Drag', read: 'Read', flip: 'Flip', send: 'Send' },
    work: {
      lead: (count) => `${count} projects. Click one, they are real.`,
      noPreview: 'Live site',
    },
    menu: { open: 'Menu', close: 'Close', label: 'Main menu', language: 'Language' },
    contactTitle: 'Contact',
    blog: {
      latest: 'Latest posts',
      readMore: 'Read more',
      viewAll: 'View all posts',
      allPosts: 'All Blog Posts',
      back: 'Back',
      related: 'Related posts',
      notFound: 'That post does not exist.',
    },
    more: {
      title: 'More about me',
      explore: 'Explore',
      tagline: 'Beyond code — exploring creativity through every medium.',
      music: {
        title: 'Music Portfolio',
        description: 'Explore my musical journey, compositions, and creative process',
      },
      games: {
        title: 'GG',
        description: 'Dive into my gaming world, favorite titles, and experiences',
      },
    },
    finale: { line: 'That is all. Your move.', card: 'Business card mode', top: 'Back to the top' },
    card: { title: 'Business card', back: 'Back to the chaos', about: 'About', contact: 'Contact', services: 'Services', stack: 'Stack', work: 'Work', time: 'local time', copy: 'click to copy' },
    skipLink: 'Skip to content',
  },
  es: {
    loader: ['Calentando el caos', 'Cargando lo que tu competencia va a odiar', 'Casi. No parpadees.'],
    hint: { throw: 'Agarra la K. Aviéntala.', throwTouch: 'Agarra la K. Aviéntala.' },
    stamps: { some: 'Ya, ya. Ya puedes parar.', many: 'En serio. El trabajo está justo abajo.' },
    portal: ['Entra', 'por', 'la K'],
    cursor: { throw: 'Avienta', open: 'Abrir', drag: 'Arrastra', read: 'Leer', flip: 'Voltear', send: 'Enviar' },
    work: {
      lead: (count) => `${count} proyectos. Dale clic, son reales.`,
      noPreview: 'Sitio en vivo',
    },
    menu: { open: 'Menú', close: 'Cerrar', label: 'Menú principal', language: 'Idioma' },
    contactTitle: 'Contacto',
    blog: {
      latest: 'Últimas entradas',
      readMore: 'Leer más',
      viewAll: 'Ver todas las entradas',
      allPosts: 'Todas las entradas',
      back: 'Volver',
      related: 'Entradas relacionadas',
      notFound: 'Esa entrada no existe.',
    },
    more: {
      title: 'Más sobre mí',
      explore: 'Explorar',
      tagline: 'Más allá del código: creatividad en todos los formatos.',
      music: {
        title: 'Portafolio Musical',
        description: 'Mi camino musical, composiciones y proceso creativo',
      },
      games: {
        title: 'GG',
        description: 'Mi mundo gamer, títulos favoritos y experiencias',
      },
    },
    finale: { line: 'Eso es todo. Te toca.', card: 'Modo tarjeta', top: 'Volver arriba' },
    card: { title: 'Tarjeta de presentación', back: 'Volver al caos', about: 'Sobre mí', contact: 'Contacto', services: 'Servicios', stack: 'Stack', work: 'Proyectos', time: 'hora local', copy: 'clic para copiar' },
    skipLink: 'Saltar al contenido',
  },
  fr: {
    loader: ['On chauffe le chaos', 'Chargement de ce que vos concurrents vont détester', 'Presque. Ne clignez pas.'],
    hint: { throw: 'Attrapez le K. Lancez-le.', throwTouch: 'Attrapez le K. Lancez-le.' },
    stamps: { some: 'Bon, bon. Vous pouvez arrêter.', many: 'Sérieusement. Les projets sont juste en dessous.' },
    portal: ['Entrez', 'par', 'le K'],
    cursor: { throw: 'Lancer', open: 'Ouvrir', drag: 'Glisser', read: 'Lire', flip: 'Retourner', send: 'Envoyer' },
    work: {
      lead: (count) => `${count} projets. Cliquez, ils sont réels.`,
      noPreview: 'Site en ligne',
    },
    menu: { open: 'Menu', close: 'Fermer', label: 'Menu principal', language: 'Langue' },
    contactTitle: 'Contact',
    blog: {
      latest: 'Derniers articles',
      readMore: 'Lire la suite',
      viewAll: 'Voir tous les articles',
      allPosts: 'Tous les articles',
      back: 'Retour',
      related: 'Articles liés',
      notFound: 'Cet article n’existe pas.',
    },
    more: {
      title: 'Plus sur moi',
      explore: 'Explorer',
      tagline: 'Au-delà du code : la créativité sous toutes ses formes.',
      music: {
        title: 'Portfolio musical',
        description: 'Mon parcours musical, mes compositions et mon processus créatif',
      },
      games: {
        title: 'GG',
        description: 'Mon univers gaming, mes jeux préférés et mes expériences',
      },
    },
    finale: { line: 'C’est tout. À vous de jouer.', card: 'Mode carte de visite', top: 'Retour en haut' },
    card: { title: 'Carte de visite', back: 'Retour au chaos', about: 'À propos', contact: 'Contact', services: 'Services', stack: 'Stack', work: 'Projets', time: 'heure locale', copy: 'cliquer pour copier' },
    skipLink: 'Aller au contenu',
  },
};

export function getUiCopy(language: Language): UiCopy {
  return UI[language];
}
