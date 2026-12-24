window.COPA = window.COPA || {};

COPA.CONFIG = {
  HOST_PIN: "2412",
  DEFAULT_ROOM: "NAVI26",
  GAS_SYNC_URL: "", // Opcional: pega aquí tu URL de Google Apps Script si luego deseas respaldo remoto
  DICE_COOLDOWN_SEC: 12,
  IMG_PATH: "assets/img/",
  EVENTS_PATH: "assets/img/eventos/",
  AUDIO_CARDS_PATH: "assets/audio/cards/",
  AUDIO_SFX_PATH: "assets/audio/sfx/",
};

COPA.CARDS = [
  { id: 1,  slug: "01_el_brazos_cortos", name: "El Brazos Cortos", phrase: "¡El Brazos Cortos!... Con su loseta en la mano, ¡usen el formato, hermano!" },
  { id: 2,  slug: "02_la_enfermera", name: "La Enfermera", phrase: "¡La Enfermera!... Con cofia y paciencia, solo hace antigüedad." },
  { id: 3,  slug: "03_el_beco", alt: "03_el_beco_el_chino", name: "El Beco, el Chino", phrase: "¡El Beco, el Chino!... Calladito en su esquina, te da jaque mate sin hablar." },
  { id: 4,  slug: "04_la_nutriologa", name: "La Nutrióloga", phrase: "¡La Nutrióloga!... Te revisa el plato: eso no se puede comer." },
  { id: 5,  slug: "05_la_no_sabo_queen", name: "La No Sabo Queen", phrase: "¡La No Sabo Queen!... Verde, rosa y altísima: ¿qué pelea, qué pelea?" },
  { id: 6,  slug: "06_la_churpiana", name: "La Churpiana", phrase: "¡La Churpiana!... Con pasaporte en mano y agenda lista: ¡Enough!" },
  { id: 7,  slug: "07_maria_con_muletas", name: "María con Muletas", phrase: "¡María con Muletas!... Cuídenla del extintor, no se vaya a quebrar el pie." },
  { id: 8,  slug: "08_benito_bodoque", name: "Benito Bodoque", phrase: "¡Benito Bodoque!... Ya no va a decir nada... hasta que digan mil quinientos." },
  { id: 9,  slug: "09_la_mina_fuetazo", name: "La Mina Fuetazo", phrase: "¡La Mina Fuetazo!... Risa de bruja y carácter: ¡ahí viene el fuetazo!" },
  { id: 10, slug: "10_el_chaneke", name: "El Chaneke", phrase: "¡El Chaneke!... ¡A no ma! Siempre lista para el chisme y los perritos." },
  { id: 11, slug: "11_el_javi_matematico", name: "El Javi Matemático", phrase: "¡El Javi Matemático!... Pide cinco minutos de silencio y saca una ecuación." },
  { id: 12, slug: "12_el_formato_60x60", alt: "12_el_formato_sesenta_por_sesenta", name: "El Formato 60×60", phrase: "¡El Formato sesenta por sesenta!... Porcelanato fino, si no cuadra no se instala." },
  { id: 13, slug: "13_el_mil_quinientos", name: "El Mil Quinientos", phrase: "¡El Mil Quinientos!... ¿Cuánto cuestas? La cifra prohibida de la familia." },
  { id: 14, slug: "14_el_bano_equivocado", name: "El Baño Equivocado", phrase: "¡El Baño Equivocado!... Entró con fe intacta, y salió pidiendo perdón." },
  { id: 15, slug: "15_el_auto_en_neutral", name: "El Auto en Neutral", phrase: "¡El Auto en Neutral!... Ponle el freno de mano o corre el suegro." },
  { id: 16, slug: "16_la_lata_de_pintura", name: "La Lata de Pintura", phrase: "¡La Lata de Pintura!... Iba por la brocha y terminó bañada en vinílica." },
  { id: 17, slug: "17_el_extintor", name: "El Extintor", phrase: "¡El Extintor!... Rebote doble en pleno viaje familiar." },
  { id: 18, slug: "18_el_pasaporte", name: "El Pasaporte", phrase: "¡El Pasaporte!... Corriendo por Frankfurt para no perder el vuelo." },
  { id: 19, slug: "19_selim_dramatico", name: "Selim Dramático", phrase: "¡Selim Dramático!... Diez años de drama y la patita deschavetada." },
  { id: 20, slug: "20_nala_cohete", name: "Nala Cohete", phrase: "¡Nala Cohete!... Brinca más alto que el árbol de Navidad." },
  { id: 21, slug: "21_rutila_loca", name: "Rutila Loca", phrase: "¡Rutila Loca!... La más chiquita y la que arma más relajo." },
  { id: 22, slug: "22_pinky_viejita", name: "Pinky Viejita", phrase: "¡Pinky Viejita!... Reina consentida de la casa." },
  { id: 23, slug: "23_el_brujo_del_limon", name: "El Brujo del Limón", phrase: "¡El Brujo del Limón!... En Chapultepec le voló el limón y salió corriendo." },
  { id: 24, slug: "24_el_mono_de_boda", name: "El Moño de Boda", phrase: "¡El Moño de Boda!... Dijo que lo ganaba fácil y cumplió." },
  { id: 25, slug: "25_la_ensalada_pisada", name: "La Ensalada Pisada", phrase: "¡La Ensalada Pisada!... Le quitaron lo de encima y nadie notó la diferencia." },
  { id: 26, slug: "26_las_pepitas", name: "Las Pepitas", phrase: "¡Las Pepitas!... Con todo y cáscara para agarrar fibra." },
  { id: 27, slug: "27_el_chabelo", name: "El Chabelo", phrase: "¡El Chabelo!... ¡Yo lo agarro a golpes, cuate!" },
  { id: 28, slug: "28_el_gallinazo", name: "El Gallinazo", phrase: "¡El Gallinazo!... Al suelo todos que empezó el baile." },
  { id: 29, slug: "29_la_cero_sal", name: "La Cero Sal", phrase: "¡La Cero Sal!... Ni un granito toca su plato." },
  { id: 30, slug: "30_el_mezcalito", name: "El Mezcalito", phrase: "¡El Mezcalito!... Para todo mal mezcal, y si te faltan frijoles también." },
  { id: 31, slug: "31_el_tecojote", name: "El Tecojote", phrase: "¡El Tecojote!... Palabra secreta que sabe a ponche caliente." },
  { id: 32, slug: "32_el_jijiripi", name: "El Jijiripi", phrase: "¡El Jijiripi!... Nadie sabe qué significa, pero da risa." },
  { id: 33, slug: "33_el_cafecito", name: "El Cafecito", phrase: "¡El Cafecito!... Indispensable para aguantar hasta el brindis." },
  { id: 34, slug: "34_las_cinco_vueltas", name: "Las Cinco Vueltas", phrase: "¡Las Cinco Vueltas!... Alrededor de la mesa hasta perder el norte." },
  { id: 35, slug: "35_el_ajedrez", name: "El Ajedrez", phrase: "¡El Ajedrez!... Pura estrategia silenciosa en la mesa." },
  { id: 36, slug: "36_las_tlayudas", name: "Las Tlayudas", phrase: "¡Las Tlayudas!... Directo desde Oaxaca con buen asiento." },
  { id: 37, slug: "37_huatulco", name: "Huatulco", phrase: "¡Huatulco!... Sol, playa y drama en el viaje familiar." },
  { id: 38, slug: "38_el_ponche", name: "El Ponche", phrase: "¡El Ponche!... Con piquete o sin piquete, pero bien calientito." },
  { id: 39, slug: "39_el_pavo_seco", name: "El Pavo Seco", phrase: "¡El Pavo Seco!... Échale gravy para que pase sin atorarse." },
  { id: 40, slug: "40_el_recalentado", name: "El Recalentado", phrase: "¡El Recalentado!... El verdadero motivo de la Navidad." },
  { id: 41, slug: "41_los_romeritos", name: "Los Romeritos", phrase: "¡Los Romeritos!... O los amas o los dejas en la orilla." },
  { id: 42, slug: "42_el_bacalao", name: "El Bacalao", phrase: "¡El Bacalao!... Con aceitunas, chilitos y bolillo caliente." },
  { id: 43, slug: "43_la_pinata", name: "La Piñata", phrase: "¡La Piñata!... Dale, dale, dale y cuidado con el palo." },
  { id: 44, slug: "44_el_brindis", name: "El Brindis", phrase: "¡El Brindis!... ¡Salud por la familia y que siga el juego!" },
  { id: 45, slug: "45_la_nochebuena", name: "La Nochebuena", phrase: "¡La Nochebuena!... Flor roja que anuncia la cena." },
  { id: 46, slug: "46_el_tupper_perdido", name: "El Tupper Perdido", phrase: "¡El Tupper Perdido!... Sale lleno y nunca vuelve a su casa." },
  { id: 47, slug: "47_el_intercambio", name: "El Intercambio", phrase: "¡El Intercambio!... Sonrisa fingida cuando te tocan calcetines." },
  { id: 48, slug: "48_el_aguinaldo", name: "El Aguinaldo", phrase: "¡El Aguinaldo!... Llegó el lunes y el martes ya voló." },
  { id: 49, slug: "49_la_posada", name: "La Posada", phrase: "¡La Posada!... En el nombre del cielo... ¡ábranle que hace frío!" },
  { id: 50, slug: "50_las_doce_uvas", name: "Las Doce Uvas", phrase: "¡Las Doce Uvas!... Doce deseos que se olvidan en enero." },
  { id: 51, slug: "51_el_suegro_grunon", name: "El Suegro Gruñón", phrase: "¡El Suegro Gruñón!... Ponle atención o se enoja en el acto." },
  { id: 52, slug: "52_la_suegra_cristal", name: "La Suegra Cristal", phrase: "¡La Suegra Cristal!... Trátenla con cuidado de museo." },
  { id: 53, slug: "53_la_sobremesa", name: "La Sobremesa", phrase: "¡La Sobremesa!... Donde salen los mejores chismes del año." },
  { id: 54, slug: "54_el_maracuya", name: "El Maracuyá", phrase: "¡El Maracuyá!... Dulce, ácido y muy de la familia." },
];

