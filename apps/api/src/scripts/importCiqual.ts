// Importe les aliments bruts de la table Ciqual (Anses) : npm run import:ciqual
//
// À TERMINER : le site officiel est fermé jusqu'au 4 janvier 2027. La commande vérifie s'il est
// ouvert et affiche les fichiers publiés. Il restera à lire les colonnes du fichier (pas devinées :
// une erreur donnerait de fausses calories), puis à appeler saveCiqualFoods().
import { env } from '../config/env.js';

const DATASET_URL =
  'https://entrepot.recherche.data.gouv.fr/api/datasets/:persistentId/?persistentId=doi:10.57745/RDMHWY';

type Dataset = {
  data: { latestVersion: { files: { label: string; dataFile: { id: number } }[] } };
};

async function readDataset(): Promise<Dataset | null> {
  try {
    const response = await fetch(DATASET_URL, {
      headers: { 'User-Agent': env.foodApiUserAgent },
      signal: AbortSignal.timeout(30_000),
    });
    return response.ok ? ((await response.json()) as Dataset) : null;
  } catch {
    return null;
  }
}

const dataset = await readDataset();

if (dataset === null) {
  console.log('Ciqual est indisponible pour le moment. Réessaie plus tard, rien n’a été modifié.');
} else {
  console.log('Ciqual est ouvert ! Fichiers publiés :');
  for (const file of dataset.data.latestVersion.files) {
    console.log(`- ${file.label} (${file.dataFile.id})`);
  }
  console.log('La lecture du fichier reste à écrire : rien n’a été importé.');
}
