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

  // Spørsmålene.
  //  id:       unik og fast nøkkel. Ikke endre den etter at folk har begynt å svare.
  //  type:     "text" (kort tekst), "longtext" (lang tekst), "number" eller "choice"
  //  options:  svaralternativer (kun for "choice")
  //  unit:     enhet som vises etter tallet (valgfritt, kun for "number")
  //  required: sett til false hvis spørsmålet kan hoppes over
  questions: [
    { id: "flytter", type: "text", text: "Hvem i gjengen flytter først i 2027?" },
    { id: "barn", type: "text", text: "Hvem i gjengen får (neste) barn først?" },
    {
      id: "ferie",
      type: "choice",
      text: "Hvor drar gjengen på tur sammen i 2027?",
      options: ["Syden", "Storby i Europa", "Hytta", "Fjellet", "Ingen tur, vi klarer ikke å bli enige"],
    },
    { id: "temp", type: "number", unit: "°C", text: "Hva blir høyeste temperatur målt i Oslo i juli?" },
    { id: "rente", type: "number", unit: "%", text: "Hva er styringsrenta ved utgangen av 2027?" },
    {
      id: "nyttaarsforsett",
      type: "choice",
      text: "Hvor lenge holder ditt nyttårsforsett?",
      options: ["Under én uke", "Ut januar", "Et halvt år", "Hele året"],
    },
    { id: "overraskelse", type: "longtext", text: "Årets store overraskelse blir …", required: false },
  ],
};
