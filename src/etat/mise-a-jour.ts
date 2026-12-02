/**
 * Mise à jour de l'application installée. Le service worker (vite-plugin-pwa, mode autoUpdate) installe
 * une nouvelle version en arrière-plan et en prend le contrôle aussitôt ; la page, elle, continuerait
 * d'afficher l'ancienne version jusqu'à l'ouverture suivante. On la recharge donc dès ce changement,
 * sauf pendant une séance ou un bilan, où le rechargement est reporté au retour sur un autre écran.
 * On vérifie aussi l'existence d'une nouvelle version chaque fois que l'application revient au premier plan.
 */

/** Écrans dont l'interruption ferait perdre l'exercice ou l'épreuve en cours. */
export const ecranProtege = (hash: string) => /^#\/(seance|bilan)(\/|$)/.test(hash);

export function surveillerMisesAJour(): void {
  if (!('serviceWorker' in navigator)) return;
  const sw = navigator.serviceWorker;
  // Première installation : aucun contrôleur au chargement, rien à recharger.
  const avaitControleur = Boolean(sw.controller);
  let enAttente = false;
  let recharge = false;

  const recharger = () => {
    if (recharge) return;
    recharge = true;
    window.location.reload();
  };

  sw.addEventListener('controllerchange', () => {
    if (!avaitControleur) return;
    if (ecranProtege(window.location.hash)) enAttente = true;
    else recharger();
  });

  window.addEventListener('hashchange', () => {
    if (enAttente && !ecranProtege(window.location.hash)) recharger();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    sw.getRegistration()
      .then((r) => r?.update())
      .catch(() => undefined);
  });
}
