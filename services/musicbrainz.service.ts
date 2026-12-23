interface MusicBrainzTag {
  name: string;
  count: number;
}

interface MusicBrainzArtist {
  id: string;
  name: string;
  area?: { name: string };
  country?: string;
  type?: string;
  tags?: MusicBrainzTag[];
  disambiguation?: string;
  score: number;
  isnis?: string[];
}

interface MusicBrainzResponse {
  count: number;
  artists: MusicBrainzArtist[];
}

interface ResultadoBusqueda {
  busqueda: string;
  fuente: string;
  total: number;
  artistas: {
    id: string;
    nombre: string;
    pais: string;
    tipo: string;
    genero: string;
    descripcion: string;
    puntuacion: number;
    isni: string[];
    musicbrainzUrl: string;
  }[];
}

export class MusicBrainzError extends Error {
  constructor(public readonly status: number) {
    super(`MusicBrainz: ${status}`);
    this.name = "MusicBrainzError";
  }
}

const cache = new Map<
  string,
  { fecha: number; datos: ResultadoBusqueda }
>();

const CACHE_DURATION = 30 * 60 * 1000;

const esperar = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));

let cola: Promise<void> = Promise.resolve();

function consultarMusicBrainz(url: URL): Promise<Response> {
  const tarea = cola.then(async () => {
    try {
      return await fetch(url, {
        headers: {
          "User-Agent": "CielMusicAPI/1.0 (https://github.com/Cielvivona/ciel-music-api)",
          "Accept": "application/json"
        },
        signal: AbortSignal.timeout(10000)
      });
    } finally {
      await esperar(1100);
    }
  });

  cola = tarea.then(
    () => {},
    () => {}
  );

  return tarea;
}

export const buscarArtistas = async (
  nombre: string
): Promise<ResultadoBusqueda> => {
  const clave = nombre.trim().toLowerCase();
  const guardado = cache.get(clave);

  if (
    guardado &&
    Date.now() - guardado.fecha < CACHE_DURATION
  ) {
    return guardado.datos;
  }

  const url = new URL(
    "https://musicbrainz.org/ws/2/artist/"
  );

  const nombreSeguro = nombre.replace(/["\\]/g, "\\$&");

  url.searchParams.set("query", `artist:"${nombreSeguro}"`);
  url.searchParams.set("fmt", "json");
  url.searchParams.set("limit", "10");

  for (let intento = 0; intento < 3; intento++) {
    const respuesta = await consultarMusicBrainz(url);

    if (respuesta.ok) {
      const datos = await respuesta.json() as MusicBrainzResponse;

      const resultado: ResultadoBusqueda = {
        busqueda: nombre,
        fuente: "MusicBrainz",
        total: datos.count,
        artistas: datos.artists.map(artista => ({
          id: artista.id,
          nombre: artista.name,
          pais: artista.area?.name || artista.country || "Desconocido",
          tipo: artista.type || "Desconocido",
          genero: artista.tags
            ?.sort((a, b) => b.count - a.count)[0]?.name || "",
          descripcion: artista.disambiguation || "",
          puntuacion: artista.score,
          isni: artista.isnis || [],
          musicbrainzUrl: `https://musicbrainz.org/artist/${artista.id}`
        }))
      };

      cache.set(clave, {
        fecha: Date.now(),
        datos: resultado
      });

      return resultado;
    }

    if ([429, 503].includes(respuesta.status)) {
      if (intento < 2) {
        const retryAfter = Number(
          respuesta.headers.get("Retry-After")
        ) || 0;

        await esperar(
          Math.max(2000 * (intento + 1), retryAfter * 1000)
        );

        continue;
      }
    }

    throw new MusicBrainzError(respuesta.status);
  }

  throw new Error("No se pudo consultar MusicBrainz");
};