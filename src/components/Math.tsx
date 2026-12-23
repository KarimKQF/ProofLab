/**
 * Rendu du texte mixte : français, LaTeX ($…$, $$…$$) et un Markdown restreint
 * (paragraphes, listes, gras, italique, titres, code). Avec `terms`, les notions du
 * dictionnaire deviennent cliquables (première occurrence de chaque notion seulement).
 */
import { memo, useMemo } from 'react';
import katex from 'katex';
import { useTermLinker, useTermTrack, type TermLinker, type TermsOption } from './glossary/context';
import type { DicoTrack } from '@/content/dictionnaire/types';

const cache = new Map<string, string>();
const KATEX_OUTPUT: 'html' | 'htmlAndMathml' = import.meta.env.MODE === 'test' ? 'html' : 'htmlAndMathml';

const FIN_KATEX = '</span></span>';
const BLOC = '<span class="base">';
/** « x ∈ » en fin de bloc : ce qui suit reste sur la même ligne s'il est court. */
const APPARTIENT = /<span class="mrel">[∈∉]<\/span>(?:<span class="mspace"[^>]*><\/span>)*<\/span>$/;
const signes = (bloc: string): string => bloc.replace(/<[^>]+>|\u200b/g, '');
const enParentheses = (t: string): boolean => t.split(/[(⟨]/).length > t.split(/[)⟩]/).length;
/**
 * KaTeX autorise une coupure après chaque relation et chaque « + ». Trois endroits où elle gêne : dans
 * une relation courte (« K ⊂ | V », « x ∈ | K »), dans une parenthèse courte (« (Bu − | g) »), et juste
 * après une formule en ligne, même devant une virgule ou un « ? » (le dernier bloc est donc rendu
 * insécable avec ce qui le suit). Partout ailleurs, la formule peut passer à la ligne.
 */
function coller(html: string, enLigne: boolean): string {
  if (!html.includes(BLOC) || !html.endsWith(FIN_KATEX)) return html;
  const [debut, ...blocs] = html.slice(0, -FIN_KATEX.length).split(BLOC);
  let out = debut!;
  for (let i = 0; i < blocs.length; i++) {
    const premier = i;
    let groupe = BLOC + blocs[i];
    let texte = signes(blocs[i]!);
    while (i + 1 < blocs.length) {
      const suite = signes(blocs[i + 1]!);
      const long = texte.length + suite.length;
      if (!(long <= 10 || (long <= 16 && enParentheses(texte)) || (suite.length <= 7 && APPARTIENT.test(blocs[i]!)))) break;
      groupe += BLOC + blocs[++i];
      texte += suite;
    }
    out += i > premier || (enLigne && i === blocs.length - 1) ? `<span class="colle">${groupe}</span>` : groupe;
  }
  return out + FIN_KATEX;
}

const JETON = /\\(?:begin|end)\{[^}]*\}|\\[a-zA-Z]+|\\[\s\S]|[{}]|[^\\{}]+/g;
/** Donne à `f` chaque jeton de premier niveau (hors accolades, \left…\right et tableaux) ; ceux qu'elle ne traite pas vont à `autre`. */
function auPremierNiveau(tex: string, f: (jeton: string, suivant: string | undefined) => boolean, autre: (jeton: string) => void) {
  let niveau = 0;
  const jetons = tex.match(JETON) ?? [];
  jetons.forEach((j, i) => {
    if (j === '{' || j === '\\left' || j.startsWith('\\begin')) niveau++;
    else if (j === '}' || j === '\\right' || j.startsWith('\\end')) niveau--;
    if (niveau !== 0 || !f(j, jetons[i + 1])) autre(j);
  });
}

/** Crochets qui ne bornent pas un intervalle : ceux dont la taille est imposée, et les options (« \\[4pt] », « \sqrt[3]{x} »). */
const TAILLE = /\\(?:left|right|middle|[bB]igg?[lrm]?)\s*$/;
const OPTION = /\\(?:\\|sqrt|xrightarrow|xleftarrow)\s*$/;
/**
 * Intervalles à la française. LaTeX lit « ] » comme une fin et « [ » comme un début : « \in]0,1[ » et
 * « ]0,T[\times\Omega » perdent alors leurs espaces. Chaque crochet reçoit ici son vrai rôle.
 */
