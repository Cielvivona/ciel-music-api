-- AlterTable
ALTER TABLE "Artista"
ADD COLUMN "fotoUrl" TEXT,
ADD COLUMN "musicbrainzId" TEXT;

-- AlterTable
ALTER TABLE "Album"
ADD COLUMN "portadaUrl" TEXT,
ADD COLUMN "musicbrainzId" TEXT,
ADD COLUMN "fechaLanzamiento" TEXT;

-- CreateTable
CREATE TABLE "Cancion" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,
    "disco" INTEGER NOT NULL DEFAULT 1,
    "duracion" INTEGER,
    "musicbrainzId" TEXT,
    "albumId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Cancion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Artista_musicbrainzId_key"
ON "Artista"("musicbrainzId");

-- CreateIndex
CREATE UNIQUE INDEX "Album_musicbrainzId_key"
ON "Album"("musicbrainzId");

-- CreateIndex
CREATE UNIQUE INDEX "Cancion_albumId_disco_numero_key"
ON "Cancion"("albumId", "disco", "numero");

-- AddForeignKey
ALTER TABLE "Cancion"
ADD CONSTRAINT "Cancion_albumId_fkey"
FOREIGN KEY ("albumId")
REFERENCES "Album"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;