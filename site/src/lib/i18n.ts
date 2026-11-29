import type { Locale } from './types';

export interface CopyBundle {
  hud: {
    brandAria: string;
    navAria: string;
    projects: string;
    fields: string;
    creators: string;
    submit: string;
    search: string;
    audio: string;
    hintDesktop: string;
    hintTouch: string;
    clockLabel: string;
    aimPrefix: string;
  };
  hero: {
    kicker: string;
    coords: string;
    line1: string;
    line2: string;
    gesture: string;
  };
  overview: {
    kicker: string;
    body: string;
    accent: string;
    projectsWord: string;
    creatorsWord: string;
    archiveWord: string;
  };
  fields: {
    kicker: string;
    title: string;
  };
  creators: {
    kicker: string;
    line1: string;
    line2: string;
  };
  archive: {
    kicker: string;
    title: string;
    subtitle: string;
  };
  clock: {
    tileLabel: string;
  };
  contribute: {
    kicker: string;
    hint: string;
    line1: string;
    line2: string;
    sheetTitle: string;
    sheetLead: string;
    openIssue: string;
    copyClone: string;
    guidelines: string;
  };
  filler: {
    builtHere: string;
    madeInVenezuela: string;
    openSource: string;
    exploreFreely: string;
    disciplines: [string, string, string, string];
  };
  sheet: {
    close: string;
    ctaRepo: string;
    ctaSite: string;
    ctaChannel: string;
    copy: string;
    copied: string;
    maintainer: string;
    category: string;
    repository: string;
    website: string;
    stats: string;
    lastActivity: string;
    projectLabel: string;
    creatorLabel: string;
  };
  search: {
    title: string;
    placeholder: string;
    all: string;
    creatorsTab: string;
    archiveTab: string;
    locate: string;
    open: string;
    empty: string;
    switchClassic: string;
    switchSpatial: string;
    results: string;
  };
  privacy: {
    note: string;
  };
}