export function intervalles(tex: string): string {
  const lieux: number[] = [];
  for (let i = tex.search(/[[\]]/); i >= 0 && i < tex.length; i++) {
    if (tex[i] !== '[' && tex[i] !== ']') continue;
    const avant = tex.slice(0, i);
    if (tex[i] === '[' && OPTION.test(avant)) i = Math.max(i, tex.indexOf(']', i));
    else if (!TAILLE.test(avant)) lieux.push(i);
  }
  const role = new Map<number, 'open' | 'close'>();
  const ouverts: number[] = [];
  for (let k = 0; k < lieux.length; k++) {
    const i = lieux[k]!;
    if (tex[i] === '[') ouverts.push(i);
    else if (ouverts.length) ouverts.pop();
    else if (k + 1 < lieux.length) {
      role.set(i, 'open');
      role.set(lieux[++k]!, 'close');
    }
  }
  // « [0,T[ » : deux crochets ouvrants qui ne se referment pas, une virgule entre eux.
  for (let k = 0; k + 1 < ouverts.length; k++) {
    const [i, j] = [ouverts[k]!, ouverts[k + 1]!];
    if (/^[^[\]]*[,;][^[\]]*$/.test(tex.slice(i + 1, j))) role.set(ouverts[++k]!, 'close');
  }
  if (!role.size) return tex;
  let out = '';
  let fin = 0;
  for (const [i, r] of [...role].sort(([x], [y]) => x - y)) {
    const avant = tex.slice(fin, i);
    // L'espace ajouté à la main pour compenser n'a plus lieu d'être.
    out += (r === 'open' ? avant.replace(/((?:\\(?:in|notin|subset|times|cup|cap|to)|[=,;:(])\s*)\\,\s*$/, '$1') : avant) + `\\math${r}{${tex[i]}}`;
    fin = i + 1;
  }
  return (out + tex.slice(fin)).replace(/(\\mathclose\{[[\]]\})\s*\\,\s*(?==|\\(?:in|subset|times|cup|cap|to)\b)/g, '$1');
}

/** Une formule trop longue peut aussi passer à la ligne après « ,\  ». */
function virgules(tex: string): string {
  let out = '';
  auPremierNiveau(tex, (j) => j === '\\ ' && /,\s*$/.test(out) && Boolean((out += '\\allowbreak\\ ')), (j) => (out += j));
  return out;
}

/**
 * Découpe une formule centrée à ses grands blancs (\quad, \qquad), puis chaque morceau devant ses
 * mots (« \ \text{ et }… »). Tout se suit sur une ligne quand il y a la place ; sur un écran étroit,
 * chaque morceau passe à la ligne entier. `blanc` : espace, en cadratins, avant le morceau.
 */
export function morceaux(tex: string): { blanc: number; parties: string[] }[] {
  const out: { blanc: number; parties: string[] }[] = [];
  let parties: string[] = [];
  let courant = '';
  let blanc = 0;
  const finirPartie = () => {
    if (courant.trim()) parties.push(courant.trim());
    courant = '';
  };
  const finir = (b: number) => {
    finirPartie();
    if (parties.length) {
      out.push({ blanc, parties });
      parties = [];
      blanc = 0;
    }
    blanc += b;
  };
  auPremierNiveau(
    tex,
    (j, suivant) => {
      if (j === '\\quad' || j === '\\qquad') finir(j === '\\quad' ? 1 : 2);
      else if (j === '\\ ' && suivant === '\\text') finirPartie();
      else return false;
      return true;
    },
    (j) => (courant += j),
  );
  finir(0);
  // « donc », « et » : le mot reste avec ce qu'il introduit.
  for (let i = out.length - 2; i >= 0; i--) {
    const m = out[i]!;
    if (m.parties.length > 1 || !/^\\text\{[^{}]*\}$/.test(m.parties[0]!)) continue;
    const suite = out.splice(i + 1, 1)[0]!;
    m.parties = [`${m.parties[0]}${suite.blanc > 1.5 ? '\\qquad ' : '\\quad '}${suite.parties[0]}`, ...suite.parties.slice(1)];
  }
  return out;
}

export function renderTex(tex: string, display: boolean): string {
  const key = `${display ? 'D' : 'I'}:${tex}`;
  let html = cache.get(key);
  if (html === undefined) {
    // htmlAndMathml : le MathML, masqué visuellement par KaTeX, est lu par les lecteurs d'écran.
    // Sous jsdom (tests), le MathML n'a pas de style et fait échouer le calcul des noms accessibles.
    const rendre = (t: string) => coller(katex.renderToString(virgules(intervalles(t)), { throwOnError: false, strict: 'ignore', output: KATEX_OUTPUT }), !display);
    const morceau = (contenu: string) => `<span class="morceau">${contenu}</span>`;
    const centre = (m: { parties: string[] }) => m.parties.map((t) => rendre(`\\displaystyle ${t}`));
    html = display
      ? `<span class="formule-bloc">${morceaux(tex)
          .map((m, i) => (i ? `<span style="word-spacing:${(m.blanc - 0.25).toFixed(2)}em"> </span>` : '') + morceau(m.parties.length > 1 ? centre(m).map(morceau).join(' ') : centre(m).join('')))
          .join('')}</span>`
      : rendre(tex);
    cache.set(key, html);
  }
  return html;
}

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Typographie française, appliquée au rendu : apostrophe courbe, et espace insécable avant
 * « ? », « ! », « : », « ; », « » », « % » ou après « « », pour qu'aucun signe n'ouvre une ligne.
 */
export function typographie(text: string): string {
  return text
    .split(/(`[^`]+`)/)
    .map((part) =>
      part.startsWith('`')
        ? part
        : part
            .replace(/(?<=\p{L})'(?=[\p{L}\d«*]|$)/gu, '’')
            .replace(/ (?=[?!:;»%])/g, '\u00a0')
            .replace(/« /g, '«\u00a0'),
    )
    .join('');
}

/** Indice ou exposant tapé hors d'une formule, comme « T_gG » ou « e^{iθ} » : il s'affiche en indice, pas tel quel. */
const INDICE = /(?<=[\p{L}\p{M}\d)\]|‖′⟩])([_^])(?:\{((?:[^{}]|\{[^{}]*\})*)\}|([\p{L}\d]))/gu;
const indices = (html: string): string =>
  html.replace(INDICE, (_tout, signe: string, groupe: string | undefined, seul: string | undefined) => {
    const balise = signe === '_' ? 'sub' : 'sup';
    return `<${balise}>${indices(groupe ?? seul ?? '')}</${balise}>`;
  });

