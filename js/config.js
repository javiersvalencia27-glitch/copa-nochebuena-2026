window.COPA = window.COPA || {};

COPA.CONFIG = {
  ASSET_VER: "2026_31",
  HOST_PIN: "2412",
  DEFAULT_ROOM: "NAVI26",
  BOARD_SIZE: 36, // 6x6 rápido para 11 jugadores
  UNLOCK_CODES: {
    serpientes: "2222",
    impostor: "3333",
    secretos: "4444",
  },
  DICE_COOLDOWN_SEC: 6,
  GAS_SYNC_URL: "",
  IMG_PATH: "assets/img/",
  BONUS_IMG_PATH: "assets/img/bonus31/",
  EVENTS_PATH: "assets/img/eventos/",
  AUDIO_CARDS_PATH: "assets/audio/cards/",
  AUDIO_CARDS_TURBO_PATH: "assets/audio/cards_turbo/",
  AUDIO_BONUS_PATH: "assets/audio/bonus31/",
  AUDIO_EVENTS_PATH: "assets/audio/eventos/",
  AUDIO_SFX_PATH: "assets/audio/sfx/",
};

COPA.CARDS = [
  { id: 1,  slug: "01_el_brazos_cortos", name: "El Brazos Cortos", phrase: "¡El Brazos Cortos!... Con su loseta en la mano, ¡usen el formato, hermano!" },
  { id: 2,  slug: "02_la_enfermera", name: "La Enfermera", phrase: "¡La Enfermera!... Con cofia y paciencia, solo hace antigüedad." },
  { id: 3,  slug: "03_el_beco_chino", name: "El Beco, el Chino", phrase: "¡El Beco, el Chino!... Calladito en su esquina, te da jaque mate sin hablar." },
  { id: 4,  slug: "04_la_nutriologa", name: "La Nutrióloga", phrase: "¡La Nutrióloga!... Te revisa el plato: eso no se puede comer." },
  { id: 5,  slug: "05_la_no_sabo_queen", name: "La No Sabo Queen", phrase: "¡La No Sabo Queen!... Rosa, azul y altísima: ¿qué pelea, qué pelea?" },
  { id: 6,  slug: "06_la_churpiana", name: "La Churpiana", phrase: "¡La Churpiana!... Con pasaporte en mano y agenda lista: ¡Enough!" },
  { id: 7,  slug: "07_maria_con_muletas", name: "Susana con Muletas", phrase: "¡Susana con Muletas!... Cuídenla del extintor, no se vaya a quebrar el pie." },
  { id: 8,  slug: "08_benito_bodoque", name: "Benito Bodoque", phrase: "¡Benito Bodoque!... Ya no va a decir nada... hasta que digan mil quinientos." },
  { id: 9,  slug: "09_la_mina_fuetazo", name: "La Mina Fuetazo", phrase: "¡La Mina Fuetazo!... Risa de bruja y carácter: ¡ahí viene el fuetazo!" },
  { id: 10, slug: "10_el_chaneke", name: "El Chaneke", phrase: "¡El Chaneke!... ¡A no ma! Siempre lista para el chisme y los perritos." },
  { id: 11, slug: "11_el_javi_matematico", name: "El Javi Matemático", phrase: "¡El Javi Matemático!... Pide cinco minutos de silencio y saca una ecuación." },
  { id: 12, slug: "12_el_formato_60x60", name: "El Formato 60×60", phrase: "¡El Formato sesenta por sesenta!... Porcelanato fino, si no cuadra no se instala." },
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
  { id: 34, slug: "34_las_5_vueltas", name: "Las 5 Vueltas", phrase: "¡Las Cinco Vueltas!... Alrededor de la mesa hasta perder el norte." },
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

COPA.BONUS_31 = [
  { id: 55, bonusKey: "b01", slug: "b01", name: "El Riñón de Repuesto", phrase: "¡El riñón de repuesto! ¡Sobra actitud!" },
  { id: 56, bonusKey: "b02", slug: "b02", name: "Antigüedad del IMSS", phrase: "¡Antigüedad del IMSS! ¡Pensión moral!" },
  { id: 57, bonusKey: "b03", slug: "b03", name: "Las Dos Vitrinas", phrase: "¡Las dos vitrinas! ¡Nadie sabe pa' qué!" },
  { id: 58, bonusKey: "b04", slug: "b04", name: "El Palo de Brasil", phrase: "¡El palo de Brasil! ¡Sagrado y con luces!" },
  { id: 59, bonusKey: "b05", slug: "b05", name: "Toro o Tesoro", phrase: "¡Toro o tesoro! ¡Tú dile que sí!" },
  { id: 60, bonusKey: "b06", slug: "b06", name: "El Tinte Rebelde", phrase: "¡El tinte rebelde! ¡Mayo contra la brocha!" },
  { id: 61, bonusKey: "b07", slug: "b07", name: "Las Rodillas Chuecas", phrase: "¡Rodillas chuecas! ¡Curva peligrosa!" },
  { id: 62, bonusKey: "b08", slug: "b08", name: "Las Carnitas de Mayo", phrase: "¡Las carnitas de Mayo! ¡Maciza y cuerito!" },
  { id: 63, bonusKey: "b09", slug: "b09", name: "El Licuado Fit", phrase: "¡El licuado fit! ¡Proteína y mezcal!" },
  { id: 64, bonusKey: "b10", slug: "b10", name: "El Refri Vacío", phrase: "¡El refri vacío! ¡Puro eco adentro!" },
  { id: 65, bonusKey: "b11", slug: "b11", name: "La Favorita del Tío Efrén", phrase: "¡La favorita del tío Efrén! ¡Sin disimulo!" },
  { id: 66, bonusKey: "b12", slug: "b12", name: "Tacos de San Felipe", phrase: "¡Tacos de San Felipe! ¡Doble tortilla!" },
  { id: 67, bonusKey: "b13", slug: "b13", name: "Lentes de Milhouse", phrase: "¡Lentes de Milhouse! ¡Aumento pa'l chisme!" },
  { id: 68, bonusKey: "b14", slug: "b14", name: "Beco en su Galaxia", phrase: "¡Beco en su galaxia! ¡Mundo apagado!" },
  { id: 69, bonusKey: "b15", slug: "b15", name: "Panqué Taco Peludo", phrase: "¡Panqué taco peludo! ¡Gordito y feliz!" },
  { id: 70, bonusKey: "b16", slug: "b16", name: "Alta Sociedad de Bolsillo", phrase: "¡Alta sociedad! ¡Copa llena, bolsa vacía!" },
  { id: 71, bonusKey: "b17", slug: "b17", name: "Monólogo sin Freno", phrase: "¡Monólogo sin freno! ¡Mina no respira!" },
  { id: 72, bonusKey: "b18", slug: "b18", name: "Pelea sin Subtítulos", phrase: "¡Pelea sin subtítulos! ¡Nadie le entiende!" },
  { id: 73, bonusKey: "b19", slug: "b19", name: "Palabra Prima", phrase: "¡Palabra prima! ¡Cuidado con el impostor!" },
  { id: 74, bonusKey: "b20", slug: "b20", name: "100 Mexicanos Dijeron", phrase: "¡Cien mexicanos dijeron! ¡Dale al botón!" },
  { id: 75, bonusKey: "b21", slug: "b21", name: "¿Quién Quiere Ser Millonario?", phrase: "¡Millonario! ¡Última palabra!" },
  { id: 76, bonusKey: "b22", slug: "b22", name: "El Mezcalímetro", phrase: "¡El mezcalímetro! ¡Sube la temperatura!" },
  { id: 77, bonusKey: "b23", slug: "b23", name: "La Maleta Viajera", phrase: "¡La maleta viajera! ¡A correr la cuadra!" },
  { id: 78, bonusKey: "b24", slug: "b24", name: "Calzones de la Suerte", phrase: "¡Calzones de la suerte! ¡Rojo o amarillo!" },
  { id: 79, bonusKey: "b25", slug: "b25", name: "Las 12 Campanadas", phrase: "¡Las doce campanadas! ¡Feliz Año Nuevo!" },
  { id: 80, bonusKey: "b26", slug: "b26", name: "Recalentado Sagrado", phrase: "¡Recalentado sagrado! ¡Pasa el plato!" },
  { id: 81, bonusKey: "b27", slug: "b27", name: "Javi y Eli Chanekes", phrase: "¡Javi y Eli chanekes! ¡Dueños de la copa!" },
];

COPA.ALL_CARDS = [...COPA.CARDS, ...COPA.BONUS_31];

COPA.PLAYERS_CATALOG = [
  { id: "p01", cardId: 1,  name: "Mayo (Brazos Cortos)", short: "MA", locked: false },
  { id: "p02", cardId: 2,  name: "La Enfermera", short: "EN", locked: false },
  { id: "p03", cardId: 3,  name: "Víctor (El Beco)", short: "BE", locked: false },
  { id: "p04", cardId: 4,  name: "La Nutrióloga", short: "NU", locked: false },
  { id: "p05", cardId: 5,  name: "La No Sabo Queen", short: "NS", locked: false },
  { id: "p06", cardId: 6,  name: "Ariana (Churpiana)", short: "AR", locked: false },
  { id: "p07", cardId: 7,  name: "Susana (Muletas)", short: "SU", locked: false },
  { id: "p08", cardId: 8,  name: "Lalo (Benito Bodoque)", short: "LA", locked: false },
  { id: "p09", cardId: 9,  name: "Mirna (Fuetazo)", short: "MI", locked: false },
  { id: "p10", cardId: 10, name: "Eli (El Chaneke)", short: "EL", locked: false },
  { id: "p11", cardId: 11, name: "Javier", short: "JA", locked: true },
];

COPA.EVENTS = {
  escalera:     { img: "evt_escalera",     badge: "🪜 ESCALERA",      title: "¡Sube como espuma!" },
  serpiente:    { img: "evt_serpiente",    badge: "🐍 SERPIENTE",     title: "¡Resbalón navideño!" },
  pisoton:      { img: "evt_pisoton",      badge: "👟 PISOTÓN",       title: "¡Quítate que ahí te voy!" },
  piso_roto:    { img: "evt_piso_roto",    badge: "💥 PISO ROTO",     title: "¡Faltó formato 60×60!" },
  chascarrillo: { img: "evt_chascarrillo", badge: "😂 CHASCARRILLO",  title: "Hora del chisme familiar" },
  reto:         { img: "evt_reto",         badge: "🔥 RETO EXPRÉS",   title: "¡Cumple o tómate un mezcal!" },
  quiz:         { img: "evt_quiz",         badge: "🧠 QUIZ FAMILIAR", title: "Pregunta de Nochebuena" },
  mezcal:       { img: "evt_mezcal",       badge: "🥃 MEZCALITO",     title: "¡Salud para toda la mesa!" },
  campeon:      { img: "evt_campeon",      badge: "👑 CAMPEÓN",       title: "¡Llegó a la meta!" },
};

COPA.CONTENT = {
  chascarrillos: [
    "Dato familiar: en esta cena navideña vamos a tener a un dinosaurio y a Woody en la misma mesa.",
    "Broma interna: Mayo tiene sus brazos cortos, el suegro es gruñón si no lo escuchan y la suegra tiene huesos de cristal.",
    "Confiesa en 15 segundos quién de la mesa siempre pregunta: '¿Quién te cortó o pintó tu cabello?'",
    "Cuenta rápido cómo fue que alguien dijo '¡¿Quéee peleaaaan?!' y se armó el drama.",
    "Di quién de la familia se va a quedar dormido primero hoy (¿será Lalo otra vez?).",
    "Menciona el momento más chistoso del viaje a Huatulco y Oaxaca.",
  ],
  retos: [
    "Baila 10 segundos de 'El Gallinazo' frente a todos.",
    "Si no tomas un mini trago de mezcal, retrocedes 2 casillas.",
    "Da 5 vueltas completas alrededor de la mesa.",
    "Reto de miradas con la persona de enfrente: ¡quien se ría primero pierde!",
    "Da vueltas hasta marearte un poquito (con trago de mezcal).",
    "Camina por la sala imitando a Selim con su patita deschavetada.",
    "Haz una llamada falsa a alguien de tus contactos y pídele un consejo navideño.",
    "Canta un pedacito de una canción de Dani Flow sin reírte.",
  ],
  quizzes: [
    { q: "¿Cuánto cuestas?", a: "$1,500 (Mil quinientos)" },
    { q: "¿Quién de la familia no come nada de sal?", a: "Ariana" },
    { q: "¿Quién de la familia es el más seri@?", a: "Chino (Víctor)" },
    { q: "¿Cuál fue el primer viaje en familia?", a: "Acapulco" },
    { q: "¿Quién es el primero en caer dormido en la mesa?", a: "Lalo" },
    { q: "¿Qué similitud hay entre Susi y Selim?", a: "Siempre andan con una patita deschavetada" },
    { q: "¿Qué medida exacta exige el formato de porcelanato?", a: "60 × 60" },
  ],
  impostorWords: [
    "Encajoso", "Sarcasmo", "Nala", "Selim", "Pinky",
    "¿Qué pelea?", "Huatulco", "1500", "Cafecito", "Innombrables",
    "Tecojote", "Jijiripi", "Nico Hülkenberg", "Tacos", "Carnita asada",
    "Ripinga", "Tuano", "Tlayudas", "Formato 60×60", "Fuetazo",
    "Maracuyá", "El Gallinazo", "Pasaporte", "Extintor",
  ],
  // 30 pares para el modo Impostor Palabra Prima (Inocentes vs. Impostor)
  impostorCousinPairs: [
    ["Huatulco", "Acapulco"],
    ["Tlayudas", "Tacos"],
    ["Mezcal", "Tequila"],
    ["Ponche", "Cafecito"],
    ["Romeritos", "Bacalao"],
    ["Pavo seco", "Pierna navideña"],
    ["Piñata", "Posada"],
    ["Doce uvas", "Brindis"],
    ["Selim", "Nala"],
    ["Rutila", "Pinky"],
    ["Panqué", "Selim"],
    ["Extintor", "Muletas"],
    ["Pasaporte", "Maleta"],
    ["Ajedrez", "Lotería"],
    ["Carnitas", "Carnita asada"],
    ["El Gallinazo", "Payaso de Rodeo"],
    ["Aguinaldo", "Intercambio"],
    ["Tupper perdido", "Recalentado"],
    ["Formato 60×60", "Porcelanato"],
    ["Lentes de Milhouse", "Audífonos"],
    ["Dos vitrinas", "Refri vacío"],
    ["Palo de Brasil", "Nochebuena"],
    ["Brujo del limón", "Chabelo"],
    ["Pepitas", "Cacahuates"],
    ["Maracuyá", "Tecojote"],
    ["Ensalada pisada", "Ensalada de manzana"],
    ["Baño equivocado", "Auto en neutral"],
    ["Tacos de San Felipe", "Tacos al pastor"],
    ["Calzones rojos", "Calzones amarillos"],
    ["Sobremesa", "Chisme familiar"],
  ],
  mostLikely: [
    "¿Quién es más probable que se tome una cerveza primero?",
    "¿Quién es más probable que regañe a Lalo?",
    "¿Quién es más probable que azote las puertas?",
    "¿Quién es más probable que diga cosas sin sentido?",
    "¿Quién es más probable que diga groserías a los demás?",
    "¿Quién es más probable que sonría o muestre euforia por todo?",
    "¿Quién es más probable que se duerma en la mesa?",
    "¿Quién es más probable que se haga viral en TikTok por accidente?",
    "¿Quién es más probable que se ría en un momento súper serio o incómodo?",
    "¿Quién es más probable que hable solo en voz alta mientras hace sus cosas?",
    "¿Quién es más probable que tire algo en la mesa?",
    "¿Quién es más probable que grite de alegría?",
    "¿Quién es más probable que sea el más enojón?",
    "¿Quién es más probable que sea interrumpido todo el tiempo?",
    "¿Quién es más probable que se ría como bruja?",
    "¿Quién es más probable que no se bañe en el día?",
    "¿Quién es más probable que mande a la chinita poblana a todos?",
    "¿Quién es más probable que se coma la comida de otros?",
    "¿Quién es más probable que se duerma en cualquier lado?",
  ],
  vaultSecrets: [
    { cat: "🤫 Confesión", author: "Lalo", playerId: "p08", text: "Un día entré al baño de damas por error." },
    { cat: "🎯 Propósito fallido", author: "Lalo", playerId: "p08", text: "Propósito que ni intenté este año: bajar de peso." },
    { cat: "🤪 Manía secreta", author: "Lalo", playerId: "p08", text: "Mi manía secreta es comerme las uñas." },

    { cat: "🤫 Confesión", author: "Javier", playerId: "p11", text: "Una vez dejé el automóvil en neutral y atropellé a mi suegro." },
    { cat: "🎯 Propósito fallido", author: "Javier", playerId: "p11", text: "Propósito que nunca cumplí este año: estudiar otro idioma de programación." },
    { cat: "🤪 Manía secreta", author: "Javier", playerId: "p11", text: "Mi gusto culposo es comerme las pepitas con todo y cáscara." },
    { cat: "🎉 Anécdota", author: "Javier", playerId: "p11", text: "En el último viaje familiar casi termino odiando a todos." },

    { cat: "🤫 Confesión", author: "Giovanna", playerId: "", text: "Casi nadie lo sabe, pero no me gustan los abrazos." },
    { cat: "🎯 Propósito fallido", author: "Giovanna", playerId: "", text: "Propósito que no cumplí este año: vender mi casa." },
    { cat: "🤪 Manía secreta", author: "Giovanna", playerId: "", text: "Mi manía secreta es tender la ropa ordenada por tamaño." },
    { cat: "🎉 Anécdota", author: "Giovanna", playerId: "", text: "Anécdota de fiesta: que me puse borracha jiji." },

    { cat: "🤫 Confesión", author: "Mayo", playerId: "p01", text: "Cuando ya nos despedíamos de nuestra estancia, mi chino se lanzó a la alberca y ni me di cuenta." },
    { cat: "🎯 Propósito fallido", author: "Mayo", playerId: "p01", text: "Propósito que nunca cumplí: hacer ejercicio ininterrumpido." },
    { cat: "🤪 Manía secreta", author: "Mayo", playerId: "p01", text: "Mi manía secreta es tronar mi esternón." },
    { cat: "🎉 Anécdota", author: "Mayo", playerId: "p01", text: "Cuando gané el moño de boda de mi hermano estaba seguro de ganarlo sin problema… y así fue." },

    { cat: "🤫 Confesión", author: "Víctor (Chino)", playerId: "p03", text: "Sé imitar al Chabelo diciendo 'yo lo agarro a golpes', escribo poemas a veces y tengo una canción de secundaria que nadie en la familia ha escuchado." },
    { cat: "🎯 Propósito fallido", author: "Víctor (Chino)", playerId: "p03", text: "Propósito fallido: estudiar para los exámenes de verdad en lugar de memorizar todo." },
    { cat: "🤪 Manía secreta", author: "Víctor (Chino)", playerId: "p03", text: "Analizo en exceso cualquier objeto en miniatura y mi gusto culposo son los animes de romance." },
    { cat: "🎉 Anécdota de fiesta", author: "Víctor (Chino)", playerId: "p03", text: "En secundaria fui a la fiesta de una amiga que me quería ligar, pero yo solo fui a comer pozole y ver videos; capté las indirectas 1 año después." },
    { cat: "🎉 Anécdota de viaje", author: "Víctor (Chino)", playerId: "p03", text: "En Chapultepec le aventamos un limón a un brujo haciendo rituales, se espantó, se cayó y salimos corriendo." },

    { cat: "🤫 Confesión", author: "Mirna", playerId: "p09", text: "Estaba pintando y en lugar de agarrar la brocha moví la lata de pintura y me la tiré en la cabeza." },
    { cat: "🎯 Propósito fallido", author: "Mirna", playerId: "p09", text: "Propósito que nunca cumplí: poner mi casa en regla." },
    { cat: "🤪 Manía secreta", author: "Mirna", playerId: "p09", text: "Bailar cuando hago limpieza… y después ya no hacer nada." },
    { cat: "🎉 Anécdota navideña", author: "Mirna", playerId: "p09", text: "Una Navidad dejé las ensaladas en el piso del carro, mi hijo pequeño las pisó, solo quité lo de encima y así nos las comimos toda la familia." },

    { cat: "🤫 Confesión", author: "Susana", playerId: "p07", text: "Haciendo la primera comunión ya grande, al estornudar se me salió el moco justo al recibir la hostia y nadie lo supo." },
    { cat: "🎯 Propósito fallido", author: "Susana", playerId: "p07", text: "Propósito que no cumplí este año: tomar clases de inglés." },
    { cat: "🤪 Manía secreta", author: "Susana", playerId: "p07", text: "Mi gusto culposo / manía secreta es bailar en secreto." },
    { cat: "🎉 Anécdota de viaje", author: "Susana", playerId: "p07", text: "En un viaje muy creída que podía cargar mucho, me ganó el peso, caí, al levantarme reboté con el extintor y volví a caer mientras todos solo se reían." },

    { cat: "🤫 Confesión", author: "Ariana", playerId: "p06", text: "Tengo una relación tóxica con los horarios: armo agendas milimétricas para todo y aun así me pierdo en mis propios tiempos." },
    { cat: "🎯 Propósito fallido", author: "Ariana", playerId: "p06", text: "Propósito fallido: aprender a cocinar algo más elaborado (y no, ni lo intenté)." },
    { cat: "🤪 Manía secreta", author: "Ariana", playerId: "p06", text: "Mi manía secreta es ponerme perfume para dormir." },
    { cat: "🎉 Anécdota de viaje", author: "Ariana", playerId: "p06", text: "En Frankfurt casi pierdo el vuelo a Milán y me tocó correr con la maleta de mano como en carrera de obstáculos." },

    { cat: "🤫 Confesión", author: "Eli", playerId: "p10", text: "Confesión directa y sin filtros: soy bien pedorra." },
    { cat: "🎯 Propósito fallido", author: "Eli", playerId: "p10", text: "Propósito que nunca cumplí (y ni intenté): no enojarme." },
    { cat: "🤪 Manía secreta", author: "Eli", playerId: "p10", text: "Mi manía secreta más rara es olerle las patas a mis perros." },
    { cat: "🎉 Anécdota navideña", author: "Eli", playerId: "p10", text: "Una vez pasé el 25 de diciembre en urgencias." },
  ],
};

COPA.assetVerQuery = () => (COPA.CONFIG.ASSET_VER ? `?v=${COPA.CONFIG.ASSET_VER}` : "");
COPA.pad2 = (n) => String(n).padStart(2, "0");
COPA.getCardById = (id) => COPA.ALL_CARDS.find((c) => c.id === Number(id)) || COPA.CARDS[0];
COPA.getDeckCards = (deckMode) => (deckMode === "bonus31" ? COPA.ALL_CARDS : COPA.CARDS);
COPA.cardCode = (cardOrId) => {
  const card = typeof cardOrId === "object" ? cardOrId : COPA.getCardById(cardOrId);
  return card && card.bonusKey ? card.bonusKey.toUpperCase() : `#${COPA.pad2(card ? card.id : cardOrId)}`;
};

COPA.imgFallbackSvg = (label) => {
  const safe = String(label || "🎴").slice(0, 18);
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 240">
      <rect width="180" height="240" rx="14" fill="#211530"/>
      <rect x="8" y="8" width="164" height="224" rx="10" fill="none" stroke="#ffca3a" stroke-width="3"/>
      <text x="90" y="108" text-anchor="middle" font-size="42">🎄</text>
      <text x="90" y="158" text-anchor="middle" fill="#ffca3a" font-family="sans-serif" font-weight="bold" font-size="14">${safe}</text>
    </svg>`
  )}`;
};

COPA.cardImgSrc = (cardId) => {
  const card = COPA.getCardById(cardId);
  const v = COPA.assetVerQuery();
  if (card.bonusKey) return `${COPA.CONFIG.BONUS_IMG_PATH}${card.bonusKey}.webp${v}`;
  return `${COPA.CONFIG.IMG_PATH}${card.slug}.webp${v}`;
};

COPA.handleCardImgError = (imgEl, cardId) => {
  const card = COPA.getCardById(cardId);
  const step = Number(imgEl.dataset.fb || 0);
  const v = COPA.assetVerQuery();
  const candidates = card.bonusKey
    ? [
        `${COPA.CONFIG.BONUS_IMG_PATH}${card.bonusKey}.png${v}`,
        `${COPA.CONFIG.BONUS_IMG_PATH}${card.bonusKey}.jpg${v}`,
      ]
    : [
        `${COPA.CONFIG.IMG_PATH}${card.slug}.png${v}`,
        `${COPA.CONFIG.IMG_PATH}${card.slug}.jpg${v}`,
        `${COPA.CONFIG.IMG_PATH}${COPA.pad2(card.id)}.webp${v}`,
      ];
  if (step < candidates.length) {
    imgEl.dataset.fb = String(step + 1);
    imgEl.src = candidates[step];
  } else {
    imgEl.onerror = null;
    imgEl.src = COPA.imgFallbackSvg(card.name);
  }
};

COPA.eventImgSrc = (eventKey) => {
  const ev = COPA.EVENTS[eventKey];
  return ev ? `${COPA.CONFIG.EVENTS_PATH}${ev.img}.webp${COPA.assetVerQuery()}` : "";
};