export const COPY: Record<Locale, CopyBundle> = {
  en: {
    hud: {
      brandAria: 'Awesome Venezuela, return to origin',
      navAria: 'Navigate gallery',
      projects: 'Projects',
      fields: 'Fields',
      creators: 'Creators',
      submit: 'Submit',
      search: 'Search',
      audio: 'Audio',
      hintDesktop: 'Drag · arrows · / search · ↵ open',
      hintTouch: 'Swipe · tap to inspect',
      clockLabel: 'VET',
      aimPrefix: 'OPEN'
    },
    hero: {
      kicker: 'Open source directory',
      coords: '10.5° N  66.9° W',
      line1: 'Software engineered',
      line2: 'from Venezuela.',
      gesture: 'Drag · fling · tap'
    },
    overview: {
      kicker: 'The collection',
      body: 'Community-built systems, finance, tools, libraries, and creators.',
      accent: 'Open code, built to last.',
      projectsWord: 'PROJECTS',
      creatorsWord: 'CREATORS',
      archiveWord: 'ARCHIVE'
    },
    fields: {
      kicker: 'Disciplines · 07',
      title: 'By field.'
    },
    creators: {
      kicker: 'Creators · 04',
      line1: 'Voices of',
      line2: 'the ecosystem.'
    },
    archive: {
      kicker: 'Archive · 04',
      title: 'Historic roots.',
      subtitle: 'Archived, inactive, or legacy projects from the Venezuelan open-source community.'
    },
    clock: {
      tileLabel: 'Caracas time · VET'
    },
    contribute: {
      kicker: 'Contribute',
      hint: 'Tap to submit or copy',
      line1: 'Built something',
      line2: 'in Venezuela?',
      sheetTitle: 'Submit to Awesome Venezuela',
      sheetLead: 'Propose an open-source project, library, or creator built by Venezuelan developers.',
      openIssue: 'Open submission form',
      copyClone: 'Copy git clone',
      guidelines: 'Read contributing guidelines'
    },
    filler: {
      builtHere: 'Built here.',
      madeInVenezuela: 'Made in Venezuela.',
      openSource: 'Open source.',
      exploreFreely: 'Explore freely',
      disciplines: ['Systems', 'Finance', 'DevOps', 'Web']
    },
    sheet: {
      close: 'Close',
      ctaRepo: 'Open repository',
      ctaSite: 'Visit website',
      ctaChannel: 'Open YouTube channel',
      copy: 'Copy link',
      copied: 'Copied ✓',
      maintainer: 'Maintainer',
      category: 'Category',
      repository: 'Repository',
      website: 'Website',
      stats: 'Stats',
      lastActivity: 'Last activity',
      projectLabel: 'Project',
      creatorLabel: 'Creator'
    },
    search: {
      title: 'Directory & Search',
      placeholder: 'Search projects, creators, topics...',
      all: 'All',
      creatorsTab: 'Creators',
      archiveTab: 'Archive',
      locate: 'Locate',
      open: 'Open',
      empty: 'No matching entries found.',
      switchClassic: 'Switch to Classic Reading View',
      switchSpatial: 'Return to Gallery',
      results: 'entries'
    },
    privacy: {
      note: 'Static open-source showcase. Zero ads, zero tracking scripts.'
    }
  },
  es: {
    hud: {
      brandAria: 'Awesome Venezuela, volver al inicio',
      navAria: 'Navegar galería',
      projects: 'Proyectos',
      fields: 'Áreas',
      creators: 'Creadores',
      submit: 'Enviar',
      search: 'Buscar',
      audio: 'Audio',
      hintDesktop: 'Arrastra · flechas · / buscar · ↵ abrir',
      hintTouch: 'Desliza · toca para ver',
      clockLabel: 'VET',
      aimPrefix: 'ABRIR'
    },
    hero: {
      kicker: 'Directorio open source',
      coords: '10.5° N  66.9° W',
      line1: 'Software creado',
      line2: 'desde Venezuela.',
      gesture: 'Arrastra · explora · toca'
    },
    overview: {
      kicker: 'La colección',
      body: 'Sistemas, finanzas, herramientas, librerías y creadores de la comunidad.',
      accent: 'Código abierto, hecho para durar.',
      projectsWord: 'PROYECTOS',
      creatorsWord: 'CREADORES',
      archiveWord: 'ARCHIVO'
    },
    fields: {
      kicker: 'Disciplinas · 07',
      title: 'Por área.'
    },
    creators: {
      kicker: 'Creadores · 04',
      line1: 'Voces del',
      line2: 'ecosistema.'
    },
    archive: {
      kicker: 'Archivo · 04',
      title: 'Raíces históricas.',
      subtitle: 'Proyectos archivados, inactivos o históricos de la comunidad open source venezolana.'
    },
    clock: {
      tileLabel: 'Hora Caracas · VET'
    },
    contribute: {
      kicker: 'Contribuir',
      hint: 'Toca para enviar o copiar',
      line1: '¿Creaste algo',
      line2: 'en Venezuela?',
      sheetTitle: 'Envía tu proyecto a Awesome Venezuela',
      sheetLead: 'Propón un proyecto open source, librería o creador de la comunidad venezolana.',
      openIssue: 'Abrir formulario de envío',
      copyClone: 'Copiar git clone',
      guidelines: 'Leer guías de contribución'
    },
    filler: {
      builtHere: 'Hecho aquí.',
      madeInVenezuela: 'Hecho en Venezuela.',
      openSource: 'Código abierto.',
      exploreFreely: 'Explora libre',
      disciplines: ['Sistemas', 'Finanzas', 'DevOps', 'Web']
    },
    sheet: {
      close: 'Cerrar',
      ctaRepo: 'Abrir repositorio',
      ctaSite: 'Visitar sitio',
      ctaChannel: 'Abrir canal de YouTube',
      copy: 'Copiar enlace',
      copied: 'Copiado ✓',
      maintainer: 'Autor',
      category: 'Categoría',
      repository: 'Repositorio',
      website: 'Sitio web',
      stats: 'Datos',
      lastActivity: 'Última actividad',
      projectLabel: 'Proyecto',
      creatorLabel: 'Creador'
    },
    search: {
      title: 'Directorio y Búsqueda',
      placeholder: 'Buscar proyectos, creadores, áreas...',
      all: 'Todo',
      creatorsTab: 'Creadores',
      archiveTab: 'Archivo',
      locate: 'Ubicar',
      open: 'Ver',
      empty: 'No se encontraron resultados.',
      switchClassic: 'Cambiar a vista de lectura clásica',
      switchSpatial: 'Volver a la galería',
      results: 'entradas'
    },
    privacy: {
      note: 'Vitrina estática open source. Sin anuncios ni scripts de rastreo.'
    }
  }
};
