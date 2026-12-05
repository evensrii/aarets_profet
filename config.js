// =====================================================================
// Innstillinger for quizen. Dette er den eneste filen du trenger å endre.
// =====================================================================
window.QUIZ_CONFIG = {
  // Fra Supabase: Project Settings → API Keys / Data API.
  // Begge disse er ment å være offentlige, så de kan ligge i repoet.
  // (Admin-koden skal derimot ALDRI stå her.)
  supabaseUrl: "https://gethqezawwzzfmggftsm.supabase.co",
  supabaseKey: "sb_publishable_yGDjoJF9UmYt8d_1jtVZqw_zeDEp20h",

  title: "Årets profet 2027",
  intro:
    "Spå hva som skjer i året som kommer! Svarene er hemmelige til alle har levert og de blir avslørt.",

  // Valgfritt: hvem som skal svare. Brukes til å vise hvem vi venter på.
  // La listen stå tom ([]) hvis du ikke vil bruke den.
  participants: [],

  // Generelle poengregler, vist øverst på siden. La listen stå tom ([]) for å skjule dem.
  rules: [
    "Poengene deles ut når året er omme, og den med flest poeng kåres til Årets profet.",
    "Hvert spørsmål viser hvor mange poeng det gir, og hvordan de beregnes.",
    "Tallspørsmål gir poeng etter hvor nær du er. Står flere like nær, får alle samme poeng.",
    "Ved poenglikhet vinner den som var nærmest på renta.",
  ],

  // Spørsmålene.
  //  id:       unik og fast nøkkel. Ikke endre den etter at folk har begynt å svare.
  //  type:     "text" (kort tekst), "longtext" (lang tekst), "number" eller "choice"
  //  options:  svaralternativer (kun for "choice")
  //  unit:     enhet som vises etter tallet (valgfritt, kun for "number")
  //  required: sett til false hvis spørsmålet kan hoppes over
  //  points:   maks poeng spørsmålet kan gi (valgfritt)
  //  scoring:  kort forklaring av hvordan poengene beregnes (valgfritt)
  questions: [
    {
      id: "flytter", type: "text",
      text: "Hvem i gjengen flytter først i 2027?",
      points: 3, scoring: "3 poeng for riktig person.",
    },
    {
      id: "barn", type: "text",
      text: "Hvem i gjengen får (neste) barn først?",
      points: 3, scoring: "3 poeng for riktig person.",
    },
    {
      id: "ferie", type: "choice",
      text: "Hvor drar gjengen på tur sammen i 2027?",
      options: ["Syden", "Storby i Europa", "Hytta", "Fjellet", "Ingen tur, vi klarer ikke å bli enige"],
      points: 2, scoring: "2 poeng for riktig alternativ.",
    },
    {
      id: "temp", type: "number", unit: "°C",
      text: "Hva blir høyeste temperatur målt i Oslo i juli?",
      points: 5, scoring: "5 poeng innenfor ±0,5 °C, 3 poeng innenfor ±1,5 °C, 1 poeng innenfor ±3 °C.",
    },
    {
      id: "rente", type: "number", unit: "%",
      text: "Hva er styringsrenta ved utgangen av 2027?",
      points: 5, scoring: "Nærmest får 5 poeng, nest nærmest 3 og tredje nærmest 1. Helt riktig gir 2 bonuspoeng.",
      bonus: 2,
    },
    {
      id: "nyttaarsforsett", type: "choice",
      text: "Hvor lenge holder ditt nyttårsforsett?",
      options: ["Under én uke", "Ut januar", "Et halvt år", "Hele året"],
      points: 2, scoring: "2 poeng hvis du treffer, og gjengen avgjør om du er ærlig.",
    },
    {
      id: "overraskelse", type: "longtext",
      text: "Årets store overraskelse blir …", required: false,
      points: 3, scoring: "Gjengen stemmer: 3 poeng til den beste spådommen som slår til.",
    },
  ],
};
