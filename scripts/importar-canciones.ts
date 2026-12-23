import "dotenv/config";
import prisma from "../lib/prisma.js";

interface MusicBrainzRelease {
  id: string;
  status?: string;
}

interface MusicBrainzReleases {
  releases: MusicBrainzRelease[];
}

interface MusicBrainzTrack {
  id: string;
  title: string;
  position: number;
  length?: number | null;
  recording: {
    title: string;
    length?: number | null;
  };
}

interface MusicBrainzReleaseDetail {
  media?: {
    position: number;
    tracks?: MusicBrainzTrack[];
  }[];
}

const esperar = (ms: number) =>
  new Promise(resolve => setTimeout(resolve, ms));

async function consultar<T>(url: string): Promise<T> {
  for (let intento = 0; intento < 3; intento++) {
    await esperar(1200);

    const respuesta = await fetch(url, {
      headers: {
        "User-Agent": "CielMusicAPI/1.0 (https://github.com/Cielvivona/ciel-music-api)"
      },
      signal: AbortSignal.timeout(15000)
    });

    if (respuesta.ok) {
      return respuesta.json();
    }

    if ([429, 503].includes(respuesta.status)) {
      await esperar(3000 * (intento + 1));
      continue;
    }

    throw new Error(`MusicBrainz: ${respuesta.status}`);
  }

  throw new Error("MusicBrainz temporalmente saturado");
}

async function main() {
  const albums = await prisma.album.findMany({
    where: {
      artistaId: 1,
      musicbrainzId: { not: null }
    }
  });

  for (const album of albums) {
    console.log(`Consultando: ${album.titulo}`);

    try {
      const datos = await consultar<MusicBrainzReleases>(
        `https://musicbrainz.org/ws/2/release?release-group=${album.musicbrainzId}&fmt=json&limit=25`
      );

      const release =
        datos.releases.find(r => r.status === "Official") ||
        datos.releases[0];

      if (!release) {
        console.log("No se encontraron ediciones.");
        continue;
      }

      const detalle = await consultar<MusicBrainzReleaseDetail>(
        `https://musicbrainz.org/ws/2/release/${release.id}?inc=recordings&fmt=json`
      );

      const canciones = [];

      for (const medio of detalle.media || []) {
        for (const pista of medio.tracks || []) {
          canciones.push({
            titulo: pista.title || pista.recording.title,
            numero: pista.position,
            disco: medio.position,
            duracion: pista.length ?? pista.recording?.length ?? null,
            musicbrainzId: pista.id,
            albumId: album.id
          });
        }
      }

      if (!canciones.length) {
        console.log("No se encontraron canciones.");
        continue;
      }

      await prisma.$transaction(
        canciones.map(cancion =>
          prisma.cancion.upsert({
            where: {
              albumId_disco_numero: {
                albumId: cancion.albumId,
                disco: cancion.disco,
                numero: cancion.numero
              }
            },
            update: {
              titulo: cancion.titulo,
              duracion: cancion.duracion,
              musicbrainzId: cancion.musicbrainzId
            },
            create: cancion
          })
        )
      );

      console.log(
        `${album.titulo}: ${canciones.length} canciones importadas.`
      );

    } catch (error) {
      console.error(`${album.titulo}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());