COPA.PLAYERS_CATALOG = [
  { id: "p01", cardId: 1,  name: "El Brazos Cortos", short: "BC", locked: false },
  { id: "p02", cardId: 2,  name: "La Enfermera", short: "EN", locked: false },
  { id: "p03", cardId: 3,  name: "El Beco", short: "BE", locked: false },
  { id: "p04", cardId: 4,  name: "La Nutrióloga", short: "NU", locked: false },
  { id: "p05", cardId: 5,  name: "La No Sabo Queen", short: "NS", locked: false },
  { id: 6 === 6 ? "p06" : "p06", cardId: 6, name: "Ariana (Churpiana)", short: "AR", locked: false },
  { id: "p07", cardId: 7,  name: "María con Muletas", short: "MA", locked: false },
  { id: "p08", cardId: 8,  name: "Benito Bodoque", short: "BB", locked: false },
  { id: "p09", cardId: 9,  name: "Mina (Fuetazo)", short: "MI", locked: false },
  { id: "p10", cardId: 10, name: "Eli (El Chaneke)", short: "EL", locked: false },
  { id: "p11", cardId: 11, name: "Javier", short: "JA", locked: true },
];

COPA.EVENTS = {
  escalera:    { img: "evt_escalera.webp",     badge: "🪜 ESCALERA",     title: "¡Sube como espuma!" },
  serpiente:   { img: "evt_serpiente.webp",    badge: "🐍 SERPIENTE",    title: "¡Resbalón navideño!" },
  pisoton:     { img: "evt_pisoton.webp",      badge: "👟 PISOTÓN",      title: "¡Quítate que ahí te voy!" },
  piso_roto:   { img: "evt_piso_roto.webp",    badge: "💥 PISO ROTO",    title: "¡Faltó formato 60×60!" },
  chascarrillo:{ img: "evt_chascarrillo.webp", badge: "😂 CHASCARRILLO", title: "Hora del chisme familiar" },
  reto:        { img: "evt_reto.webp",         badge: "🔥 RETO EXPRÉS",  title: "¡Cumple o tómate un mezcal!" },
  quiz:        { img: "evt_quiz.webp",         badge: "🧠 QUIZ FAMILIAR",title: "Pregunta de Nochebuena" },
  mezcal:      { img: "evt_mezcal.webp",       badge: "🥃 MEZCALITO",    title: "¡Salud para toda la mesa!" },
  campeon:     { img: "evt_campeon.webp",      badge: "👑 CAMPEÓN",      title: "¡Llegó a la meta!" },
};

