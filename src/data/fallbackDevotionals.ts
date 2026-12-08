import type { DevotionalSession, FocusOption } from '../types/devotional';

type BaseDayTemplate = Omit<DevotionalSession, 'date' | 'focus'>;

/**
 * First 7 days preloaded locally so Casa works immediately offline
 * and without requiring an API key on first launch.
 */
const FIRST_SEVEN_DAYS: BaseDayTemplate[] = [
  {
    dayNumber: 1,
    title: 'El abrazo antes del discurso',
    minute1_prayer:
      'Jesús, hoy no vengo con excusas ensayadas ni promesas perfectas; solo vengo de vuelta. Gracias porque no me esperas con los brazos cruzados, sino con la puerta abierta. Enséñame a descansar en tu gracia y a mirar a quienes hoy necesitan ese mismo abrazo.',
    minutes2_3_scripture: {
      reference: 'Lucas 15:20-24',
      text: 'Así que se levantó y volvió a su padre. Pero cuando todavía estaba lejos, su padre lo vio y sintió profunda compasión. Corrió hacia él, se echó sobre su cuello y lo besó. El hijo le dijo: «Padre, he pecado contra el cielo y contra ti; ya no soy digno de ser llamado tu hijo». Pero el padre dijo a sus siervos: «Traigan pronto la mejor ropa y vístanlo; pónganle un anillo en la mano y sandalias en los pies. Celebremos, porque este hijo mío estaba muerto y ha vuelto a la vida; se había perdido y ha sido hallado».',
      coreIdea:
        'Dios corre hacia ti antes de que termines de pedir perdón; tu regreso es su alegría, no tu condena.',
    },
    minute4_reflection:
      'Cuando llevas tiempo lejos, crees que volver a Dios implica entrar por la puerta de atrás y pagar una deuda emocional interminable. Sin embargo, Jesús retrata a un Padre que corre despeinado por el camino, interrumpiendo el discurso de culpa con un abrazo que devuelve dignidad antes de pedir explicaciones. Esa gracia no es barata: nace del gozo profundo de un Dios que es más glorificado en nosotros cuando encontramos en Él nuestra mayor satisfacción, no cuando fingimos perfección. Y aquí ocurre el milagro práctico: quien ha sido recibido sin condiciones ya no puede mirar con indiferencia a los marginados o cansados que cruzan su día. Volver a casa no termina en un alivio privado; se convierte en manos abiertas, mesas compartidas y fe visible que dignifica al prójimo.',
    minute5_action: {
      task: 'Envía hoy un mensaje breve y sincero a alguien que se ha sentido distante, olvidado o juzgado, haciéndole saber sin reproches que piensas en esa persona y que cuentas con ella.',
      socialJusticeAngle:
        'Practicar la bienvenida incondicional rompe la cultura del descarte y hace tangible la mesa abierta de Jesús en tu entorno real.',
    },
    youtubeSearchQuery: 'Dante Gebel el regreso a casa hijo prodigo gracia',
  },
  {
    dayNumber: 2,
    title: 'Calma en medio del valle',
    minute1_prayer:
      'Señor, mi mente suele correr más rápido que mi paz y a veces no sé cuál es el siguiente paso. Hoy decido detenerme cinco minutos para recordar que no camino solo. Acompáñame en mis pendientes y hazme un instrumento de serenidad para quienes me rodean.',
    minutes2_3_scripture: {
      reference: 'Salmo 23:1-4',
      text: 'El Señor es mi pastor; nada me faltará. En lugares de verdes pastos me hace descansar; junto a aguas tranquilas me conduce. Él renueva mis fuerzas y me guía por sendas de justicia por amor a su nombre. Aunque camine por el valle más oscuro, no temeré mal alguno, porque tú estás conmigo; tu vara y tu cayado me infunden aliento.',
      coreIdea:
        'La paz no depende de que desaparezca el valle, sino de caminar acompañado por quien conoce la salida.',
    },
    minute4_reflection:
      'A menudo confundimos la dirección de Dios con un mapa completo de los próximos cinco años, cuando en realidad Él promete algo mucho mejor: su presencia paso a paso. El Pastor no grita órdenes desde la colina mientras tropezamos; baja al valle oscuro y camina a nuestro ritmo, renovando el alma fatigada sin avergonzarnos por estar cansados. Descubrir que Dios mismo es nuestra suficiencia libera el corazón de la ansiedad por controlar cada resultado y nos devuelve un gozo firme. Y cuando alguien experimenta ese cuidado, empieza a notar a quienes atraviesan valles sin compañía: un compañero abrumado, un vecino solo, alguien que carga demasiado en silencio. Ser guiados por sendas de justicia significa llevar algo de esa calma y protección a quienes hoy caminan a oscuras.',
    minute5_action: {
      task: 'Dedica hoy al menos diez minutos sin mirar el teléfono para escuchar con total atención a un familiar o compañero de trabajo que esté atravesando una semana pesada.',
      socialJusticeAngle:
        'La escucha atenta y presente es una forma concreta de justicia relacional en un mundo acelerado que ignora al que sufre.',
    },
    youtubeSearchQuery: 'John Piper Salmo 23 gozo y descanso en Dios',
  },
  {
    dayNumber: 3,
    title: 'Fe que tiene manos y pies',
    minute1_prayer:
      'Dios, no quiero una fe que se quede encerrada en buenas intenciones o palabras bonitas. Abre mis ojos hoy para ver las necesidades reales que normalmente paso de largo. Dame valentía sencilla para amar con hechos concretos.',
    minutes2_3_scripture: {
      reference: 'Santiago 2:14-17',
      text: 'Hermanos míos, ¿de qué le sirve a uno decir que tiene fe si no tiene obras? ¿Acaso esa fe puede salvarlo? Si un hermano o una hermana están sin ropa y les falta el alimento diario, y uno de ustedes les dice: «Vayan en paz, abríguense y coman bien», pero no les da lo que necesitan para el cuerpo, ¿de qué sirve eso? Así también la fe, si no tiene obras, está muerta en sí misma.',
      coreIdea:
        'El amor de Dios se vuelve creíble cuando nuestras palabras se transforman en alivio real para otro ser humano.',
    },
    minute4_reflection:
      'Es fácil regresar a Dios buscando únicamente consuelo interior, pero Santiago nos despierta con una ternura directa: la gracia que te rescata también te saca de ti mismo. No hacemos buenas obras para ganarnos el cariño del Padre —ese cariño ya es tuyo en Jesús—, sino porque un corazón verdaderamente deslumbrado por la generosidad de Cristo no puede quedarse de brazos cruzados frente a la necesidad ajena. El evangelio nunca fue una teoría abstracta para debatir; es pan compartido, dignidad defendida y compasión que se ensucia las manos. Cuando ves al trabajador invisible, al vecino con carencias o a quien enfrenta una injusticia cotidiana y decides actuar, tu fe deja de ser un discurso y se convierte en adoración viva en medio de la ciudad.',
    minute5_action: {
      task: 'Realiza hoy un gesto tangible de generosidad: invita una comida, deja una propina generosa con agradecimiento sincero o dona un artículo esencial a alguien que lo necesite en tu comunidad.',
      socialJusticeAngle:
        'Compartir recursos concretos traduce la fe en dignidad material y recuerda al prójimo que no es invisible.',
    },
    youtubeSearchQuery: 'Hillsong UNITED fe y justicia social adoracion',
  },
  {
    dayNumber: 4,
    title: 'Soltar el peso que no te toca',
    minute1_prayer:
      'Jesús, reconozco que hoy cargo cansancios que no siempre sé explicar. Gracias porque no me exiges llegar fuerte para acercarme a ti. Recibe mi fatiga y enséñame a caminar a tu paso suave durante este día.',
    minutes2_3_scripture: {
      reference: 'Mateo 11:28-30',
      text: 'Vengan a mí todos ustedes que están cansados y agobiados, y yo les daré descanso. Carguen con mi yugo y aprendan de mí, pues yo soy apacible y humilde de corazón, y encontrarán descanso para su alma. Porque mi yugo es suave y mi carga es liviana.',
      coreIdea:
        'Jesús no añade presión religiosa a tu cansancio; te invita a compartir su ritmo humilde y liviano.',
    },
    minute4_reflection:
      'Hay un cansancio que no se cura durmiendo ocho horas: el desgaste de intentar demostrar que vales, que puedes con todo y que nunca fallas. Frente a ese agotamiento, Jesús no ofrece un curso de productividad espiritual; se ofrece a sí mismo. Su corazón es manso y accesible, exactamente lo opuesto a los amos exigentes de la culpa y la comparación. Al aprender su ritmo, descubrimos que el verdadero gozo nace de depender de su fuerza y no de sostener una fachada impecable. Y alguien que recibe descanso en Cristo deja de exigirles perfección despiadada a los demás. Hoy puedes ser un espacio seguro y ligero para alguien que también está al límite, aliviando una carga en lugar de sumar otra.',
    minute5_action: {
      task: 'Identifica una tarea pesada de alguien en tu casa o trabajo y asúmela hoy silenciosamente, sin esperar aplausos ni llevar cuentas.',
      socialJusticeAngle:
        'Aliviar la carga física o mental de otro encarna el yugo liviano de Jesús en las relaciones cotidianas.',
    },
    youtubeSearchQuery: 'Tim Keller descanso para el alma Mateo 11',
  },
  {
    dayNumber: 5,
    title: 'Confiar cuando falta el mapa',
    minute1_prayer:
      'Padre, hoy hay decisiones frente a mí que me superan y áreas donde mi lógica no alcanza. Prefiero confiar en tu carácter que aferrarme a mi ansiedad. Endereza mis pasos hoy y dame claridad para actuar con integridad.',
    minutes2_3_scripture: {
      reference: 'Proverbios 3:5-6',
      text: 'Confía en el Señor de todo corazón, y no te apoyes en tu propia prudencia. Reconócelo en todos tus caminos, y él enderezará tus sendas.',
      coreIdea:
        'La sabiduría comienza cuando dejamos de exigir certezas absolutas y caminamos en confianza honesta con Dios.',
    },
    minute4_reflection:
      'Cuando regresamos a caminar con Dios, a veces tememos equivocarnos en cada esquina y quedamos paralizados analizando todos los escenarios posibles. Proverbios no te pide apagar tu inteligencia, sino destronar la autosuficiencia que pretende controlarlo todo sin Dios. Reconocerlo en todos tus caminos significa invitarlo a las decisiones ordinarias: cómo hablas en una reunión, cómo administras tu dinero, cómo tratas a quien no puede devolverte el favor. Cuando Dios ocupa el centro de tus planes, la paz reemplaza al miedo al error porque confías más en su fidelidad para guiarte que en tu capacidad para no tropezar. Y una vida íntegra en lo pequeño construye entornos más justos, honestos y confiables para toda la comunidad.',
    minute5_action: {
      task: 'Toma hoy una decisión pendiente con total transparencia e integridad, eligiendo lo correcto aunque sea ligeramente más incómodo o menos conveniente para ti.',
      socialJusticeAngle:
        'La integridad cotidiana resiste la corrupción pequeña y protege la confianza colectiva de quienes dependen de tu palabra.',
    },
    youtubeSearchQuery: 'Dante Gebel confiar en Dios cuando no entiendes',
  },
  {
    dayNumber: 6,
    title: 'Ninguna condena sobre tu historia',
    minute1_prayer:
      'Señor, a veces mi pasado intenta convencerme de que ya llegué demasiado tarde o de que arruiné demasiado. Recuérdame hoy que tu amor es más grande que mis tropiezos. Dame la libertad de vivir perdonado y perdonando.',
    minutes2_3_scripture: {
      reference: 'Romanos 8:1, 38-39',
      text: 'Por lo tanto, ya no hay ninguna condenación para los que están unidos a Cristo Jesús. Pues estoy convencido de que ni la muerte ni la vida, ni los ángeles ni los demonios, ni lo presente ni lo por venir, ni los poderes, ni lo alto ni lo profundo, ni cosa alguna en toda la creación podrá apartarnos del amor que Dios nos ha manifestado en Cristo Jesús nuestro Señor.',
      coreIdea:
        'En Cristo, tu pasado no tiene la última palabra; nada puede separarte del amor firme de Dios.',
    },
    minute4_reflection:
      'La culpa paralizante es una voz ruidosa que te dice que te quedes escondido hasta que logres arreglarte solo. El evangelio dice exactamente lo contrario: en Jesús no hay condenación, porque la sentencia ya fue absorbida por la cruz y transformada en misericordia. Ese amor inquebrantable no es un permiso para la indiferencia, sino el combustible más profundo para una vida nueva llena de gratitud y gozo en Dios. Cuando sabes que eres amado de manera irreversible, pierdes la necesidad de señalar, humillar o condenar a otros para sentirte superior. Quien vive libre de condena se convierte en defensor de segundas oportunidades, alguien dispuesto a tender puentes hacia quienes el mundo ya etiquetó como casos perdidos.',
    minute5_action: {
      task: 'Suelta hoy un rencor concreto o evita sumarte a una crítica destructiva contra alguien; en su lugar, habla una palabra justa que defienda su dignidad.',
      socialJusticeAngle:
        'Rechazar la burla y defender la dignidad del ausente refleja un evangelio que restaura personas en lugar de cancelarlas.',
    },
    youtubeSearchQuery: 'John Piper Romanos 8 ninguna condenacion amor de Dios',
  },
  {
    dayNumber: 7,
    title: 'Permanecer para dar fruto real',
    minute1_prayer:
      'Jesús, no quiero esforzarme por aparentar fruto desde mis propias fuerzas agotadas. Quiero permanecer cerca de ti hoy, como una rama sencilla conectada a la vida. Que tu amor fluya a través de mis acciones hacia otros.',
    minutes2_3_scripture: {
      reference: 'Juan 15:4-5, 9',
      text: 'Permanezcan en mí, y yo permaneceré en ustedes. Así como ninguna rama puede dar fruto por sí misma si no permanece en la vid, tampoco ustedes pueden dar fruto si no permanecen en mí. Yo soy la vid y ustedes son las ramas. El que permanece en mí, como yo en él, dará mucho fruto; separados de mí no pueden hacer nada. Así como el Padre me ha amado a mí, también yo los he amado a ustedes. Permanezcan en mi amor.',
      coreIdea:
        'El fruto duradero no nace del esfuerzo ansioso, sino de permanecer conectados al amor diario de Jesús.',
    },
    minute4_reflection:
      'Una rama no se estresa ni aprieta los dientes para producir uvas; simplemente permanece unida al tronco y recibe la savia cada día. Durante esta primera semana quizá notaste que cinco minutos honestos cambian el tono del alma mucho más que horas de culpa acumulada. Jesús te invita a una relación orgánica y cotidiana: permanecer en su amor como el hogar al que siempre perteneces. En esa conexión nace un gozo sólido que no depende de las circunstancias externas. Y recuerda para qué existe el fruto: el árbol nunca se come sus propias frutas; el fruto siempre es para alimentar a otros. Permanecer en Jesús hoy significa dejar que su compasión nutra a tu familia, a tu barrio y a quienes más necesitan esperanza tangible.',
    minute5_action: {
      task: 'Dedica hoy un gesto de servicio o apoyo práctico a una persona vulnerable, mayor o sobrecargada de tu entorno cercano, haciéndolo con alegría sencilla.',
      socialJusticeAngle:
        'El fruto espiritual auténtico siempre alimenta al prójimo y hace visible el amor de Dios más allá de uno mismo.',
    },
    youtubeSearchQuery: 'Hillsong UNITED permanecer en Jesus amor y servicio',
  },
];

