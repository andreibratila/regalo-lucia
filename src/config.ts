import type { WinnerSlot, GameId } from "@/lib/gameResults";

// ─── Config types ─────────────────────────────────────────────────────────────

export interface ParejaConfig {
  ellaNombre: string;
  elNombre: string;
  fechaInicio: string; // ISO date, e.g. "2021-03-14"
}

export interface PhotosConfig {
  hero: string;
  reveal: string;
  obstaclesSnake: string[];
  memory: string[];
  easterEgg: string;
  puzzle: string;
}

export interface WelcomeConfig {
  titulo: string;
  subtitulo: string;
  ctaLabel: string;
}

export interface EasterEggConfig {
  tapsRequired: number;
  windowMs: number;
  foto: string;
  titulo: string;
  mensaje: string;
  cerrarLabel: string;
}

export interface TransitionItem {
  titulo: string;
  subtitulo: string;
  ctaLabel: string;
}

export interface TransitionsConfig {
  intros: TransitionItem[];
}

export interface PuzzleConfig {
  gridSize: number;
  exitoTitulo: string;
  exitoSubtitulo: string;
}

export interface QuizQuestion {
  pregunta: string;
  opciones: string[];
  respuestaCorrectaIndex: number;
  feedbackCorrecto?: string;
  feedbackIncorrecto?: string;
}

export interface QuizConfig {
  preguntas: QuizQuestion[];
  passThreshold: number;
  mensajeExito: string;
  mensajeFracaso: string;
}

export interface MemoryConfig {
  pairs: number;
  mensajeExito: string;
}

export interface SnakeControls {
  up: string;
  down: string;
  left: string;
  right: string;
}

export interface SnakeConfig {
  gridCells: number;
  cellPx: number;
  tickMs: number;
  initialLength: number;
  minScoreToWin: number;
  obstacles: Array<{ x: number; y: number; photoIndex: number; frase: string }>;
  modoUnoJugadorMensajeExito: string;
  modoDosJugadoresMensajeExito: string;
  controles: {
    p1: SnakeControls;
    p2: SnakeControls;
  };
}

export interface BattleshipShip {
  id: string;
  length: number;
  label: string;
}

export interface BattleshipConfig {
  gridSize: 8;
  ships: BattleshipShip[];
  pasarDispositivoMensaje: string;
  mensajeExito: string;
}

export interface AhorcadoConfig {
  palabra: string;
  maxIntentos: number;
  mensajeExito: string;
  mensajeFracaso: string;
}

export interface SopaConfig {
  enunciado: string;
  respuestas: string[];
  pista?: string;
  mensajeExito: string;
}

export type SummaryThreshold =
  | {
      type: "totalTimeUnder";
      seconds: number;
      comentario: string;
    }
  | {
      type: "totalTimeOver";
      seconds: number;
      comentario: string;
    }
  | {
      type: "gameFailuresOver";
      gameId: GameId;
      failures: number;
      comentario: string;
    }
  | {
      type: "snakeWinner";
      winner?: WinnerSlot;
      comentario: string;
    }
  | {
      type: "battleshipShotsUnder";
      shots: number;
      comentario: string;
    }
  | {
      type: "always";
      comentario: string;
    };

export interface SummaryConfig {
  tituloGlobal: string;
  thresholds: SummaryThreshold[];
}

export interface RegaloConfig {
  titulo: string;
  mensajePrincipal: string;
  detalles: Array<{ label: string; valor: string }>;
  verDetallesLabel: string;
  cerrarLabel: string;
}

export interface Config {
  pareja: ParejaConfig;
  photos: PhotosConfig;
  welcome: WelcomeConfig;
  easterEgg: EasterEggConfig;
  transitions: TransitionsConfig;
  puzzle: PuzzleConfig;
  quiz: QuizConfig;
  memory: MemoryConfig;
  snake: SnakeConfig;
  battleship: BattleshipConfig;
  ahorcado: AhorcadoConfig;
  sopaDeCalabaza: SopaConfig;
  summary: SummaryConfig;
  regalo: RegaloConfig;
}

// ─── Config values ─────────────────────────────────────────────────────────────

