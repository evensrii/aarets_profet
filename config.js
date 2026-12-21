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

  // Etter dette tidspunktet viser siden ikke lenger skjemaet.
  deadline: "2026-12-30T23:59:59+01:00",

  // Valgfritt: hvem som skal svare. Brukes til å vise hvem vi venter på.
  // Svarer to sammen (f.eks. «Helene og Øyvind»), regnes begge som ferdige.
  participants: [
    "Astrid", "Eirik", "Elin", "Eline", "Elise", "Even", "Gaute", "Helene", "Ida",
    "Joakim", "Julie", "Kristin", "Kristine", "Lars", "Mari", "Martin", "Ola", "Ole",
    "Solveig", "Sverre", "Thanh Ngan", "Thomas L", "Thomas S", "Thomas A", "Tina", "Tom Håkon",
  ],

  // Introduksjonen øverst på siden.
  // I tekstene blir {spm:ID} byttet ut med «spørsmål N», der N er nummeret til spørsmålet med den id-en.
  intro: {
    lead: "Her kommer en liten «quiz» om det kommende året. Hvem blir «Årets profet 2027»?",
    // Et avsnitt kan være en tekst, eller { text: "...", bold: true } for fet skrift.
    paragraphs: [
      "De inviterte er alle medlemmene i «Sosialtråden, versjon Larvik», og min bror, Ole.",
      "Ingen får se hverandres svar før svarfristen har gått ut. Da vil svarene være synlige for alle.",
      { text: "Man kan svare selv eller parvis.", bold: true },
    ],
    dates: [
      { label: "Svarfrist", value: "30. desember 2026", detail: "kl. 23.59", countdownTo: "2026-12-30T23:59:59+01:00" },
      { label: "Fasit gjøres opp", value: "30. desember 2027", detail: "Årets profet kåres 🏆" },
    ],
    rules: [
      "Alle spørsmål gjelder for 2027 hvis ikke annet er spesifisert.",
      "I disse autoritære tider har Even siste ord, selv om han deltar selv.",
      "På spørsmålene som gjelder gjengen selv, er det ikke lov å svare seg selv, egen partner eller noen man allerede vet at det gjelder.",
      "Ved poenglikhet vinner den som var nærmest på {spm:temp_oslo} (høyeste temperatur).",
      "Den med flest poeng kåres til «Årets profet 2027» og vinner en liten premie.",
    ],
  },

  // Spørsmålene, ordnet i deler og temaer.
  //  id:       unik og fast nøkkel. Ikke endre den etter at folk har begynt å svare.
  //  type:     "yesno" (Ja/Nei), "choice" (velg ett), "text", "longtext", "number" eller "multitext" (flere felt)
  //  options:  svaralternativer (kun for "choice")
  //  decimals: antall desimaler (kun for "number")
  //  unit:     enhet som vises etter tallet (kun for "number")
  //  count:    antall felt (kun for "multitext")
  //  help:     forklaring som vises under spørsmålet
  //  points:   maks poeng spørsmålet kan gi
  //  pointsLabel: egen tekst på poengmerket, f.eks. "2 poeng per riktig"
  //  required: sett til false hvis spørsmålet kan hoppes over
  sections: [
    {
      title: "Del 1: Verden",
      topics: [
        {
          title: "Politikk og samfunn",
          questions: [
            { id: "trump", type: "yesno", points: 1, text: "Er Donald Trump USAs president 1. desember 2027?" },
            { id: "store", type: "yesno", points: 1, text: "Er Jonas Gahr Støre statsminister 1. desember 2027?" },
            {
              id: "superintelligens", type: "yesno", points: 1,
              text: "Blir 2027 året vitenskapen enes om at vi har nådd superintelligens?",
              help: "Superintelligens er kunstig intelligens som er klart smartere enn de flinkeste menneskene på nesten alle områder, fra forskning og strategi til kreativitet.",
            },
            {
              id: "epstein", type: "yesno", points: 1,
              text: "Blir de resterende Epstein-filene frigitt i 2027?",
              help: "Kongressen overkjørte Trumps veto mot å frigi de resterende Epstein-filene, men han truer med å ta det til retten.",
            },
            {
              id: "epstein_nordmenn", type: "multitext", count: 3, points: 3, pointsLabel: "1 poeng per riktig",
              required: false, dependsOn: { id: "epstein", value: "Ja" },
              text: "Hvis ja, hvilke nordmenn viser seg å være nevnt/bli involvert?",
              help: "Skriv opptil tre navn.",
            },
            { id: "riksrett", type: "yesno", points: 1, text: "Blir Donald Trump stilt for riksrett i 2027?" },
            { id: "ukraina", type: "yesno", points: 1, text: "Blir det fred (vedvarende våpenhvile/fredsavtale) i Ukraina i løpet av 2027?" },
            { id: "putin", type: "yesno", points: 1, text: "Er Vladimir Putin president i Russland 1. desember 2027?" },
            { id: "taiwan", type: "yesno", points: 1, text: "Blir Taiwan invadert av Kina i 2027?" },
            {
              id: "cyberangrep", type: "yesno", points: 1,
              text: "Kommer det et cyberangrep mot Norge som får praktiske, merkbare konsekvenser for de fleste av oss?",
              help: "Kan være angrep på vann- og strømforsyning, matvareforsyning eller kommunale tjenester. Mer enn at BankID er nede noen timer.",
            },
            { id: "gulla_loken", type: "yesno", points: 1, text: "Blir Birgitte Gulla Løken valgt til ordfører i Larvik i 2027?" },
          ],
        },
        {
          title: "Økonomi",
          questions: [
            { id: "rente_ned", type: "yesno", points: 1, text: "Kommer Norges Bank til å sette ned styringsrenten i løpet av 2027?" },
            {
              id: "rente_nivaa", type: "number", decimals: 1, unit: "%", points: 1,
              text: "Hva er styringsrenten per 1. desember 2027?",
              help: "Svar med én desimal, f.eks. 3,5.",
            },
            {
              id: "strompris", type: "yesno", points: 1,
              text: "Blir det i løpet av 2027 satt ny rekord for den høyeste strømprisen i én enkelt time i vårt prisområde?",
              help: "Gjelder spotprisen i øre/kWh, uten nettleie og avgifter.",
            },
          ],
        },
        {
          title: "Underholdning",
          questions: [
            { id: "aldersgrense", type: "yesno", points: 1, text: "Blir det vedtatt og innført en nedre aldersgrense for sosiale medier i Norge?" },
            { id: "krigsfilmer", type: "yesno", points: 1, text: "Kommer det minst to nye, norske kinofilmer om andre verdenskrig?" },
            { id: "gta6", type: "yesno", points: 1, text: "Kommer GTA 6 til PC i 2027?" },
            { id: "eurovision_topp10", type: "yesno", points: 1, text: "Havner Norge blant topp 10 i Eurovision Song Contest?" },
            { id: "ki_vgl", type: "yesno", points: 1, text: "Når en sang laget kun av kunstig intelligens topp 10 på VG-lista?" },
            { id: "artist", type: "text", points: 2, text: "Nevn en norsk artist som får et stort internasjonalt gjennombrudd i 2027." },
            {
              id: "kinofilm", type: "choice", points: 1,
              text: "Hvilken av disse filmene trekker flest kinobesøkende i premierehelgen?",
              options: [
                "Avengers: Secret Wars",
                "Spider-Man: Beyond the Spider-Verse",
                "A Minecraft Movie Squared",
                "Man of Tomorrow (Superman)",
                "The Lord of the Rings: The Hunt for Gollum",
              ],
              // Bilder fra Wikipedia. Mangler et bilde, vises et kort med tittelen i stedet.
              posters: {
                "Avengers: Secret Wars": "https://upload.wikimedia.org/wikipedia/commons/7/7a/Avengers_Secret_Wars_logo.jpg",
                "Spider-Man: Beyond the Spider-Verse": "https://upload.wikimedia.org/wikipedia/en/0/0f/Spider-Man_Beyond_the_Spider-Verse_poster.jpg",
                "A Minecraft Movie Squared": "https://upload.wikimedia.org/wikipedia/en/c/c9/A_Minecraft_Movie_Squared_logo.jpeg",
                // Ingen plakat ennå: Superman-skuespiller David Corenswet og Ringen (frie bilder fra Wikimedia Commons)
                "Man of Tomorrow (Superman)": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/David_Corenswet_-_Mr_Irrelevant.jpg/500px-David_Corenswet_-_Mr_Irrelevant.jpg",
                "The Lord of the Rings: The Hunt for Gollum": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/One_Ring_Blender_Render.png/500px-One_Ring_Blender_Render.png",
              },
            },
            {
              id: "oscar", type: "choice", points: 1,
              text: "Hvilken film blir kåret til beste film under Oscar-utdelingen 14. mars 2027?",
              other: "Annen film:", // eget tekstfelt under plakatene
              options: [
                "The Debut",
                "Digger",
                "Dune: Part Three",
                "I Play Rocky",
                "The Invite",
                "La Bola Negra",
                "The Odyssey",
                "Project Hail Mary",
                "Wild Horse Nine",
                "You Can See Everything",
              ],
              posters: {
                "The Debut": "https://upload.wikimedia.org/wikipedia/en/7/73/The_Debut_poster.jpeg",
                "Digger": "https://upload.wikimedia.org/wikipedia/en/7/7b/Digger_%282026_film%29_poster.jpg",
                "Dune: Part Three": "https://upload.wikimedia.org/wikipedia/en/7/7b/Dune_Part_Three_poster.jpg",
                "I Play Rocky": "https://upload.wikimedia.org/wikipedia/en/5/5e/I_Play_Rocky_poster.png",
                "The Invite": "https://upload.wikimedia.org/wikipedia/en/f/f9/The_Invite_poster.jpg",
                "La Bola Negra": "https://upload.wikimedia.org/wikipedia/en/1/15/La_Bola_Negra_Teaser.jpg",
                "The Odyssey": "https://upload.wikimedia.org/wikipedia/en/9/90/The_Odyssey_%282026_film%29_poster.jpg",
                "Project Hail Mary": "https://upload.wikimedia.org/wikipedia/en/3/3b/Project_Hail_Mary_poster.jpg",
                "Wild Horse Nine": "https://upload.wikimedia.org/wikipedia/en/4/44/Wild_Horse_Nine_poster.jpeg",
                "You Can See Everything": "https://upload.wikimedia.org/wikipedia/en/9/9d/You_Can_See_Everything_poster.jpeg",
              },
            },
          ],
        },
        {
          title: "Sport",
          questions: [
            { id: "norge_england", type: "choice", points: 1, text: "Hvordan går Norge – England på Ullevål 27. mars?", options: ["Seier", "Uavgjort", "Tap"] },
            {
              id: "em_kvalik", type: "yesno", points: 1,
              text: "Kvalifiserer Norges herrelandslag seg direkte til EM 2028?",
              help: "Ordinær kvalifisering. Kvalifisering gjennom playoff etter Nations League osv. teller ikke.",
            },
            { id: "premier_league", type: "text", points: 1, text: "Hvem vinner inneværende sesong (2026/27) av Premier League?" },
            { id: "vm_kvinner", type: "yesno", points: 1, text: "Går Norge videre fra gruppespillet i fotball-VM for kvinner i 2027?" },
          ],
        },
        {
          title: "Vær og natur",
          questions: [
            { id: "varmerekord", type: "yesno", points: 1, text: "Blir det satt ny varmerekord i Norge?" },
            {
              id: "temp_oslo", type: "number", decimals: 1, unit: "°C", points: 2,
              text: "Hva blir høyeste målte temperatur i Oslo?",
              help: "Tiebreaker! Ved poengdeling i quizen vinner den som er nærmest her. Svar med én desimal, f.eks. 31,4.",
              scoring: "2 poeng for helt riktig, 1 poeng til den/de som er nærmest.",
            },
          ],
        },
        {
          title: "Annet",
          questions: [
            {
              id: "dodsfall", type: "multitext", count: 3, points: 6, pointsLabel: "2 poeng per riktig",
              text: "Gjett tre nasjonalt eller internasjonalt kjente personer som dør i løpet av 2027.",
            },
            { id: "time_poty", type: "text", points: 3, text: "Hvem kåres av Time Magazine til «Person of the Year» i 2027?" },
          ],
        },
      ],
    },
    {
      title: "Del 2: Vennegjengen",
      intro: "Svar med et navn fra gjengen. Du kan ikke svare deg selv, egen partner eller noen du allerede vet at det gjelder. Et navn kreves, «Ingen» er ikke et gyldig svar.",
      requireName: true, // tekstsvar som «Ingen», «Ikke noen» osv. avvises
      questions: [
        { id: "gjeng_op", type: "text", points: 1, text: "Hvem får mest omtale i ØP?", help: "Lokalkjendisen Ole gjelder ikke." },
        { id: "gjeng_tv", type: "text", points: 1, text: "Hvem kommer først på TV?", help: "Lokalkjendisen Ole gjelder ikke." },
        { id: "gjeng_flytter", type: "text", points: 1, text: "Hvem kommer til å flytte?" },
        { id: "gjeng_kjaeledyr", type: "text", points: 1, text: "Hvem skaffer seg (nytt) kjæledyr?", help: "Pinnedyr teller ikke." },
        { id: "gjeng_jobb", type: "text", points: 1, text: "Hvem får ny jobb?" },
        { id: "gjeng_reise", type: "text", points: 1, text: "Hvem reiser lengst vekk fra Norge?" },
        { id: "gjeng_lop", type: "text", points: 1, text: "Hvem fullfører et løp med lengde på halvmaraton eller lenger?" },
        { id: "gjeng_ki_jobb", type: "yesno", points: 1, text: "Mister noen i gjengen jobben på grunn av KI?" },
      ],
    },
    {
      title: "Del 3: Årets store overraskelse",
      questions: [
        {
          id: "profeti", type: "longtext", points: 5, pointsLabel: "3–5 poeng",
          text: "Årets profeti: Hva blir årets store overraskelse?",
          help: "I samfunnet generelt, ikke i vennegjengen. Even avgjør hvem som kommer nærmest (om noen).",
          scoring: "3–5 poeng, avhengig av hvor imponerende forslaget som slår til er.",
        },
      ],
    },
  ],
};