/**
 * Focus-tailored local overrides so switching any of the 4 focus states works
 * immediately and authentically even in offline / fallback mode.
 */
const FOCUS_ENRICHMENTS: Record<
  FocusOption,
  {
    prayerPrefix: string;
    actionTask: string;
    socialJusticeAngle: string;
    youtubeHint: string;
  }
> = {
  'Gracia y regreso': {
    prayerPrefix: '',
    actionTask: '',
    socialJusticeAngle: '',
    youtubeHint: 'Dante Gebel gracia regreso a casa',
  },
  'Dirección y enfoque': {
    prayerPrefix:
      'Señor, aclara el ruido de mi mente hoy y muéstrame con sencillez qué es lo verdaderamente importante. ',
    actionTask:
      'Elige una sola conversación o compromiso importante que has estado postergando y atiéndelo hoy con honestidad, calma y respeto hacia los demás.',
    socialJusticeAngle:
      'Actuar con claridad y palabra cumplida honra el tiempo y la dignidad de quienes caminan contigo.',
    youtubeHint: 'Tim Keller direccion proposito y sabiduria',
  },
  'Fuerzas en medio del cansancio': {
    prayerPrefix:
      'Jesús, hoy siento el peso de la semana y necesito tu aliento más que mis propias estrategias. ',
    actionTask:
      'Tómate un respiro consciente hoy sin culpa y ofrece una palabra de aliento genuino a alguien más que también se vea agotado.',
    socialJusticeAngle:
      'Reconocer nuestra fragilidad nos hace más humanos y compasivos frente al cansancio silencioso del prójimo.',
    youtubeHint: 'Dante Gebel fuerzas en medio del cansancio descanso',
  },
  'Servir y justicia social': {
    prayerPrefix:
      'Dios de justicia y ternura, abre mis ojos hoy para ver a quien suele quedar al margen y muéveme a actuar. ',
    actionTask:
      'Busca hoy una oportunidad concreta de servir, compartir recursos o abogar con respeto por alguien que tiene menos voz o apoyo en tu entorno.',
    socialJusticeAngle:
      'La fe cobra vida cuando cruza la calle para levantar, incluir y acompañar al vulnerable.',
    youtubeHint: 'Hillsong UNITED justicia social amar al projimo Santiago 2',
  },
};

