import type { ReadingPlanEntry } from '../types/devotional';

/**
 * Balanced annual Bible reading cycle rotating across:
 * Evangelios, Salmos, Proverbios, Santiago y Cartas.
 * Deterministic for any day from 1 to 365.
 */
const CORE_PASSAGES: Omit<ReadingPlanEntry, 'dayNumber'>[] = [
  // Semana 1 — Fundamentos del regreso a casa
  { reference: 'Lucas 15:20-24', section: 'Evangelios', theme: 'El abrazo del Padre antes de cualquier explicación' },
  { reference: 'Salmo 23:1-6', section: 'Salmos', theme: 'Descanso, dirección y compañía en medio del valle' },
  { reference: 'Santiago 2:14-17', section: 'Santiago', theme: 'La fe viva que se traduce en compasión concreta' },
  { reference: 'Mateo 11:28-30', section: 'Evangelios', theme: 'Cambiar la carga pesada por el yugo ligero de Jesús' },
  { reference: 'Proverbios 3:5-6', section: 'Proverbios', theme: 'Confiar con todo el corazón cuando el camino no está claro' },
  { reference: 'Romanos 8:1-2, 38-39', section: 'Cartas', theme: 'Cero condenación y un amor del que nada nos separa' },
  { reference: 'Juan 15:4-9', section: 'Evangelios', theme: 'Permanecer en Jesús para dar fruto que beneficie a otros' },

  // Semana 2 — Gracia cotidiana y corazón honesto
  { reference: 'Salmo 139:1-6', section: 'Salmos', theme: 'Totalmente conocidos y aun así completamente amados' },
  { reference: 'Efesios 2:8-10', section: 'Cartas', theme: 'Salvados por gracia, creados para buenas obras reales' },
  { reference: 'Marcos 10:42-45', section: 'Evangelios', theme: 'La grandeza invertida: liderar sirviendo' },
  { reference: 'Proverbios 4:23-27', section: 'Proverbios', theme: 'Cuidar el corazón porque de él brota la vida' },
  { reference: 'Santiago 1:19-22', section: 'Santiago', theme: 'Prontos para escuchar, lentos para hablar, hacedores de la palabra' },
  { reference: 'Salmo 51:10-12', section: 'Salmos', theme: 'Pedir un corazón nuevo y el gozo de volver a empezar' },
  { reference: 'Filipenses 4:4-7', section: 'Cartas', theme: 'La paz que guarda la mente en medio de la ansiedad' },

  // Semana 3 — Mirar al prójimo con los ojos de Jesús
  { reference: 'Lucas 10:30-37', section: 'Evangelios', theme: 'Detenerse por el herido en el camino cotidiano' },
  { reference: 'Proverbios 31:8-9', section: 'Proverbios', theme: 'Abrir la boca por los que no tienen voz' },
  { reference: '1 Juan 3:16-18', section: 'Cartas', theme: 'No amar solo de palabra, sino con hechos y verdad' },
  { reference: 'Salmo 34:17-19', section: 'Salmos', theme: 'Dios cerca de los quebrantados de corazón' },
  { reference: 'Santiago 1:26-27', section: 'Santiago', theme: 'La religión pura que cuida al vulnerable' },
  { reference: 'Mateo 5:13-16', section: 'Evangelios', theme: 'Ser sal y luz sin arrogancia en tu entorno diario' },
  { reference: 'Colosenses 3:12-15', section: 'Cartas', theme: 'Vestirse de compasión, bondad, humildad y paciencia' },

  // Semana 4 — Perseverancia sin culpa
  { reference: 'Salmo 46:1-3, 10', section: 'Salmos', theme: 'Quedarse quietos y recordar quién sostiene el mundo' },
  { reference: 'Juan 21:15-17', section: 'Evangelios', theme: 'Restauración después del fallo: apacienta mis ovejas' },
  { reference: 'Proverbios 11:24-25', section: 'Proverbios', theme: 'El alma generosa será prosperada y refrescada' },
  { reference: 'Gálatas 6:2, 9-10', section: 'Cartas', theme: 'Llevar las cargas unos de otros sin cansarse de hacer el bien' },
  { reference: 'Santiago 3:17-18', section: 'Santiago', theme: 'La sabiduría de lo alto siembra paz y justicia' },
  { reference: 'Salmo 103:8-14', section: 'Salmos', theme: 'Un Padre que recuerda nuestra fragilidad con ternura' },
  { reference: 'Mateo 6:25-34', section: 'Evangelios', theme: 'Buscar primero el Reino y soltar el afán de mañana' },

  // Semana 5 — Propósito, gozo y comunidad
  { reference: 'Romanos 12:9-16', section: 'Cartas', theme: 'Amor sincero, hospitalidad y empatía radical' },
  { reference: 'Proverbios 15:1-4', section: 'Proverbios', theme: 'La respuesta amable que desarma el conflicto' },
  { reference: 'Salmo 16:7-11', section: 'Salmos', theme: 'Plenitud de alegría en la presencia de Dios' },
  { reference: 'Juan 8:3-11', section: 'Evangelios', theme: 'Ni yo te condeno: gracia que transforma la dirección' },
  { reference: 'Santiago 2:1-5', section: 'Santiago', theme: 'Fe sin favoritismos ni acepción de personas' },
  { reference: '2 Corintios 12:9-10', section: 'Cartas', theme: 'La gracia que basta cuando se acaban nuestras fuerzas' },
  { reference: 'Proverbios 16:3, 9', section: 'Proverbios', theme: 'Poner los planes en manos de Dios paso a paso' },

  // Semana 6 — Justicia cotidiana y esperanza
  { reference: 'Lucas 4:18-19', section: 'Evangelios', theme: 'Buenas nuevas para los pobres y libertad para los oprimidos' },
  { reference: 'Salmo 121:1-8', section: 'Salmos', theme: 'Alzar los ojos hacia quien guarda tu entrada y tu salida' },
  { reference: '1 Pedro 4:8-11', section: 'Cartas', theme: 'Usar los dones cotidianos como buenos administradores de gracia' },
  { reference: 'Santiago 4:6-10', section: 'Santiago', theme: 'Acercarse con humildad a un Dios que da mayor gracia' },
  { reference: 'Proverbios 19:17', section: 'Proverbios', theme: 'Servir al necesitado como acto directo hacia Dios' },
  { reference: 'Mateo 25:35-40', section: 'Evangelios', theme: 'Encontrar a Jesús en el hambriento, el forastero y el olvidado' },
  { reference: 'Hebreos 4:14-16', section: 'Cartas', theme: 'Acercarse confiadamente al trono de la gracia' },

  // Semana 7 — Renovación diaria
  { reference: 'Salmo 90:12, 14', section: 'Salmos', theme: 'Contar bien nuestros días y saciarnos de su misericordia cada mañana' },
  { reference: 'Juan 13:12-17', section: 'Evangelios', theme: 'Lavar los pies: el ejemplo práctico de Jesús' },
  { reference: 'Proverbios 27:17', section: 'Proverbios', theme: 'Caminar con otros para afilar el carácter con amor' },
  { reference: 'Santiago 5:13-16', section: 'Santiago', theme: 'Oración honesta y confesión que trae sanidad en comunidad' },
  { reference: 'Efesios 4:29-32', section: 'Cartas', theme: 'Palabras que edifican y perdón que imita a Cristo' },
  { reference: 'Salmo 37:3-7', section: 'Salmos', theme: 'Confiar, hacer el bien y deleitarse en el Señor' },
  { reference: 'Lucas 19:1-10', section: 'Evangelios', theme: 'Zaqueo: cuando la gracia de Jesús reordena la generosidad y la justicia' },
];

export function getReadingPlanEntry(dayNumber: number): ReadingPlanEntry {
  const normalizedDay = Math.max(1, Math.min(365, Math.floor(dayNumber)));
  const index = (normalizedDay - 1) % CORE_PASSAGES.length;
  const entry = CORE_PASSAGES[index];

  return {
    dayNumber: normalizedDay,
    ...entry,
  };
}
