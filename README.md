# 🎙️ Vysílačka – hlasový lektor němčiny

Mobilní webová aplikace na procvičování německé konverzace (úroveň A1) na cestách.
Držíš tlačítko, mluvíš německy, pustíš – lektor tě česky opraví a německy odpoví další otázkou.

**▶ Spustit:** https://sirokyo8.github.io/german-chat/

## Jak to funguje
- **Rozpoznávání řeči:** Web Speech API prohlížeče (`de-DE`)
- **Lektor:** Google Gemini (`gemini-2.5-flash`)
- **Hlas:** `speechSynthesis` prohlížeče (německý hlas)

Celá aplikace je jeden soubor `index.html`, bez buildu.

## Co potřebuješ
1. **Chrome na Androidu** nebo **Safari na iOS** (desktopový Chrome funguje taky).
2. **Gemini API klíč** zdarma z [Google AI Studio](https://aistudio.google.com/apikey).
   Vloží se přes ozubené kolo v aplikaci a uloží se **jen v tvém prohlížeči** (localStorage).
   Posílá se výhradně na Google Gemini API.

## Tipy
- Rychlost čtení nastavíš posuvníkem (0.5–1.2×).
- 🔊 u zprávy přehraje větu znovu, ↻ vpravo dole zopakuje poslední.
- ⌨️ vlevo dole přepne na psaní (když je kolem hluk).
- Na počítači funguje jako vysílačka i mezerník.
- Pokud lektor mluví anglickým přízvukem, nainstaluj si v telefonu německý hlas
  (Nastavení → Převod textu na řeč / Mluvený obsah).
