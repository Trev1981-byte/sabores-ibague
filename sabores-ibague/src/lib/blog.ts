// SEO landing-page content for Colcocina's blog — one guide per category.
// This file holds only the editorial frame (title, meta tags, intro text,
// related guides). The list of restaurants on each guide is NOT here: the
// page reads every approved restaurant in `categorySlug` from Supabase, so
// a new restaurant shows up on its guide without touching this file.
// Adding a new guide is: add one more object here, in the same shape, and
// it goes live at /<ciudad>/blog/<slug> and gets automatically cross-linked
// from its matching category page.
//
// A note on honesty: `note` for each pick is written from what's already in
// that restaurant's own listing (blurb, neighborhood, service options) —
// never a claim that the Colcocina team personally ate there unless that's
// actually true. Don't add tried/tasted claims here without confirming them
// first.

export type BlogPick = {
  name: string;
  /** Must match that restaurant's slug in Supabase — used to link to its page. */
  slug: string;
  neighborhood: string;
  priceLevel: string;
  note: string;
};

export type BlogPost = {
  slug: string;
  citySlug: string;
  categorySlug: string;
  categoryLabel: string;
  title: string;
  /** The phrase people search for, e.g. "perros calientes en Ibagué". */
  searchPhrase: string;
  /** Capitalised food name used in photo alt text ("Perros calientes en <lugar>, <barrio>, Ibagué"). */
  altLabel: string;
  /** FAQ question about price, answered from menu_items. Leave out when menu prices wouldn't answer it. */
  priceQuestion?: string;
  /** Regex (case/accent-insensitive) a menu line must match to count in the price FAQ,
   *  so "¿Cuánto cuesta un perro caliente?" isn't answered with a steak. Omit to use every meal. */
  priceItemPattern?: string;
  /** Restaurants (by slug) to leave off this guide although the directory files them
   *  under its category, e.g. a salchipapa specialist listed under hamburguesas. Remove an
   *  entry once the restaurant's category is corrected in Supabase. */
  excludeSlugs?: string[];
  /** Slugs of 2-3 related guides, linked at the bottom of the page. */
  related: string[];
  /** Max 60 characters. */
  metaTitle: string;
  /** Max 155 characters once "{n}" (live number of places) is filled in. */
  metaDescription: string;
  introBefore: string;
  introLinkText: string;
  introAfter: string;
  /** Legacy hand-written picks. The guide page now lists every approved
   *  restaurant in the category straight from Supabase (see src/lib/guide.ts),
   *  so this is no longer rendered; it is kept only as a record of the
   *  earlier editorial notes. */
  picks: BlogPick[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "almuerzo-ejecutivo-economico-ibague",
    citySlug: "ibague",
    categorySlug: "almuerzos",
    categoryLabel: "Almuerzos",
    title: "Almuerzo ejecutivo económico en Ibagué: dónde comer barato y bien",
    searchPhrase: "almuerzo ejecutivo económico en Ibagué",
    altLabel: "Almuerzo ejecutivo",
    priceQuestion: "¿Cuánto cuesta un almuerzo ejecutivo en Ibagué?",
    related: ["mejores-asaderos-pollo-ibague", "tamal-tolimense-domicilio-ibague", "mejores-arepas-ibague"],
    metaTitle: "Almuerzo ejecutivo económico en Ibagué: precios | Colcocina",
    metaDescription:
      "{n} lugares de almuerzo ejecutivo en Ibagué con precios del menú, horarios, domicilio y WhatsApp. Por barrio y sin pagos por aparecer.",
    introBefore:
      "Buscar un almuerzo ejecutivo económico en Ibagué suele significar adivinar el precio hasta que llega la cuenta. Por eso reunimos aquí los restaurantes aprobados en el ",
    introLinkText: "directorio de almuerzos de Colcocina",
    introAfter:
      ", cada uno con su barrio, dirección, horario y los platos que ya publicó con precio, para que compares antes de salir. Los destacados aparecen primero y el resto sigue en orden alfabético; más abajo también los agrupamos por barrio. Los datos salen de las fichas de cada restaurante: si algo falta, es porque el negocio aún no lo ha registrado y preferimos dejarlo vacío antes que inventarlo. Ningún restaurante paga por aparecer aquí ni por salir mejor ubicado.",
    picks: [
      {
        name: "Sipote Cazuela",
        slug: "sipote-cazuela-a957",
        neighborhood: "Centro",
        priceLevel: "$$",
        note: "En pleno centro, frente al Palacio de Justicia. El menú cambia cada día y las porciones no se quedan cortas — de los pocos en esta lista que además de atender en salón, reparte a domicilio.",
      },
      {
        name: "El Fogón Antioqueño",
        slug: "el-fogon-antioqueno-r2x7",
        neighborhood: "Centro",
        priceLevel: "$$",
        note: "También en el centro, con más peso en comida típica colombiana: fuerte en platos antioqueños, y con menú de cuaresma cuando llega la temporada.",
      },
      {
        name: "Sabor Tropical",
        slug: "sabor-tropical-70c1",
        neighborhood: "La Pola",
        priceLevel: "$$",
        note: "Un corrientazo con trayectoria en el barrio La Pola — de los que la gente del centro reconoce desde hace años, no un local recién llegado.",
      },
      {
        name: "Pachito Parrilla",
        slug: "pachito-parrilla-f600",
        neighborhood: "El Limonar",
        priceLevel: "$",
        note: "El más económico de los cuatro. Restaurante de barrio en El Limonar que medios locales han destacado por su buena presentación a precio bajo.",
      },
    ],
  },
  {
    slug: "mejores-perros-calientes-ibague",
    citySlug: "ibague",
    categorySlug: "perros",
    categoryLabel: "Perros",
    title: "Los mejores perros calientes de Ibagué",
    searchPhrase: "perros calientes en Ibagué",
    altLabel: "Perros calientes",
    priceQuestion: "¿Cuánto cuesta un perro caliente en Ibagué?",
    priceItemPattern: "perro|hot ?dog|choripan",
    related: ["mejores-salchipapas-ibague", "mejores-hamburguesas-ibague", "mejores-arepas-ibague"],
    metaTitle: "Perros calientes en Ibagué: precios y domicilio | Colcocina",
    metaDescription:
      "{n} lugares de perros calientes en Ibagué con precios, barrio, horario, domicilio y WhatsApp. Sin pagos por aparecer en la lista.",
    introBefore:
      "Si buscas perros calientes en Ibagué, aquí tienes los lugares aprobados en el ",
    introLinkText: "directorio de perros calientes de Colcocina",
    introAfter:
      ", cada uno con su barrio, dirección, horario, platos con precio y contacto directo cuando el negocio ya los publicó. Primero van los destacados y luego el resto, en orden alfabético, y abajo puedes verlos agrupados por barrio para encontrar uno cerca de ti. Todo sale de las fichas de los restaurantes; lo que no está publicado simplemente no lo mostramos. Ningún restaurante paga por aparecer aquí ni por salir mejor ubicado: lo que ves es lo que hay, sin ranking patrocinado.",
    picks: [
      {
        name: "Bulldog Hotdog",
        slug: "bulldog-hotdog-222b",
        neighborhood: "Prados del Norte",
        priceLevel: "$$",
        note: "Especializados en perros calientes gigantes — hasta el nombre del menú juega con razas de perro para marcar el tamaño. Medios locales los mencionan entre los perros más grandes de la ciudad.",
      },
      {
        name: "Factory Hot Dogs Gourmet",
        slug: "factory-hot-dogs-3c6e",
        neighborhood: "Centro",
        priceLevel: "$$",
        note: "En pleno centro, con perros calientes gourmet armables. El Nuevo Día los incluyó entre los mejores locales de comida rápida de Ibagué.",
      },
      {
        name: "Perriquísimo",
        slug: "perriquisimo-0b20",
        neighborhood: "Valparaíso",
        priceLevel: "$",
        note: "Un negocio pequeño en Valparaíso conocido por su perro caliente insignia, cargado de ingredientes. También aparece en el listado de El Nuevo Día de los mejores de comida rápida.",
      },
      {
        name: "Don Choriperro",
        slug: "don-choriperro-b7aa",
        neighborhood: "Sector Calle 33",
        priceLevel: "$",
        note: "Especializado en perros calientes y choripanes, con carta compacta. Atiende en las tardes-noches, de martes a domingo.",
      },
      {
        name: "Mi Perro Classic Hot Dogs",
        slug: "mi-perro-classic-hot-dogs-p7w2",
        neighborhood: "Centro Comercial La Estación",
        priceLevel: "$",
        note: "Dentro del Centro Comercial La Estación, con el formato clásico donde tú eliges tus propios toppings. De los pocos en esta categoría con domicilio propio.",
      },
    ],
  },
  {
    slug: "mejores-salchipapas-ibague",
    citySlug: "ibague",
    categorySlug: "salchipapas",
    categoryLabel: "Salchipapas",
    title: "Las mejores salchipapas de Ibagué",
    searchPhrase: "salchipapas en Ibagué",
    altLabel: "Salchipapas",
    priceQuestion: "¿Cuánto cuesta una salchipapa en Ibagué?",
    priceItemPattern: "salchi",
    related: ["mejores-perros-calientes-ibague", "mejores-hamburguesas-ibague", "mejores-asaderos-pollo-ibague"],
    metaTitle: "Salchipapas en Ibagué: precios y domicilio | Colcocina",
    metaDescription:
      "{n} lugares de salchipapas en Ibagué con precios, barrio, horario, domicilio y pedido por WhatsApp. Sin pagos por aparecer.",
    introBefore:
      "Si quieres salchipapas en Ibagué, esta guía reúne los lugares aprobados en el ",
    introLinkText: "directorio de salchipapas de Colcocina",
    introAfter:
      ": barrio, dirección, horario, platos con precio y pedido directo por WhatsApp cuando el negocio lo ofrece. Los destacados aparecen primero y el resto sigue en orden alfabético; más abajo también los agrupamos por barrio. Los datos salen de las fichas de cada restaurante: si algo falta, es porque el negocio aún no lo ha registrado y preferimos dejarlo vacío antes que inventarlo. Ningún restaurante paga por aparecer aquí ni por salir mejor ubicado.",
    picks: [
      {
        name: "Pottatoēss",
        slug: "pottatoess-5d9f",
        neighborhood: "Av. Guabinal (Calle 64)",
        priceLevel: "$$",
        note: "Sobre la Avenida Guabinal, atiende en horario nocturno y es de los puestos de comida callejera más mencionados en redes sociales locales. Recibe pedidos por WhatsApp y por Rappi.",
      },
      {
        name: "Papitas & Compañía",
        slug: "papitas-compania-25c0",
        neighborhood: "Ambalá",
        priceLevel: "$$",
        note: "Sobre la Avenida Ambalá, uno de los corredores gastronómicos más transitados de la ciudad. Especializado en papas con toppings.",
      },
      {
        name: "Mr. Patata",
        slug: "mr-patata-4fd8",
        neighborhood: "Jordán",
        priceLevel: "$$",
        note: "En el barrio Jordán, con papas preparadas de forma artesanal y servidas en cono. Suele aparecer en ferias gastronómicas locales.",
      },
      {
        name: "Mr Food Gourmet",
        slug: "mr-food-gourmet-t4n8",
        neighborhood: "Calle 67 #19A Bis-21",
        priceLevel: "$",
        note: "Salchipapas y hamburguesas caseras, con pedidos directos por WhatsApp — el más orientado a domicilio de los cuatro.",
      },
    ],
  },
  {
    slug: "mejores-asaderos-pollo-ibague",
    citySlug: "ibague",
    categorySlug: "pollo",
    categoryLabel: "Pollo",
    title: "Los mejores asaderos de pollo en Ibagué",
    searchPhrase: "asaderos de pollo en Ibagué",
    altLabel: "Pollo asado",
    priceQuestion: "¿Cuánto cuesta el pollo asado en Ibagué?",
    priceItemPattern: "pollo|alita|broaster|pechuga|muslo",
    related: ["almuerzo-ejecutivo-economico-ibague", "mejores-salchipapas-ibague", "mejores-perros-calientes-ibague"],
    metaTitle: "Asaderos de pollo en Ibagué: precios y domicilio | Colcocina",
    metaDescription:
      "{n} asaderos de pollo en Ibagué con precios, barrio, horario, domicilio y contacto directo por WhatsApp. Sin pagos por aparecer.",
    introBefore:
      "Para elegir entre los asaderos de pollo en Ibagué conviene ver el barrio, el horario y si hay domicilio antes de salir de casa. Esta guía reúne los lugares aprobados en el ",
    introLinkText: "directorio de asaderos de Colcocina",
    introAfter:
      ", con su dirección, platos con precio y contacto directo cuando el negocio ya los publicó. Primero van los destacados y luego el resto, en orden alfabético, y abajo puedes verlos agrupados por barrio para encontrar uno cerca de ti. Todo sale de las fichas de los restaurantes; lo que no está publicado simplemente no lo mostramos. Ningún restaurante paga por aparecer aquí ni por salir mejor ubicado: lo que ves es lo que hay, sin ranking patrocinado.",
    picks: [
      {
        name: "Asadero ToliPollo",
        slug: "asadero-tolipollo-31f7",
        neighborhood: "El Jardín",
        priceLevel: "$$",
        note: "En el norte de la ciudad, un punto clásico de barrio para almuerzo familiar o para llevar — conocido por su pollo a la brasa y su pollo broaster.",
      },
      {
        name: "Coma Pollo",
        slug: "coma-pollo-c2b1",
        neighborhood: "Centro",
        priceLevel: "$$",
        note: "En el centro, con pollo asado y a la broaster, más opciones de churrasco y trucha. Buena rotación de domicilios.",
      },
      {
        name: "El Carnaval del Pollo",
        slug: "el-carnaval-del-pollo-fe39",
        neighborhood: "Mirolindo",
        priceLevel: "$$",
        note: "En Mirolindo, uno de los pocos con domicilio propio activo en esta categoría.",
      },
      {
        name: "Asadero Delipollo",
        slug: "asadero-delipollo-j8f0",
        neighborhood: "Topacio",
        priceLevel: "$",
        note: "En el barrio Topacio, con servicio para eventos familiares y banquetes además del pollo asado y broaster del día a día.",
      },
    ],
  },
  {
    slug: "tamal-tolimense-domicilio-ibague",
    citySlug: "ibague",
    categorySlug: "tamales",
    categoryLabel: "Tamales",
    title: "Dónde comprar tamal tolimense a domicilio en Ibagué",
    searchPhrase: "tamal tolimense a domicilio en Ibagué",
    altLabel: "Tamales",
    priceQuestion: "¿Cuánto cuesta un tamal tolimense en Ibagué?",
    priceItemPattern: "tamal",
    related: ["mejores-arepas-ibague", "almuerzo-ejecutivo-economico-ibague", "mejores-empanadas-ibague"],
    metaTitle: "Tamal tolimense a domicilio en Ibagué | Colcocina",
    metaDescription:
      "{n} lugares de tamal tolimense en Ibagué: cuáles hacen domicilio, precios del menú, barrio, horario y WhatsApp. Sin pagos por aparecer.",
    introBefore:
      "Si quieres pedir tamal tolimense a domicilio en Ibagué, primero conviene saber quién entrega a tu casa y quién solo vende para recoger. Esta guía reúne los lugares aprobados en el ",
    introLinkText: "directorio de tamales de Colcocina",
    introAfter:
      ", con barrio, dirección, horario, servicios (domicilio, para llevar o en el sitio) y contacto directo cuando están publicados. Los destacados aparecen primero y el resto sigue en orden alfabético; más abajo también los agrupamos por barrio. Los datos salen de las fichas de cada restaurante: si algo falta, es porque el negocio aún no lo ha registrado y preferimos dejarlo vacío antes que inventarlo. Ningún restaurante paga por aparecer aquí ni por salir mejor ubicado.",
    picks: [
      {
        name: "Tamales de la Gobernación",
        slug: "tamales-de-la-gobernacion-0443",
        neighborhood: "Jordán",
        priceLevel: "$",
        note: "En la comuna Jordán, cerca de la Gobernación del Tolima. Tamal envuelto en hoja de plátano con arroz, garbanzo, carne de cerdo y pollo, al estilo clásico de la región — domicilio disponible por Rappi.",
      },
      {
        name: "Tamales de la Pola",
        slug: "tamales-de-la-pola-w4v8",
        neighborhood: "La Pola",
        priceLevel: "$",
        note: "Un clásico del barrio La Pola en el centro, muy bien calificado, con domicilio propio.",
      },
      {
        name: "Tamales de Saldaña Don Floro",
        slug: "tamales-de-saldana-don-floro-t4k9",
        neighborhood: "La Francia",
        priceLevel: "$",
        note: "De la familia Don Floro — un tamal tolimense tradicional, documentado como uno de los clásicos de la ciudad. Reparte a domicilio.",
      },
      {
        name: "Tamales Tolimenses El Boga",
        slug: "tamales-tolimenses-el-boga-b7r2",
        neighborhood: "Gaitán",
        priceLevel: "$",
        note: "En el barrio Gaitán, por porciones. A diferencia de los otros tres, este es solo para recoger — no hace domicilios.",
      },
    ],
  },
  {
    slug: "mejores-empanadas-ibague",
    citySlug: "ibague",
    categorySlug: "empanadas",
    categoryLabel: "Empanadas",
    title: "Las mejores empanadas de Ibagué",
    searchPhrase: "empanadas en Ibagué",
    altLabel: "Empanadas",
    priceQuestion: "¿Cuánto cuestan las empanadas en Ibagué?",
    priceItemPattern: "empanada",
    related: ["mejores-arepas-ibague", "tamal-tolimense-domicilio-ibague", "mejores-perros-calientes-ibague"],
    metaTitle: "Empanadas en Ibagué: dónde comprar, por barrio | Colcocina",
    metaDescription:
      "{n} lugares de empanadas en Ibagué con barrio, dirección, horario y contacto directo por WhatsApp. Sin pagos por aparecer en la lista.",
    introBefore:
      "Para encontrar empanadas en Ibagué, esta guía reúne los lugares aprobados en el ",
    introLinkText: "directorio de empanadas de Colcocina",
    introAfter:
      ", cada uno con su barrio, dirección, horario y contacto directo cuando el negocio ya los publicó. Primero van los destacados y luego el resto, en orden alfabético, y abajo puedes verlos agrupados por barrio para encontrar uno cerca de ti. Todo sale de las fichas de los restaurantes; lo que no está publicado simplemente no lo mostramos. Ningún restaurante paga por aparecer aquí ni por salir mejor ubicado: lo que ves es lo que hay, sin ranking patrocinado.",
    picks: [
      {
        name: "Yel Cóctel",
        slug: "yel-coctel-155d",
        neighborhood: "Centro",
        priceLevel: "$",
        note: "Con más de cincuenta años en el centro de Ibagué, célebre por su avena helada acompañada de empanadas y limón — toda una costumbre entre oficinistas y abogados del sector.",
      },
      {
        name: "Empanadas Gourmet Toro Rojo",
        slug: "toro-rojo-empanadas-647c",
        neighborhood: "Macarena Baja",
        priceLevel: "$",
        note: "En Macarena Baja, con una propuesta más elaborada que el clásico piquete de esquina. Se ganó un puesto entre los favoritos locales en un ranking de El Nuevo Día.",
      },
      {
        name: "La Casa de la Empanada",
        slug: "la-casa-de-la-empanada-67a0",
        neighborhood: "Centro",
        priceLevel: "$",
        note: "Un local pequeño cerca de la Alcaldía, especializado en empanadas y otras frituras típicas como arepa de huevo y chicharrón. Solo para llevar, no tiene mesas.",
      },
      {
        name: "Empanadas Ricas",
        slug: "empanadas-ricas-q1z5",
        neighborhood: "Carrera 3 #8-04",
        priceLevel: "$",
        note: "Empanadas caseras muy bien calificadas por los propios ibaguereños, con jugos naturales de acompañamiento.",
      },
    ],
  },
  {
    slug: "mejores-arepas-ibague",
    citySlug: "ibague",
    categorySlug: "arepas",
    categoryLabel: "Arepas",
    title: "Las mejores arepas de Ibagué",
    searchPhrase: "arepas en Ibagué",
    altLabel: "Arepas",
    priceQuestion: "¿Cuánto cuestan las arepas en Ibagué?",
    priceItemPattern: "arepa",
    related: ["mejores-empanadas-ibague", "donde-desayunar-ibague", "tamal-tolimense-domicilio-ibague"],
    metaTitle: "Arepas en Ibagué: dónde comer, precios y barrios | Colcocina",
    metaDescription:
      "{n} lugares de arepas en Ibagué con precios del menú, barrio, horario y WhatsApp. Sin pagos por aparecer en la lista.",
    introBefore:
      "Si buscas arepas en Ibagué, aquí tienes los lugares aprobados en el ",
    introLinkText: "directorio de arepas de Colcocina",
    introAfter:
      ", cada uno con su barrio, dirección, horario, platos con precio y contacto directo cuando el negocio ya los publicó. Los destacados aparecen primero y el resto sigue en orden alfabético; más abajo también los agrupamos por barrio. Los datos salen de las fichas de cada restaurante: si algo falta, es porque el negocio aún no lo ha registrado y preferimos dejarlo vacío antes que inventarlo. Ningún restaurante paga por aparecer aquí ni por salir mejor ubicado.",
    picks: [
      {
        name: "Arepas Doña Estella",
        slug: "arepas-dona-estella-h6c3",
        neighborhood: "Jordán 3 Etapa",
        priceLevel: "$",
        note: "Más de 20 años de tradición familiar en el barrio Jordán — arepas 100% naturales, rellenas de pollo, carne o queso.",
      },
      {
        name: "La Carbonera Arepas",
        slug: "la-carbonera-arepas-807e",
        neighborhood: "Piedra Pintada",
        priceLevel: "$$",
        note: "Arepas de maíz asadas al carbón, rellenas de carne, pollo, chicharrón o queso. Funciona desde 2018, con muy buena calificación en Rappi, domicilios y combos familiares.",
      },
      {
        name: "Arepas Diany",
        slug: "arepas-diany-e6ff",
        neighborhood: "La Francia Parte Alta",
        priceLevel: "$",
        note: "En la parte alta de La Francia, con más de cien reseñas y buena calificación — la arepa de chocolo dulce con mantequilla y longaniza es la que más se repite en los comentarios.",
      },
      {
        name: "Arepiz",
        slug: "arepiz-9790",
        neighborhood: "Ambalá",
        priceLevel: "$$",
        note: "La opción para compartir: arepas rellenas grandes, con combinaciones que van desde pollo y champiñones hasta mariscos. También atiende eventos y catering.",
      },
    ],
  },
  {
    slug: "cafeterias-especialidad-ibague",
    citySlug: "ibague",
    categorySlug: "cafe",
    categoryLabel: "Café",
    title: "Cafeterías de especialidad en Ibagué",
    searchPhrase: "cafeterías de especialidad en Ibagué",
    altLabel: "Café",
    excludeSlugs: ["l-italiano-vu05"],
    related: ["mejores-arepas-ibague", "mejores-empanadas-ibague", "almuerzo-ejecutivo-economico-ibague"],
    metaTitle: "Cafeterías de especialidad en Ibagué: por barrio | Colcocina",
    metaDescription:
      "{n} cafeterías y cafés en Ibagué con barrio, dirección, horario y contacto directo. Sin pagos por aparecer en la lista.",
    introBefore:
      "Si buscas cafeterías de especialidad en Ibagué, esta guía reúne los lugares de café aprobados en el ",
    introLinkText: "directorio de cafés de Colcocina",
    introAfter:
      ", cada uno con su barrio, dirección, horario y contacto directo cuando el negocio ya los publicó. Primero van los destacados y luego el resto, en orden alfabético, y abajo puedes verlos agrupados por barrio para encontrar uno cerca de ti. Todo sale de las fichas de los restaurantes; lo que no está publicado simplemente no lo mostramos. Ningún restaurante paga por aparecer aquí ni por salir mejor ubicado: lo que ves es lo que hay, sin ranking patrocinado.",
    picks: [
      {
        name: "Jus'so Café",
        slug: "jusso-cafe-a246",
        neighborhood: "La Pola",
        priceLevel: "$$",
        note: "Pionera del café de especialidad en La Pola desde 2014 — café de origen del Tolima en métodos filtrados y espresso, con brunch, bowls, desayunos y terraza para tomarse su tiempo.",
      },
      {
        name: "Osmosis Kafe",
        slug: "osmosis-kafe-aba1",
        neighborhood: "Jordán",
        priceLevel: "$$",
        note: "Trabaja variedades como Bourbon Rosado y Caturra Lavado, con métodos V60, Chemex y prensa francesa. También vende café en grano de origen Ibagué-Tolima.",
      },
      {
        name: "Avellana Pastelería y Café",
        slug: "avellana-pasteleria-y-cafe-fddb",
        neighborhood: "La Macarena",
        priceLevel: "$$",
        note: "Combina café de especialidad con repostería artesanal — tortas, cheesecakes, croissants. Un emprendimiento reciente que medios locales ya mencionan entre los mejores cafés de la ciudad.",
      },
      {
        name: "Palmeto Café Galería Bar",
        slug: "palmeto-cafe-209a",
        neighborhood: "Belén-Centenario",
        priceLevel: "$$",
        note: "Cafetería-galería en el sector tradicional de Belén-Centenario, con carta sencilla de sándwiches y snacks en ambiente cultural. Punto de encuentro con buena actividad en redes.",
      },
    ],
  },
  {
    slug: "mejores-hamburguesas-ibague",
    citySlug: "ibague",
    categorySlug: "hamburguesas",
    categoryLabel: "Hamburguesas",
    title: "Las mejores hamburguesas de Ibagué",
    searchPhrase: "hamburguesas en Ibagué",
    altLabel: "Hamburguesas",
    priceQuestion: "¿Cuánto cuesta una hamburguesa en Ibagué?",
    excludeSlugs: ["mr-potato-head-6ju8"],
    related: ["mejores-perros-calientes-ibague", "mejores-salchipapas-ibague", "mejores-pizzerias-ibague"],
    metaTitle: "Mejores hamburguesas en Ibagué: precios y domicilio",
    metaDescription:
      "{n} lugares de hamburguesas en Ibagué con precios del menú, barrio, horario, domicilio y WhatsApp. Sin pagos por aparecer en la lista.",
    introBefore:
      "Para comparar hamburguesas en Ibagué antes de pedir, esta guía reúne los lugares aprobados en el ",
    introLinkText: "directorio de hamburguesas de Colcocina",
    introAfter:
      ", cada uno con su barrio, dirección, horario, platos con precio y contacto directo cuando el negocio ya los publicó. Los destacados aparecen primero y el resto sigue en orden alfabético; más abajo también los agrupamos por barrio. Los datos salen de las fichas de cada restaurante: si algo falta, es porque el negocio aún no lo ha registrado y preferimos dejarlo vacío antes que inventarlo. Ningún restaurante paga por aparecer aquí ni por salir mejor ubicado.",
    picks: [],
  },
  {
    slug: "mejores-pizzerias-ibague",
    citySlug: "ibague",
    categorySlug: "pizza",
    categoryLabel: "Pizza",
    title: "Las mejores pizzerías de Ibagué",
    searchPhrase: "pizzerías en Ibagué",
    altLabel: "Pizza",
    priceQuestion: "¿Cuánto cuesta una pizza en Ibagué?",
    priceItemPattern: "pizza|pizzeta",
    related: ["mejores-hamburguesas-ibague", "mejores-perros-calientes-ibague", "mejores-salchipapas-ibague"],
    metaTitle: "Mejores pizzerías en Ibagué: precios y barrios | Colcocina",
    metaDescription:
      "{n} lugares de pizza en Ibagué con precios del menú, barrio, horario, domicilio y WhatsApp. Sin pagos por aparecer en la lista.",
    introBefore:
      "Si buscas pizzerías en Ibagué, aquí tienes los lugares de pizza aprobados en el ",
    introLinkText: "directorio de pizza de Colcocina",
    introAfter:
      ", cada uno con su barrio, dirección, horario, servicios (domicilio, para llevar o en el sitio) y platos con precio cuando el negocio ya los publicó. Primero van los destacados y luego el resto, en orden alfabético, y abajo puedes verlos agrupados por barrio para encontrar uno cerca de ti. Todo sale de las fichas de los restaurantes; lo que no está publicado simplemente no lo mostramos. Ningún restaurante paga por aparecer aquí ni por salir mejor ubicado: lo que ves es lo que hay, sin ranking patrocinado.",
    picks: [],
  },
  {
    slug: "donde-desayunar-ibague",
    citySlug: "ibague",
    categorySlug: "desayunos",
    categoryLabel: "Desayunos",
    title: "Dónde desayunar en Ibagué",
    searchPhrase: "desayunos en Ibagué",
    altLabel: "Desayunos",
    priceQuestion: "¿Cuánto cuesta un desayuno en Ibagué?",
    priceItemPattern: "desayuno|huevo|calentado|tamal|arepa|sandwich",
    related: ["mejores-arepas-ibague", "tamal-tolimense-domicilio-ibague", "cafeterias-especialidad-ibague"],
    metaTitle: "Dónde desayunar en Ibagué: precios y domicilio | Colcocina",
    metaDescription:
      "{n} lugares para desayunar en Ibagué con precios del menú, barrio, horario, domicilio y WhatsApp. Sin pagos por aparecer en la lista.",
    introBefore:
      "Para encontrar desayunos en Ibagué sin dar vueltas, esta guía reúne los lugares aprobados en el ",
    introLinkText: "directorio de desayunos de Colcocina",
    introAfter:
      ", cada uno con su barrio, dirección, horario, servicios y platos con precio cuando el negocio ya los publicó. Los destacados aparecen primero y el resto sigue en orden alfabético; más abajo también los agrupamos por barrio. Los datos salen de las fichas de cada restaurante: si algo falta, es porque el negocio aún no lo ha registrado y preferimos dejarlo vacío antes que inventarlo. Ningún restaurante paga por aparecer aquí ni por salir mejor ubicado.",
    picks: [],
  },
];

/** Looks up a post by its own slug — used by the blog page route itself. */
export function getBlogPostBySlug(citySlug: string, slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.citySlug === citySlug && post.slug === slug);
}

/** Looks up the one post (if any) written for a given category — used by
 *  the category page to show its "related guide" link. */
export function getBlogPostByCategorySlug(
  citySlug: string,
  categorySlug: string
): BlogPost | undefined {
  return BLOG_POSTS.find(
    (post) => post.citySlug === citySlug && post.categorySlug === categorySlug
  );
}

/** The 2-3 guides listed in a post's "related" field, in that order. */
export function getRelatedPosts(post: BlogPost): BlogPost[] {
  return post.related
    .map((slug) => getBlogPostBySlug(post.citySlug, slug))
    .filter((p): p is BlogPost => p !== undefined);
}

/** Every post for a city, in the order they appear in BLOG_POSTS. */
export function getBlogPostsForCity(citySlug: string): BlogPost[] {
  return BLOG_POSTS.filter((post) => post.citySlug === citySlug);
}