const BAS = '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵦᵧ';
const BAS_ECRIT = '0123456789+−=()aehijklmnoprstuvxβγ';
const HAUT = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᴬᴮᴰᴴᴷᴺᴿᵀᵅᵝᵞᵡᵠ';
const HAUT_ECRIT = '0123456789+−=()abcdefghijklmnoprstuvwxyzABDHKNRTαβγχφ';
const EN_PETIT = new RegExp(`[${BAS}]+|[${HAUT}]+`, 'gu');
/**
 * « uₙ », « x₀ », « eᵗᴬ » : la police des figures n'a pas ces petits caractères Unicode, une autre les
 * dessine droits ou trop haut. Ils deviennent de vrais indices et exposants ; seuls « ¹²³ » et « ᵀ » restent.
 */
export const petitsCaracteres = (texte: string, ecrire: (signe: '_' | '^', contenu: string) => string): string =>
  texte.replace(EN_PETIT, (petit) => {
    if (/^(?:[¹²³]+|ᵀ)$/u.test(petit)) return petit;
    const bas = BAS.includes(petit[0]!);
    return ecrire(bas ? '_' : '^', [...petit].map((c) => (bas ? BAS_ECRIT[BAS.indexOf(c)] : HAUT_ECRIT[HAUT.indexOf(c)])).join(''));
  });
const petitsEnHtml = (html: string): string => petitsCaracteres(html, (signe, contenu) => (signe === '_' ? `<sub>${contenu}</sub>` : `<sup>${contenu}</sup>`));