COPA.CONTENT = {
  chascarrillos: [
    "Cuenta en 20 segundos tu mejor recuerdo del viaje a Oaxaca y Huatulco.",
    "Confiesa cuál ha sido el peor regalo de intercambio que te ha tocado.",
    "Di quién de la mesa siempre se lleva los tuppers y nunca los devuelve.",
    "Imita por 5 segundos a la persona sentada a tu izquierda.",
    "Narra el momento más dramático que recuerdes en un viaje familiar.",
    "Di una cosa por la que estés agradecido con la familia este 2026.",
  ],
  retos: [
    "Baila 10 segundos de 'El Gallinazo' o cede 1 casilla.",
    "Haz un brindis rimado mencionando a Selim, Nala o Rutila.",
    "Di 'El Jijiripi toma ponche con tecojote' tres veces rápido sin trabarte.",
    "Nombra 5 platillos navideños en 7 segundos.",
    "Canta el coro de 'Los peces en el río' con voz dramática.",
    "Choca los cinco con toda la mesa en menos de 10 segundos.",
  ],
  quizzes: [
    { q: "¿Cuál es la cifra prohibida que hace hablar hasta al más callado?", a: "Mil quinientos ($1,500)" },
    { q: "¿Qué medida exacta exige el formato de loseta de la familia?", a: "60 × 60" },
    { q: "¿Cuál de las tres perritas chihuahua nació en 2026?", a: "Rutila" },
    { q: "¿Qué ciudad europea vio correr por el aeropuerto con pasaporte en mano?", a: "Frankfurt" },
    { q: "¿Qué fruta lleva la carta número 54 de nuestra Lotería?", a: "El Maracuyá" },
    { q: "¿Cuántas casillas tiene un tablero de 8 × 8?", a: "64 casillas" },
  ],
  impostorWords: [
    "Tlayudas", "Huatulco", "Mezcal", "Formato 60×60", "Romeritos",
    "Ponche", "Piñata", "Bacalao", "Recalentado", "Tupper Perdido",
    "Extintor", "Aguinaldo", "Selim", "Nala", "Rutila",
    "El Gallinazo", "Cafecito", "Doce Uvas", "Pavo Seco", "Posada",
    "Ajedrez", "Mil Quinientos", "Frankfurt", "Maracuyá",
  ],
};

