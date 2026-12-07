# Repères dans le code

Le code (pages et scripts) n'a pas de commentaires : tout ce qui est servi se
lit dans le code source, et le dépôt est public (règle du 5 décembre 2026, voir
`~/Developer/CLAUDE.md`). Les explications qui étaient en commentaires sont
ici, par fichier ; chacune est rattachée à la ligne de code qu'elle précédait
(entre accents graves). Les fichiers communs sont expliqués dans
`outils/communs/CODE.md`.

## `assets/css/chargement-balayage.css`

- `.a-avant { inset: 0; background: linear-gradient(180deg, #c9ccd1 0 55%` : Scène d’attente « avant / après » (base : assets/css/chargement.css, modèle outils/communs/) Une rue grise ; la poignée du comparateur balaie et révèle la même rue, verdie : arbres qui poussent, bande cyclable, passants.

## `assets/css/style.css`

- `color-scheme: light;` : Mode sombre (MAP-DESIGN-SYSTEM.md, section « Mode sombre »)
- `--forest-ink: var(--forest-dark);` : Texte des étiquettes de catégorie (fonds et pins gardent les -dark)
- `@media (prefers-color-scheme: dark) {` : Valeurs du « dashboard verre » (requetes-311/docs/glass.css).
- `.progressive-img {` : Bouton « i » tout à droite, après le filtre d Inter s fetched, without any layout shift.
- `.about-person-ligne { display: flex; align-items: center; gap: 8px; }` : Bouton « Don » à côté de chaque élu (lien propre à chacun, dans index.html)
- `@media (max-width: 480px) {` : « Supporter » ne tient pas à côté du texte de l écran, span.sr-only).
- `@media (min-width: 761px) {` : Desktop: Gabriel left, Alex right, to match the credits label order.
- `.credits-badge { padding: 6px 8px 6px 6px; bottom: 82px; }` : Sits above the intro toast (bottom:18px, up to two lines tall) so the two floating elements never overlap in the bottom-left corner.
- `:root { --gap: 10px; --header-h: 104px; }` : Too many controls for one row at phone widths: wrap into two rows inside the same floating header card — branding/actions on top, the borough filter full-width underneath.

## `assets/js/app.js`

