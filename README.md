# 🎙️ Vysílačka – hlasový lektor němčiny

Mobilní webová aplikace na procvičování německé konverzace (úroveň A1) na cestách.
Držíš tlačítko, mluvíš německy, pustíš – lektor tě česky opraví a německy odpoví další otázkou.

**▶ Spustit:** https://sirokyo8.github.io/german-chat/

## Jak to funguje
- **Rozpoznávání řeči:** Web Speech API prohlížeče (`de-DE`)
- **Lektor:** Google Gemini. Aplikace si od Googlu zjistí, které modely tvůj klíč nabízí, a použije
  nejnovější Flash. Když je model přetížený (503), vyřazený (404) nebo vyčerpal limit (429), zkusí
  další. Model jde zvolit i ručně v nastavení.
- **Hlas:** `speechSynthesis` prohlížeče (německý hlas); když v zařízení žádný německý hlas není
  (typicky desktopový Linux), přehraje se záložně hlas Google Translate přes `<audio>`.

Celá aplikace je jeden soubor `index.html`, bez buildu.

## Funkce pro začátečníky
- **Přeložit** – pod každou větou lektora je český překlad na klepnutí.
- **Nápověda** – 3 jednoduché vzorové odpovědi (německy + česky) s přehráním výslovnosti.
- **Dva režimy rozpoznávání řeči** (v nastavení):
  - *Prohlížeč* – rychlé, s živým přepisem, rozumí jen němčině.
  - *Gemini (nahrávka)* – nahrávka (WAV 16 kHz) jde přímo do Gemini: upozorní na chybnou
    výslovnost a rozumí i češtině („jak se řekne…?“). O chvilku pomalejší.
- **Hovor** – přepínač „Vysílačka / Hovor“: v hovoru nemusíš nic držet. Aplikace pozná, kdy mluvíš
  a kdy jsi domluvil (délka pauzy jde nastavit), zaváhání typu „ehm“ nebere jako konec a lektor
  ti napoví chybějící slovo. Po delším tichu sama nabídne nápovědu. Klepnutí na velké tlačítko
  odešle hned / přeskočí lektora / zavěsí.
- **Světlý a tmavý režim** (tlačítko v hlavičce nebo v nastavení, i podle systému).
- **Oprava zprávy** – „Upravit“ u poslední zprávy vrátí poslední výměnu a dá text do pole k opravě.
  U rozpoznávání v prohlížeči se přepis nejdřív ukáže k kontrole (vypnutelné v nastavení).
- **Diktovací klávesnice** (Gboard, Wispr Flow…) fungují v textovém poli (tlačítko klávesnice vlevo dole).
- **Nezhasínat displej** během konverzace (Wake Lock; po 5 minutách nečinnosti se uvolní).

## Co potřebuješ
1. **Chrome na Androidu** nebo **Safari na iOS** (desktopový Chrome funguje taky).
2. **Gemini API klíč** zdarma z [Google AI Studio](https://aistudio.google.com/apikey).
   Vloží se přes ozubené kolo v aplikaci a uloží se **jen v tvém prohlížeči** (localStorage).
   Posílá se výhradně na Google Gemini API.

## Tipy
- Rychlost čtení nastavíš posuvníkem (0.5–1.2×).
- 🔊 u zprávy přehraje větu znovu, ↻ vpravo dole zopakuje poslední.
- ⌨️ vlevo dole přepne na psaní (když je kolem hluk).
- Bezplatný limit Gemini je omezený (počet dotazů za den); nápověda je také jeden dotaz.
- Na počítači funguje jako vysílačka i mezerník.
- Pokud lektor mluví anglickým přízvukem, nainstaluj si v telefonu německý hlas
  (Nastavení → Převod textu na řeč / Mluvený obsah).

## Bezpečnost
- Stránka **nenačítá žádný cizí kód**: Tailwind CSS je předkompilovaný a vložený přímo do `index.html`.
- **Content Security Policy** dovolí spustit jen vložený skript (ověřený SHA-256 otiskem)
  a síťová spojení (fetch) jen na `generativelanguage.googleapis.com`. API klíč tak technicky nemůže odejít jinam.
  Audio smí jen z `translate.google.com` (záložní hlas – posílá se tam jen německý text lektora).
- Stránka neposílá `Referer`; požadavek na Gemini posílá jen origin (kvůli omezení klíče na web).
- Text od uživatele i od modelu se vkládá jen jako text (`textContent`), nikdy jako HTML.
- Aplikace se nespustí uvnitř cizí stránky (ochrana proti clickjackingu).
- Klíč jde volitelně držet jen do zavření panelu (`sessionStorage`) místo trvalého uložení.

**Doporučení pro klíč:** projekt bez zapnuté fakturace, v Google Cloud Console omezit klíč
jen na *Generative Language API* a případně na web `https://sirokyo8.github.io/*`.

> ⚠️ Všechny GitHub Pages projekty účtu `sirokyo8` sdílí jeden origin `sirokyo8.github.io`,
> a tedy i `localStorage`. Nepublikuj na Pages pod tímto účtem cizí nebo neprověřený kód,
> případně pro Vysílačku použij vlastní doménu.

## Úpravy a build
Po každé úpravě `index.html` spusť:

```
node tools/build.mjs
```

Skript znovu zkompiluje Tailwind (jen použité třídy) a přepočítá CSP otisky.
Bez toho by prohlížeč upravený skript kvůli CSP nespustil.