/** Lettres qui, seules, sont des maths. « a » et « y » sont aussi des mots français : elles restent droites. */
const MATH = /^[A-Zb-xzΓΔΘΛΞΠΣΦΨΩα-ω]$/;
/** Après un chiffre, « 3D » ou « 2e » ne sont pas des produits ; « 3x » et « 2π » en sont. */
const APRES_CHIFFRE = /^[A-CE-Zkntuxzα-ω]$/;
const estMath = (lettre: string, avant: string, apres: string): boolean => {
  if (!MATH.test(lettre) || /[’'&.\u2011-]$/.test(avant) || /^[\p{M}\d’'°\u2011-]/u.test(apres)) return false;
  if (/\d$/.test(avant) && !APRES_CHIFFRE.test(lettre)) return false;
  // « p. 5 », « p.p. », « H. Brezis » ; mais « … et son vecteur v. Ensuite » finit une phrase.
  if (/^\.(?!$|[»)])/.test(apres)) return /[b-oq-zα-ω]/.test(lettre) && /^\. \p{Lu}/u.test(apres);
  if (/(?:^|[\s*])\($/.test(avant) && apres.startsWith(')')) return false; // « (b) », « (P) »
  if (/(?:mondes?|parties?|tomes?|types?|chapitres?|livres?|touches?|voies?)[ \u00a0]$/i.test(avant)) return false; // « monde V »
  return !(lettre === 'A' && /^ (?:priori|posteriori|fortiori)/.test(apres)) && !(lettre === 'Y' && /^ a[- ]/.test(apres));
};
/** « a » et « y » sont des maths à côté d'un signe (« y = 0 », « a(u, v) », « (a, b) »), jamais quand seul un mot français les touche. */
const ayMath = (avant: string, apres: string, figure: boolean): boolean => {
  if (apres.startsWith('-') || (!figure && /(?:^|[\s*])\($/.test(avant) && apres.startsWith(')'))) return false; // « a-t-il », « (a) »
  if (/^(?:[ \u00a0]?[=≤≥<>∈→×·+−]|[(\p{No}])/u.test(apres) || /[=≤≥<>∈→×·+−][ \u00a0]?$/.test(avant)) return true;
  if (/[\p{L}»][ \u00a0]$/u.test(avant) || /^[ \u00a0][\p{L}«]/u.test(apres)) return false;
  return figure || /(?:[(,/|‖][ \u00a0]?|[)\p{No}])$/u.test(avant) || /^[ \u00a0]?[/|‖]/.test(apres);
};

type Classe = 'lettre' | 'lettre-droite' | 'lettre-double' | 'lettre-ronde' | 'lettre-gothique';
export interface Bout {
  s: string;
  /** Lettre dessinée comme dans une formule : penchée, sauf les capitales grecques. */
  classe?: Classe;
}
/** « ℝ », « 𝒟 », « 𝔤 » : absents de la police du texte. KaTeX a les siens, rangés sous la lettre ordinaire. */
const DESSIN = new Map<string, Bout>();
const dessiner = (classe: Classe, unicode: string, lettres: string) => [...unicode].forEach((c, i) => DESSIN.set(c, { s: [...lettres][i]!, classe }));
dessiner('lettre-double', 'ℂℍℕℙℚℝℤ', 'CHNPQRZ');
dessiner('lettre-ronde', '𝒜𝒟ℰℱ𝒢ℋℒ𝓔𝓗', 'ADEFGHLEH');
dessiner('lettre-gothique', '𝔤𝔥𝔨𝔭𝔱', 'ghkpt');
dessiner('lettre-droite', 'ℓ', 'ℓ');
/** Deux lettres qui se suivent sans être un produit : mots français, fonctions, groupes classiques. */
const MOT_COURT = /^(?:[AÀàa][iu]?|[CcDdLlMmNnSsTtJj]e|[LlMmSsTt]a|[Dd]u|[EeEÉé][tnsu]|[IiOo][ln]|[Oo][ur]|[Oo]ù|[Uu]n|[SsNn]i|[Tt]u|[VvNnSsPp]u|va|as|ln|tr|id|ad|so|su|sl|gl|sp|Id|Ad|Re|Im|SU|SO|GL|SL|Sp|Cl|PV)$/;
/** Avec un indice, « Tuₙ » et « Teₙ » ne sont plus des mots ; ceux-ci restent des noms de fonctions ou de groupes. */
const FONCTION = /^(?:ln|tr|id|ad|pr|so|su|sl|gl|sp|Id|Ad|Re|Im|SU|SO|GL|SL|Sp|Cl|PV)$/;
const VOISIN = '=≠≈≤≥<>∈⊂→↦×·∘+−';
/** « λu », « dθ », « tX », « AB + BA », « Au = f » : des produits de lettres. « ln », « tr » et les mots restent droits. */
const produit = (mot: string, avant: string, apres: string, figure: boolean): boolean => {
  if (!/^[A-Za-zΑ-Ωα-ω]{2,3}$/.test(mot)) return false;
  if (/[α-ω]/.test(mot) || /^[a-z][A-Z][a-z]?$/.test(mot) || /^d[b-df-np-tv-z]$/.test(mot)) return true;
  if (apres.startsWith('_')) return mot.length === 2 && !FONCTION.test(mot);
  const signe = new RegExp(`[${VOISIN}][ \\u00a0]?$`).test(avant) || new RegExp(`^[ \\u00a0]?[${VOISIN}]`).test(apres);
  if (figure && mot.length === 2 && !(avant + apres).trim()) return mot === 'Au' || !MOT_COURT.test(mot);
  if (mot === 'Au' || mot === 'Tu') return signe;
  if (mot === 'du') return apres.startsWith('/');
  return mot.length === 2 && !MOT_COURT.test(mot) && (signe || /^[²³ₐ-ₜ₀-₉ᵀ′]/.test(apres) || (/\p{L}\($/u.test(avant) && /^[),]/.test(apres)));
};
/** Sépare les lettres isolées, qui sont des maths, du reste du texte. `figure` : le texte est une étiquette ; `suite` : « _ » si un indice le suit. */
export function bouts(texte: string, figure = false, suite = ''): Bout[] {
  const out: Bout[] = [];
  let fin = 0;
  const jusqua = (i: number) => {
    if (i > fin) out.push({ s: texte.slice(fin, i) });
    fin = i;
  };
  for (const m of texte.matchAll(/[\p{Lu}\p{Ll}]+/gu)) {
    const mot = m[0];
    const [avant, apres] = [texte.slice(0, m.index), texte.slice(m.index + mot.length) + suite];
    const speciale = [...mot].some((c) => DESSIN.has(c));
    const seule = mot.length === 1 && (estMath(mot, avant, apres) || (/^[ay]$/.test(mot) && ayMath(avant, apres, figure)));
    if (!speciale && !seule && !produit(mot, avant, apres, figure)) continue;
    jusqua(m.index);
    for (const s of mot) out.push(DESSIN.get(s) ?? { s, classe: /[Γ-Ω]/.test(s) ? 'lettre-droite' : 'lettre' });
    fin = m.index + mot.length;
  }
  jusqua(texte.length);
  return out;
}
const enHtml = (texte: string, figure = false, suite = ''): string => bouts(texte, figure, suite).map(({ s, classe }) => (classe ? `<i class="${classe}">${s}</i>` : s)).join('');

/** « Si X et Y sont dans D » : les lettres isolées prennent le dessin qu'elles ont dans les formules voisines. */
export function lettresSeules(html: string): string {
  let code = false;
  return html
    .split(/(<[^>]+>)/)
    .map((m, i, tous) => {
      if (m.startsWith('<')) {
        if (/^<\/?code>$/.test(m)) code = m === '<code>';
        return m;
      }
      return code ? m : enHtml(m, false, tous[i + 1] === '<sub>' ? '_' : '');
    })
    .join('');
}

/** Étiquette d'une vue en relief : indices, exposants et lettres, comme dans les figures planes. */
export const etiquetteHtml = (text: string): string =>
  indices(petitsEnHtml(escapeHtml(text)))
    .split(/(<[^>]+>)/)
    .map((m, i, tous) => (m.startsWith('<') ? m : enHtml(m, true, tous[i + 1] === '<sub>' ? '_' : '')))
    .join('');

function inlineMarkdown(text: string): string {
  return escapeHtml(typographie(text))
    .split(/(`[^`]+`)/)
    .map((part) => (part.startsWith('`') ? part : indices(petitsEnHtml(part))))
    .join('')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

/** Liaison des notions pour un rendu donné (parcours, exclusions, occurrences déjà liées). */
interface InlineLink {
  text: (html: string) => string;
  math: (tex: string) => string | undefined;
  track?: DicoTrack;
  seen: Set<string>;
  exclude?: ReadonlySet<string>;
}

function makeLink(linker: TermLinker | null, terms: TermsOption | undefined, track: DicoTrack | undefined): InlineLink | undefined {
  if (!linker || !terms) return undefined;
  const exclude = typeof terms === 'object' && terms.exclude ? new Set(terms.exclude) : undefined;
  const seen = new Set<string>();
  return {
    text: (html) => linker.text(html, { track, exclude, seen }),
    math: (tex) => {
      const id = linker.math(tex, track);
      if (!id || exclude?.has(id) || seen.has(id)) return undefined;
      seen.add(id);
      return id;
    },
    track,
    seen,
    exclude,
  };
}

/** Parenthèse, guillemet ou « l’ » juste avant une formule : ils restent sur sa ligne. */
const OUVRANT = /(?:[([«]\u00a0?)+$|(?:[([«]\u00a0?)*(?<!\p{L})\p{L}{1,9}’$/u;

/** Découpe un texte en segments, en respectant \$ et les formules. */
function inlineToHtml(src: string, link?: InlineLink): string {
  const parts = src.split(/(\$\$[\s\S]*?\$\$|\$[^$]+\$)/g);
  return parts
    .map((p, i) => {
      if (p.startsWith('$$') && p.endsWith('$$') && p.length >= 4) return renderTex(p.slice(2, -2), true);
      if (p.startsWith('$') && p.endsWith('$') && p.length >= 2) {
        const tex = p.slice(1, -1);
        const html = renderTex(tex, false);
        const id = link?.math(tex);
        return id
          ? `<span role="button" tabindex="0" class="term-link term-math" data-term="${id}"${link?.track ? ` data-track="${link.track}"` : ''}>${html}</span>`
          : html;
      }
      const md = inlineMarkdown(p);
      const html = lettresSeules(link ? link.text(md) : md);
      return /^\$[^$]/.test(parts[i + 1] ?? '') ? html.replace(OUVRANT, '<span class="colle">$&</span>') : html;
    })
    .join('');
}

/** Rendu Markdown limité, blocs inclus. */
export function markdownToHtml(src: string, link?: InlineLink): string {
  const out: string[] = [];
  const blocks = src.split(/\n\s*\n/);
  for (const block of blocks) {
    const lines = block.split('\n');
    const bullet = /^\s*[-*]\s+/;
    const num = /^\s*\d+[.)]\s+/;
    if (lines.every((l) => bullet.test(l))) {
      out.push(`<ul>${lines.map((l) => `<li>${inlineToHtml(l.replace(bullet, ''), link)}</li>`).join('')}</ul>`);
    } else if (lines.every((l) => num.test(l))) {
      out.push(`<ol>${lines.map((l) => `<li>${inlineToHtml(l.replace(num, ''), link)}</li>`).join('')}</ol>`);
    } else if (lines.length === 1 && /^#{1,6}\s/.test(lines[0]!)) {
      out.push(`<h3>${inlineToHtml(lines[0]!.replace(/^#{1,6}\s/, ''), link)}</h3>`);
    } else {
      out.push(`<p>${inlineToHtml(lines.join(' '), link)}</p>`);
    }
  }
  return out.join('');
}

function useLinkKey(terms: TermsOption | undefined): string {
  if (!terms) return '';
  return typeof terms === 'object' ? `x:${(terms.exclude ?? []).join(',')}` : 'oui';
}

/**
 * Formule ou texte mixte en ligne (sans balisage de bloc). `terms` rend les notions du
 * dictionnaire cliquables : à ne pas activer dans un bouton ou un lien.
 */
export const MathText = memo(function MathText({ text, className, terms }: { text: string; className?: string; terms?: TermsOption }) {
  const linker = useTermLinker();
  const track = useTermTrack();
  const key = useLinkKey(terms);
  const html = useMemo(() => inlineToHtml(text, makeLink(linker, terms, track)), [text, linker, track, key]);
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
});

/** Texte long : paragraphes, listes, formules en bloc. */
export const Prose = memo(function Prose({ text, className, terms }: { text: string; className?: string; terms?: TermsOption }) {
  const linker = useTermLinker();
  const track = useTermTrack();
  const key = useLinkKey(terms);
  const html = useMemo(() => markdownToHtml(text, makeLink(linker, terms, track)), [text, linker, track, key]);
  return <div className={`prose-math ${className ?? ''}`} dangerouslySetInnerHTML={{ __html: html }} />;
});

/** Formule isolée. */
export function Tex({ children, block = false }: { children: string; block?: boolean }) {
  const html = useMemo(() => renderTex(children, block), [children, block]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