- `function pinTypesOf(pt) {` : A point can belong to several categories (e.g. a street that's both "espace-pieton" and "vegetalisation"). `types` is the array form; the older singular `type` field is still read for any point that hasn't been migrated. The first entry is the "primary" type, used wherever a point can only show one color/icon (map pin, popup button).
- `}` : Fond de carte : OpenFreeMap (Positron, ou Dark en mode sombre), posé par assets/vendor/carte/carte.js
- `const SCENE_BALAYAGE = '<span class="a-avant"></span><span class="a-ap` : Animation d'attente (base commune assets/js/chargement.js, scène assets/css/chargement-balayage.css) : le comparateur révèle la rue verdie.
- `const headerClearance = Math.ceil(document.querySelector('.site-header` : Leaflet's popup pane lives inside .leaflet-map-pane, which has its own position+z-index+transform and therefore its own stacking context no z-index on the popup can ever escape above the floating header, which lives outside that context. Pan the map instead, so a popup never opens underneath the header/sidebar in the first place.
- `if (points.length) {` : Frame every point by default instead of a hand-picked zoom/center avoids re-tuning this each time a point lands in a new, farther-out borough (e.g. Ville-Marie, Le Sud-Ouest).
- `} catch (err) {` : localStorage indisponible (navigation privée, etc.)
- `function shareUrl(id) {` : Lien partagé : la page statique lieu/<id>/ porte l'aperçu (image, titre) propre au lieu pour les réseaux sociaux, puis redirige vers ?lieu=<id>.
- `const handleX = rect.width * currentPct / 100;` : Fade each date badge out over BADGE_FADE_RANGE px as the handle approaches/covers it, instead of snapping to hidden at a fixed point.
- `if (e.target.closest('.ba-fullscreen-btn')) return;` : Pointer capture retargets the subsequent click to `root`, so a press starting on the fullscreen button would never reach its own click handler — let that button handle its own clicks instead of starting
- `function smallerDimsRatio(afterDim, beforeDim) {` : Match the container to the smaller photo's format so both images share the same crop shape — the larger one gets cropped (via object-fit: cover) to fit, the smaller one is never touched.
- `function resolveComparisonRatio(root, pt, cb) {` : Resolves the comparison aspect ratio instantly from the LQIP manifest (which already knows each photo's real dimensions) when available, falling back to waiting on the actual <img> elements otherwise.
- `window.dispatchEvent(new Event('resize'));` : The slider was measured (handle position, badge fade) at its pre-fit size — often 0×0, before this explicit width/height landed. Re-trigger that measurement now that the real box size is known.

## `confidentialite.html`

- `@media (prefers-color-scheme: dark) {` : Mode sombre : valeurs du dashboard verre (MAP-DESIGN-SYSTEM.md)

## `index.html`

- `<link rel="stylesheet" href="assets/vendor/carte/maplibre-gl.css?v=1.0` : Composant de carte commun (API de Leaflet dessinée par MapLibre, fond OpenFreeMap), hébergé dans le dépôt
- `<button class="about-btn" id="about-btn" aria-label="À propos de ce pr` : Bouton « i » tout à droite, en dernier (MAP-DESIGN-SYSTEM.md, « Structure de la page »)
- `if ('serviceWorker' in navigator) {` : Ancien service worker (cache des tuiles OSM) : sw.js se désinstalle maintenant lui-même

## `sw.js`

- `self.addEventListener('install', () => self.skipWaiting());` : Ancien service worker qui mettait en cache les tuiles d'OpenStreetMap. Le fond de carte vient maintenant d'OpenFreeMap (tuiles vectorielles, déjà mises en cache par le navigateur) : ce fichier efface l'ancien cache et se désinstalle chez les visiteurs qui l'avaient. À garder quelques mois, puis supprimer.

# Scripts, tests et automatisation

Ancien texte d'en-tête de chaque fichier, puis les repères rattachés à une fonction
ou à une ligne de code.

## `scripts/generate-lqip.py`

```text
Regénère data/image-lqip.json : pour chaque photo référencée dans
data/points.json, génère une minuscule vignette floutée encodée en base64
(utilisée comme placeholder pendant le chargement de la vraie image) ainsi
que ses dimensions réelles (utilisées pour calculer le ratio du comparateur
avant/après sans attendre le chargement des photos).

Nécessite Pillow (`pip install Pillow`). À relancer après avoir ajouté ou
remplacé des photos dans data/points/.

Usage : python3 scripts/generate-lqip.py
```

## `scripts/generate-pages.py`

```text
Génère une page de partage par lieu dans lieu/<id>/ :

- lieu/<id>/index.html : porte les balises Open Graph / Twitter propres au
  lieu (titre, description, image) pour que l'aperçu soit le bon quand on
  colle le lien sur Facebook, iMessage, etc. (ces plateformes n'exécutent
  pas le JavaScript), puis redirige le visiteur vers la carte avec le
  panneau du lieu ouvert (/?lieu=<id>).
- lieu/<id>/og.jpg : image d'aperçu 1200×630, photos avant | après côte à
  côte.

Met aussi à jour sitemap.xml et supprime les dossiers de lieux retirés de
data/points.json.

Nécessite Pillow (`pip install Pillow`). Relancé automatiquement par
.github/workflows/generer-pages.yml à chaque modification de
data/points.json ou des photos.

Usage : python3 scripts/generate-pages.py
```

## `scripts/integrate_submission.py`

```text
Intègre une soumission publique créée via un des gabarits d'issue GitHub :
« Proposer un nouveau lieu » (ajoute une entrée dans data/points.json) ou
« Proposer une modification » (met à jour une entrée existante). Lequel des
deux est déterminé par la présence du champ « Lien du lieu à modifier ».

Appelé par le workflow .github/workflows/integrer-lieu.yml quand le label
d'approbation est ajouté sur une issue. Pas destiné à un usage manuel.

Variables d'environnement attendues :
  ISSUE_BODY   corps markdown de l'issue (rendu des réponses au gabarit)
  ISSUE_NUMBER numéro de l'issue
  ERROR_FILE   chemin où écrire un message d'erreur lisible en cas d'échec
```

- `parse_issue_body()` : Découpe le corps markdown d'une issue-form en {libellé: valeur}.
- `valeurs = {}` : sections[0] est le texte avant le premier titre (vide normalement)
- `m = re.search(r'!\[[^\]]*\]\((https?://[^\s)]+)\)', texte)` : GitHub insère du markdown (![alt](url)) pour un glisser-déposer, mais du HTML (<img src="url" ...>) pour certaines images collées (ex. captures d'écran redimensionnables) — les deux formes sont valides.
