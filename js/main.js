/* ==========================================================================
   ESTEVES & FILS · Maquette SOL·IA
   Script léger : menu mobile, en-tête au défilement, apparitions au scroll.
   Règle maison : jamais d'apparition sur un conteneur long de texte,
   uniquement sur des éléments courts et individuels.
   ========================================================================== */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var motionOff = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------------------
     Menu mobile
     ---------------------------------------------------------------------- */
  var burger = document.querySelector(".burger");
  var nav = document.getElementById("nav");

  function fermerMenu() {
    if (!burger || !nav) { return; }
    burger.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    document.body.classList.remove("is-locked");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var ouvert = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", ouvert ? "false" : "true");
      nav.classList.toggle("is-open", !ouvert);
      document.body.classList.toggle("is-locked", !ouvert);
    });

    // Fermeture au clic sur un lien du menu
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { fermerMenu(); }
    });

    // Fermeture à la touche Échap
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { fermerMenu(); }
    });

    // Retour au bureau : on referme pour éviter un état incohérent
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 900) { fermerMenu(); }
    });
  }

  /* ----------------------------------------------------------------------
     En-tête : fond plein dès que la page défile
     ---------------------------------------------------------------------- */
  var header = document.querySelector(".header");
  if (header) {
    var majHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    majHeader();
    window.addEventListener("scroll", majHeader, { passive: true });
  }

  /* ----------------------------------------------------------------------
     Apparitions au défilement
     ---------------------------------------------------------------------- */
  var cibles = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if (!cibles.length) { return; }

  if (motionOff) {
    cibles.forEach(function (el) { el.classList.add("is-in"); });
    return;
  }

  /* Balayage plutôt qu'un IntersectionObserver : un saut de défilement rapide
     ou une arrivée sur une ancre laissait des blocs invisibles à vie, parce que
     l'observateur ne repasse jamais sur un élément déjà dépassé vers le haut.
     Ici, tout ce qui est visible OU déjà dépassé s'affiche, sans exception. */
  function balayer() {
    var hauteur = window.innerHeight;
    /* Onglet masqué ou pas encore mis en page : hauteur nulle, aucun repère
       fiable. On révèle tout plutôt que de laisser une page blanche. */
    var aveugle = hauteur <= 0;
    /* Arrivé en bas de page, plus rien ne doit rester caché. */
    var enBas = (window.pageYOffset + hauteur) >= (document.documentElement.scrollHeight - 2);
    for (var i = cibles.length - 1; i >= 0; i--) {
      if (aveugle || enBas || cibles[i].getBoundingClientRect().top < hauteur * 0.92) {
        cibles[i].classList.add("is-in");
        cibles.splice(i, 1);
      }
    }
    if (!cibles.length) {
      window.removeEventListener("scroll", balayer);
      window.removeEventListener("resize", balayer);
    }
  }

  /* Pas de requestAnimationFrame ici : dans un onglet en arrière-plan, la boucle
     d'animation est suspendue et un drapeau d'attente resterait bloqué à vie.
     Le balayage direct suffit largement, la liste se vide au fur et à mesure. */
  window.addEventListener("scroll", balayer, { passive: true });
  window.addEventListener("resize", balayer);
  window.addEventListener("load", balayer);
  /* Chargement dans un onglet en arrière-plan : on rebalaye quand la page
     redevient visible (aucun scroll ni resize n'arrive dans un onglet caché). */
  document.addEventListener("visibilitychange", balayer);
  window.addEventListener("pageshow", balayer);
  balayer();

  /* Filet de sécurité de démonstration : quoi qu'il arrive, plus rien ne
     reste invisible après 5 secondes. Mieux vaut perdre une animation que
     montrer une page blanche. */
  setTimeout(function () {
    for (var i = cibles.length - 1; i >= 0; i--) {
      cibles[i].classList.add("is-in");
    }
    cibles.length = 0;
  }, 5000);
})();