export function getFallbackDevotional(
  dayNumber: number,
  date: string,
  focus: FocusOption,
  variationOffset = 0
): DevotionalSession {
  const normalizedDay = Math.max(1, Math.min(365, Math.floor(dayNumber)));
  const baseIndex = (normalizedDay - 1 + variationOffset) % FIRST_SEVEN_DAYS.length;
  const base = FIRST_SEVEN_DAYS[baseIndex];

  if (focus === 'Gracia y regreso' && variationOffset === 0) {
    return {
      ...base,
      dayNumber: normalizedDay,
      date,
      focus,
    };
  }

  const enrichment = FOCUS_ENRICHMENTS[focus];
  return {
    dayNumber: normalizedDay,
    date,
    focus,
    title: base.title,
    minute1_prayer: enrichment.prayerPrefix
      ? `${enrichment.prayerPrefix}${base.minute1_prayer}`
      : base.minute1_prayer,
    minutes2_3_scripture: { ...base.minutes2_3_scripture },
    minute4_reflection: base.minute4_reflection,
    minute5_action: {
      task: enrichment.actionTask || base.minute5_action.task,
      socialJusticeAngle:
        enrichment.socialJusticeAngle || base.minute5_action.socialJusticeAngle,
    },
    youtubeSearchQuery:
      focus === 'Gracia y regreso' ? base.youtubeSearchQuery : enrichment.youtubeHint,
  };
}