COPA.pad2 = (n) => String(n).padStart(2, "0");

COPA.getCardById = (id) => COPA.CARDS.find((c) => c.id === Number(id)) || COPA.CARDS[0];

COPA.imgFallbackSvg = (label) => {
  const safe = String(label || "🎴").slice(0, 18);
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 240">
      <rect width="180" height="240" rx="14" fill="#18261f"/>
      <rect x="8" y="8" width="164" height="224" rx="10" fill="none" stroke="#f5c542" stroke-width="3"/>
      <text x="90" y="110" text-anchor="middle" font-size="42">🎄</text>
      <text x="90" y="158" text-anchor="middle" fill="#f5c542" font-family="sans-serif" font-weight="bold" font-size="14">${safe}</text>
    </svg>`
  )}`;
};

COPA.handleCardImgError = (imgEl, cardId) => {
  const card = COPA.getCardById(cardId);
  const step = Number(imgEl.dataset.fb || 0);
  const candidates = [];
  if (card.alt) candidates.push(`${COPA.CONFIG.IMG_PATH}${card.alt}.webp`);
  candidates.push(`${COPA.CONFIG.IMG_PATH}${COPA.pad2(card.id)}.webp`);
  if (step < candidates.length) {
    imgEl.dataset.fb = String(step + 1);
    imgEl.src = candidates[step];
  } else {
    imgEl.onerror = null;
    imgEl.src = COPA.imgFallbackSvg(card.name);
  }
};

COPA.cardImgSrc = (cardId) => {
  const card = COPA.getCardById(cardId);
  return `${COPA.CONFIG.IMG_PATH}${card.slug}.webp`;
};
