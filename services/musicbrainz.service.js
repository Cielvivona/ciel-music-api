const cache = new Map();
const CACHE_DURATION = 30 * 60 * 1000;

const esperar = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms));

let cola = Promise.resolve();

function consultarMusicBrainz(url) {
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

  cola = tarea.catch(() => {});
  return tarea;
}

export const buscarArtistas = async (nombre) => {
  const clave = nombre.trim().toLowerCase();
  const guardado = cache.get(clave);

  if (guardado && Date.now() - guardado.fecha < CACHE_DURATION) {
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
      const datos = await respuesta.json();

      const resultado = {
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

    const error = new Error(`MusicBrainz: ${respuesta.status}`);
    error.status = respuesta.status;
    throw error;
  }
};