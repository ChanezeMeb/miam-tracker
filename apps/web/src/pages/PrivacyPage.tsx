import { Link } from 'react-router';

// Page de confidentialité (RGPD) : courte, claire, accessible sans connexion
export function PrivacyPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-6">
      <div>
        <Link to="/" className="text-sm text-muted-foreground underline">
          Retour
        </Link>
        <h1 className="mt-2 text-3xl font-semibold">Confidentialité</h1>
        <p className="mt-2 text-muted-foreground">
          miam-tracker est une appli privée, réservée à nos proches. Voici ce qu'elle enregistre et
          pourquoi.
        </p>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Ce qui est enregistré</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Ton compte : email, prénom, nom (facultatif), pseudo et mot de passe (chiffré).</li>
          <li>Ton profil : date de naissance, sexe, taille, niveau d'activité et objectif.</li>
          <li>Ton suivi : pesées, mensurations et repas.</li>
        </ul>
        <p>
          Quand tu cherches un produit de marque, le texte ou le code-barres est envoyé à Open Food
          Facts, sans rien qui permette de savoir que c'est toi.
        </p>
        <p>
          Ces données servent uniquement à calculer tes besoins et à afficher ton suivi. Elles ne
          sont ni vendues, ni partagées, ni utilisées pour de la publicité.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Qui peut les voir</h2>
        <p>
          Toi seul·e. Les administratrices voient seulement les informations de ton compte (prénom,
          pseudo, email), jamais tes pesées, tes mensurations, tes repas ni ton profil santé.
        </p>
        <p>
          Seule exception : les aliments que tu crées rejoignent la liste commune et sont visibles
          par tout le monde, sans ton nom.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Supprimer ton compte</h2>
        <p>
          Depuis « Mon compte », tu peux supprimer ton compte à tout moment : toutes tes données
          sont effacées définitivement. Les contenus que tu as partagés avec tout le monde
          (aliments, recettes) sont conservés, mais sans ton nom.
        </p>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Cookies</h2>
        <p>
          Un seul cookie, indispensable : celui qui te garde connecté·e. Aucun cookie de mesure
          d'audience ni de publicité.
        </p>
      </section>
    </main>
  );
}
