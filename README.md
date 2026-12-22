# Årets profet

En enkel quiz-side for vennegjengen. Alle med lenken skriver inn navnet sitt og svarer.
Svarene er skjult til du avslører dem fra admin-siden, og da ser alle en oppsummering
(per spørsmål og per person).

- `index.html` er quizen, og lenken du deler.
- `admin.html` er der du ser hvem som har svart, sletter dobbeltsvar og avslører svarene.
- `config.js` inneholder spørsmål, tittel og Supabase-nøkler. Det er bare denne filen du trenger å endre.
- `supabase/setup.sql` setter opp databasen.

## Oppsett (ca. 15 minutter)

### 1. Lag databasen i Supabase
1. Lag en gratis konto på <https://supabase.com> og opprett et nytt prosjekt.
2. Gå til **SQL Editor**, lim inn hele `supabase/setup.sql` og trykk **Run**.
3. Hent admin-koden ved å kjøre dette i SQL Editor:
   ```sql
   select admin_code from public.settings;
   ```
   Hvis du heller vil velge koden selv, kjør
   `update public.settings set admin_code = 'en-lang-hemmelig-kode';`.
   Ikke skriv admin-koden inn i noen fil i repoet. Repoet og siden er offentlige.

### 2. Koble siden til databasen
1. I Supabase finner du **Project URL** og nøkkelen under **Project Settings → API Keys**.
   Bruk *publishable key* (`sb_publishable_…`), eller *anon key* hvis prosjektet ditt bare har den.
   Ikke bruk `secret`- eller `service_role`-nøkkelen.
2. Lim inn URL og nøkkel i `config.js` (`supabaseUrl` og `supabaseKey`).
3. Skriv inn spørsmålene i `config.js` under `sections`. Spørsmålene er ordnet i deler, og en del
   kan ha temaer. Typene er `yesno`, `choice`, `text`, `longtext`, `number` og `multitext`.
   `help` er en forklaring under spørsmålet, og `points` er hvor mange poeng det gir.
   Kommentarene øverst i `sections` forklarer alle feltene.
4. Introduksjonen, datoene og reglene står i `intro`. I teksten blir `{spm:ID}` byttet ut med
   riktig spørsmålsnummer. Siden summerer maks poeng, men selve poengutregningen gjør dere
   når året er omme, for eksempel i den eksporterte CSV-fila.
5. Svarfristen som faktisk gjelder, ligger i databasen (`settings.deadline`, satt i `setup.sql`).
   Da stenges innsendingen, og svarene blir automatisk synlige for alle. `deadline` i
   `config.js` brukes bare som reserve. Vil du flytte fristen, endrer du den begge steder, og i
   SQL Editor kjører du `update public.settings set deadline = '2026-12-30 23:59:59+01';`.

### 3. Test lokalt (valgfritt)
```
python -m http.server 8000
```
Åpne <http://localhost:8000>. Admin-siden ligger på <http://localhost:8000/admin.html>.
Slett testsvarene fra admin-siden før du deler lenken.

### 4. Publiser på GitHub Pages
1. Commit og push til GitHub.
2. Gå til repoet → **Settings → Pages**. Under *Build and deployment* velger du
   **Deploy from a branch**, deretter `main` og `/ (root)`, og trykker **Save**.
3. Etter ett minutt eller to ligger siden på `https://<brukernavn>.github.io/aarets_profet/`.
   Del den lenken med gjengen. Admin-siden ligger på `…/aarets_profet/admin.html`.

## Slik fungerer det
- Nettleseren har aldri direkte tilgang til tabellene. Den kan bare kalle funksjonene i
  `setup.sql`, og `quiz_results()` gir ingenting før svarene er avslørt.
  Ingen kan altså lure seg til å se svarene ved å åpne utviklerverktøyene.
- Svarene avsløres automatisk når svarfristen går ut. Du kan også avsløre dem tidligere med
  **Avslør** på admin-siden.
- Før avsløringen ser alle *hvem* som har svart, men ikke *hva* de har svart.
- Et navn kan bare brukes én gang. Hvis noen sender inn feil, sletter du svaret deres
  på admin-siden, og så kan de svare på nytt.
- Etter fristen eller avsløringen tas det ikke imot flere svar. Skjuler du svarene igjen
  før fristen, åpner innsendingen seg igjen. Skjuler du dem etter fristen, slås den
  automatiske avsløringen av.
- Svarene lagres som utkast i nettleseren mens folk fyller ut, så de mister dem ikke
  hvis siden lastes på nytt.
- Hvert spørsmål har en fast `id`. Du kan rette skrivefeil i spørsmålsteksten etter at folk har
  begynt å svare, men ikke endre `id`.

## Verdt å vite
- Gratisprosjekter i Supabase settes på pause etter en uke uten aktivitet. Mens prosjektet
  står på pause, viser siden en feilmelding. Da trykker du **Restore** i Supabase-dashbordet.
  Det går bare innen 90 dager. Etter det kan du laste ned en sikkerhetskopi, men ikke starte
  prosjektet igjen. Last derfor ned svarene fra admin-siden når de er avslørt
  (**Eksporter resultatene**, som CSV for Excel eller som JSON).
- Vil du kjøre en ny runde neste år, sletter du gamle svar i SQL Editor med
  `truncate public.submissions; update public.settings set revealed = false;`

## Poengtavle gjennom året

**Svarene.** Etter fristen laster du ned svarene fra admin-siden («Last ned JSON») og legger fila i repoet som
`svar.json` (foreldrequizen: `foreldre/svar.json`). Siden leser da svarene fra fila og trenger ikke databasen lenger.
NB: repoet er offentlig, så svarene blir liggende åpent på GitHub.

**Fasiten** føres i et Google-ark med én fane per del: `Verden` (Del 1, felles for begge quizene),
`Venner` og `Foreldre` (resten). Hver fane publiseres som CSV (Fil → Del → Publiser på nettet → fanen → CSV),
og adressene står i `fasitUrl` i config.js. Kolonner:

| Kolonne | Innhold |
|---|---|
| `id` | spørsmålets id (ikke endre) |
| `fasit` | riktig svar. Tomt = ikke avgjort. Flere riktige svar skilles med `;` (f.eks. dødsfall: `Dolly Parton; Kong Harald`) |
| `avgjort` | `ja` når svaret er endelig. Ja/Nei- og valgspørsmål regnes som avgjort så snart fasit er fylt ut |
| `poeng` | manuelle poeng som overstyrer utregningen: `Even: 5; Tina: 3` (brukes på profetien og i tvilstilfeller) |
| `dato` | når det skjedde, f.eks. `14.03.2027` (vises under «Siste nytt») |
| `kommentar` | valgfri forklaring |

Poengene regnes ut i nettleseren hver gang siden åpnes. Tekstsvar tåler små skrivefeil, bare fornavn
(hvis det er entydig) og bare etternavn. Google oppdaterer det publiserte arket etter ca. 5 minutter.