export const CONFIG: Config = {
  pareja: {
    ellaNombre: "Lucía",
    elNombre: "Andrei",
    fechaInicio: "2025-12-20",
  },

  photos: {
    hero: "/fotos/creps-tarragona.jpeg",
    reveal: "/fotos/img1.jpeg",
    obstaclesSnake: [
      "/fotos/maricon.png",
      "/fotos/dormida.15",
      "/fotos/besitos.10",
    ],
    memory: [
      "/fotos/auditorio-tgn.jpeg",
      "/fotos/beso-calvo.jpeg",
      "/fotos/beso-corazon-italia.jpeg",
      "/fotos/beso-sforza.jpeg",
      "/fotos/miravet-lucia.jpeg",
      "/fotos/creps-tarragona.jpeg",
      "/fotos/espejo-banyo.jpeg",
      "/fotos/cara-mal-andrei.jpeg",
    ],
    easterEgg: "/fotos/easter-egg.jpg",
    puzzle: "/fotos/beso-corazon-italia.jpeg",
  },

  welcome: {
    titulo: "Feliz cumpleaños, Lucía 🎂",
    subtitulo:
      "Hecho con amor de Mimito para mi Mimita, para mi Vida y mi gran Amor, para la que me hace ser Mejor, y sobretodo lo he echo para verte esa sonrisa radiante que tienes, simplemente te AMO.",
    ctaLabel: "QUE COMIENZE LA FUNCION",
  },

  easterEgg: {
    tapsRequired: 5,
    windowMs: 2000,
    foto: "/sticker/easterEgg.01",
    titulo: "¡Encontraste el Easter Sticker 🌟",
    mensaje:
      "Te amo amor, eres espectacular, si has conseguido este ester egg sin mi ayuda, ere una friki jiji <3 y sino eres una pedorra, te amo amor.",
    cerrarLabel: "Cerrar",
  },

  transitions: {
    intros: [
      {
        titulo: "Juego 1: El Puzzle",
        subtitulo: "Recompón nuestra noche amorosa",
        ctaLabel: "¡Jugar!",
      },
      {
        titulo: "Juego 2: El Quiz",
        subtitulo: "¿Cuánto me conocés? Vamos a averiguarlo.",
        ctaLabel: "¡Empezar el quiz!",
      },
      {
        titulo: "Juego 3: Memory",
        subtitulo:
          "Unenos como el destino nos junto a nosotros. (es mi frase no esta echa por IA mamahueva).",
        ctaLabel: "¡A memorizarlas!",
      },
      {
        titulo: "Juego 4: La Serpiente",
        subtitulo:
          "MODO COMPETITIVO ON: Guiá la serpiente y esquivá los obstáculos.",
        ctaLabel: "¡Serpiente, a mover!",
      },
      {
        titulo: "Juego 5: Batalla Naval",
        subtitulo: "Revancha: ¿Puedes hundir todos mis barcos?",
        ctaLabel: "¡Al mar!",
      },
      {
        titulo: "Juego 6: ahorcado",
        subtitulo: "Adiviná la palabra secreta en 6 intentos.",
        ctaLabel: "¡A adivinar!",
      },
      {
        titulo: "Juego 7: La Pregunta Final",
        subtitulo: "Una última adivinanza para llegar a tu sorpresa final.",
        ctaLabel: "¡Última etapa!",
      },
    ],
  },

  puzzle: {
    gridSize: 4,
    exitoTitulo: "¡Uniste nuestras piezas TE AMO! 🧩",
    exitoSubtitulo: "Excelente trabajo.",
  },

  quiz: {
    preguntas: [
      {
        pregunta: "Que es lo que mas me gusta de ti?",
        opciones: [
          "Tu sonrisa",
          "Tus ojos",
          "Tus labios",
          "Tu pelo",
          "Tu corazon",
        ],
        respuestaCorrectaIndex: 4,
        feedbackCorrecto:
          "Eso es lo que me tiene loco, y lo que mejor pagan en el mercado negro!",
        feedbackIncorrecto: "Por quien me tomas un superficial?",
      },
      {
        pregunta: "¿Cuál es la ultima película que nos vimos?",
        opciones: [
          "MARIO GALAXY",
          "NIMONA",
          "HITCH",
          "COMO ENTRENAR A TU DRAGON",
        ],
        respuestaCorrectaIndex: 2,
        feedbackCorrecto: "Te la he dejado facil por si fallaste la otra.",
        feedbackIncorrecto: "Amol muy mal, castigada pagando la cuenta.",
      },
      {
        pregunta: "¿Que tengo que hacer cuando tienes hambre?",
        opciones: [
          "Llevarte comida con urgencia",
          "No hablarte, me hablas feo",
          "Entrar en la habitacion del panico y llamar al 911",
          "Todas las anteriores",
        ],
        respuestaCorrectaIndex: 3,
        feedbackCorrecto:
          "Aun no hay habitacion del panico, pero la haremos en el futuro.",
        feedbackIncorrecto: "AYUDAAAAAAAAAAAAA TIENE HAMBREEEEEE",
      },
      {
        pregunta: "¿Que estoy pensando ahora mismo?",
        opciones: [
          "Va a flipar con el regalo",
          "HeHe voy pedo",
          "Que linda sonrisa tiene",
          "Es el amor de mi vida",
        ],
        respuestaCorrectaIndex: 1,
        feedbackCorrecto:
          "PEDITO ESTOY PEDITO ESTARE BESITO A MI MIMITAAA (acercate para que te de un beso)",
        feedbackIncorrecto: "ERROR NO PUEDO PENSAR",
      },
      {
        pregunta: "¿Qué prefiero: playa o montaña?",
        opciones: ["Playa", "Montaña", "Ciudad", "Las tres igual"],
        respuestaCorrectaIndex: 1,
        feedbackCorrecto: "Tendremos que ver donde esquiamos en diciembre.",
        feedbackIncorrecto: "Respuesta Erronea, echale mas ganas MIMI",
      },
    ],
    passThreshold: 4,
    mensajeExito: "Eres la cosita mas hermosa y que bien me conoces.",
    mensajeFracaso: "No me ama, no me quiere, no me adora, no me mima...",
  },

  memory: {
    pairs: 8,
    mensajeExito: "¡Excelente memoria! 🧠",
  },

  snake: {
    gridCells: 20,
    cellPx: 16,
    tickMs: 150,
    initialLength: 3,
    minScoreToWin: 10,
    obstacles: [
      { x: 5, y: 5, photoIndex: 0, frase: "¡Ay, chocaste con mimito maricon!" },
      {
        x: 14,
        y: 8,
        photoIndex: 1,
        frase: "NOOO DEJA A MIMI DORMIR",
      },
      {
        x: 10,
        y: 14,
        photoIndex: 2,
        frase:
          "Hehe te chocaste con estos besitos (te voy a bsear toda la carita)",
      },
    ],
    modoUnoJugadorMensajeExito: "¡Ganaste! 🐍🎉",
    modoDosJugadoresMensajeExito:
      "¡{winnerName} ganó la batalla de las serpientes! 🏆",
    controles: {
      p1: {
        up: "ArrowUp",
        down: "ArrowDown",
        left: "ArrowLeft",
        right: "ArrowRight",
      },
      p2: {
        up: "KeyW",
        down: "KeyS",
        left: "KeyA",
        right: "KeyD",
      },
    },
  },

  battleship: {
    gridSize: 8,
    ships: [
      { id: "carrier", length: 5, label: "Portaaviones" },
      { id: "battleship", length: 4, label: "Acorazado" },
      { id: "submarine", length: 3, label: "Submarino" },
      { id: "destroyer", length: 2, label: "Destructor" },
    ],
    pasarDispositivoMensaje:
      "Pasale el dispositivo al otro jugador sin mirar la pantalla. 👀",
    mensajeExito: "¡Hundiste toda la flota! ⚓🎉",
  },

  ahorcado: {
    palabra: "Barcelona",
    maxIntentos: 6,
    mensajeExito: "no sera alguna pista, pronto lo sabremos 🟩🎉",
    mensajeFracaso:
      "Le subio la bebida hehe. Sere bueno y te digo la palabra: {palabra}",
  },

  sopaDeCalabaza: {
    enunciado:
      "Al acabar simplemente sonrieron se miraron y se dieron un beso.",
    respuestas: ["Teatro", "Barcelona", "Victoria", "Gatsby"],
    pista: "Pista: Sentados",
    mensajeExito:
      "Abracitos besitos y dos preciosos tikets en el teatro nena y cerquita pa no dormirme awww yea",
  },

  summary: {
    tituloGlobal: "¡Completaste el Gran Juego de Lucía! 🎊",
    thresholds: [
      {
        type: "totalTimeUnder",
        seconds: 900,
        comentario:
          "¡Qué velocidad! Completaste todo en menos de 15 minutos, si durase eso en la cama te me enfadarias.⚡",
      },
      {
        type: "gameFailuresOver",
        gameId: "ahorcado",
        failures: 3,
        comentario:
          "El ahorcado te costó un poco... como te costo admitirme que me amabas <3",
      },
      {
        type: "always",
        comentario:
          "Puntua del 1 al 10 que tanto te ha gustado la sorpresita. 🌟",
      },
    ],
  },

  regalo: {
    titulo: "Feliz cumpleaños vida 🎁",
    mensajePrincipal:
      "Te amo mucho, te amo mucho, te amo mucho, te amo mucho, te amo mucho, te amo mucho, te amo mucho, te amo mucho, te amo mucho, te amo mucho",
    detalles: [
      { label: "¿Qué es?", valor: "El Gran Gatsby en directo" },
      { label: "¿Cuándo?", valor: "26/05/2026" },
      { label: "¿Dónde?", valor: "Teatro Victoria Barcelona" },
      { label: "¿Preparaciones?", valor: "Cierra los ojos ahora mismo" },
    ],
    verDetallesLabel: "Ver detalles",
    cerrarLabel: "Cerrar",
  },
};
