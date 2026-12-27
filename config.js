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

  // Etter fristen: svarene eksporteres fra admin-siden («Last ned JSON») og legges i repoet med dette navnet.
  // Finnes fila, leser siden svarene derfra i stedet for fra databasen.
  answersFile: "svar.json",

  // Fasiten: publiserte Google-ark som CSV (Fil → Del → Publiser på nettet). Tom = ingen poengtavle ennå.
  // Flere adresser slås sammen, f.eks. felles fasit for Del 1 og egen fasit for resten.
  fasitUrl: [],

  // Etter dette tidspunktet viser siden ikke lenger skjemaet.
  deadline: "2026-12-30T23:59:59+01:00",

  // Valgfritt: hvem som skal svare. Brukes til å vise hvem vi venter på.
  // Svarer to sammen (f.eks. «Helene og Øyvind»), regnes begge som ferdige.
  participants: [
    "Astrid", "Eirik", "Elin", "Eline", "Elise", "Even", "Gaute", "Helene", "Ida",
    "Joakim", "Julie", "Kristin", "Kristine", "Lars", "Mari", "Martin", "Ola", "Ole",
    "Solveig", "Sverre", "Thanh Ngan", "Thomas L", "Thomas S", "Thomas A", "Tina", "Tom Håkon", "Øyvind",
  ],

  // Introduksjonen øverst på siden.
  // I tekstene blir {spm:ID} byttet ut med «spørsmål N», der N er nummeret til spørsmålet med den id-en.
  intro: {
    lead: "Her kommer en liten «quiz» om det kommende året. Hvem blir «Årets profet 2027»?",
    // Et avsnitt kan være en tekst, eller { text: "...", bold: true } for fet skrift.
    paragraphs: [
      "De inviterte er alle medlemmene i «Sosialtråden, versjon Larvik», og min bror, Ole.",
      "Ingen får se hverandres svar før svarfristen har gått ut. Da vil svarene være synlige for alle.",
      { text: "Man kan svare selv eller parvis. Og husk, den som intet våger, intet vinner!", bold: true },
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
              help: "Skriv opptil tre navn. Det må være personer som ikke allerede er kjent for å være nevnt i eller involvert i saken.",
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
              id: "rente_nivaa", type: "number", decimals: 2, unit: "%", points: 1,
              results: { histogram: { bin: 0.25 } },
              text: "Hva er styringsrenten per 1. desember 2027?",
              help: "Svar med to desimaler, f.eks. 3,25.",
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
            {
              id: "kinofilm", type: "choice", points: 1,
              results: { sortByCount: true },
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
              results: { sortByCount: true },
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
              text: "Kvalifiserer Norges herrelandslag seg direkte til fotball-EM 2028?",
              help: "Ordinær kvalifisering. Kvalifisering gjennom playoff etter Nations League osv. teller ikke.",
            },
            {
              id: "premier_league", type: "text", points: 1,
              text: "Hvem vinner inneværende sesong (2026/27) av Premier League?",
              results: {
                // Svarene slås sammen med riktig klubb (også «Man City», «Spurs», skrivefeil osv.), og logoen vises ved navnet
                canonical: [
                { name: "Arsenal", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/120px-Arsenal_FC.svg.png", aliases: ["Gunners"] },
                { name: "Aston Villa", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/9/9a/Aston_Villa_FC_new_crest.svg/120px-Aston_Villa_FC_new_crest.svg.png", aliases: ["Villa"] },
                { name: "Bournemouth", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/e/e5/AFC_Bournemouth_%282013%29.svg/120px-AFC_Bournemouth_%282013%29.svg.png", aliases: ["AFC Bournemouth"] },
                { name: "Brentford", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/2/2a/Brentford_FC_crest.svg/120px-Brentford_FC_crest.svg.png" },
                { name: "Brighton", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/d/d0/Brighton_and_Hove_Albion_FC_crest.svg/120px-Brighton_and_Hove_Albion_FC_crest.svg.png", aliases: ["Brighton & Hove Albion","Brighton and Hove Albion"] },
                { name: "Burnley", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/6/6d/Burnley_FC_Logo.svg/120px-Burnley_FC_Logo.svg.png" },
                { name: "Chelsea", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/120px-Chelsea_FC.svg.png" },
                { name: "Coventry", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/7/7b/Coventry_City_FC_crest.svg/120px-Coventry_City_FC_crest.svg.png", aliases: ["Coventry City"] },
                { name: "Crystal Palace", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/a/a2/Crystal_Palace_FC_logo_%282022%29.svg/120px-Crystal_Palace_FC_logo_%282022%29.svg.png", aliases: ["Palace"] },
                { name: "Everton", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/7/7c/Everton_FC_logo.svg/120px-Everton_FC_logo.svg.png" },
                { name: "Fulham", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/e/eb/Fulham_FC_%28shield%29.svg/120px-Fulham_FC_%28shield%29.svg.png" },
                { name: "Ipswich", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/4/43/Ipswich_Town.svg/120px-Ipswich_Town.svg.png", aliases: ["Ipswich Town"] },
                { name: "Leeds", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/5/54/Leeds_United_F.C._logo.svg/120px-Leeds_United_F.C._logo.svg.png", aliases: ["Leeds United"] },
                { name: "Leicester", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/2/2d/Leicester_City_crest.svg/120px-Leicester_City_crest.svg.png", aliases: ["Leicester City"] },
                { name: "Liverpool", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/120px-Liverpool_FC.svg.png", aliases: ["LFC","Pool"] },
                { name: "Manchester City", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/120px-Manchester_City_FC_badge.svg.png", aliases: ["Man City","City","Man. City","MCFC","Mancity"] },
                { name: "Manchester United", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/120px-Manchester_United_FC_crest.svg.png", aliases: ["Man United","Man Utd","Manchester Utd","United","Man U","MUFC"] },
                { name: "Middlesbrough", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/2/2c/Middlesbrough_FC_crest.svg/120px-Middlesbrough_FC_crest.svg.png", aliases: ["Boro"] },
                { name: "Newcastle", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/8/87/Newcastle_United_FC_2026_crest.svg/120px-Newcastle_United_FC_2026_crest.svg.png", aliases: ["Newcastle United", "Newcastle Utd"] },
                { name: "Nottingham Forest", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/e/e5/Nottingham_Forest_F.C._logo.svg/120px-Nottingham_Forest_F.C._logo.svg.png", aliases: ["Forest","Nottingham","Nott'm Forest"] },
                { name: "Sheffield United", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/9/9c/Sheffield_United_FC_logo.svg/120px-Sheffield_United_FC_logo.svg.png", aliases: ["Sheffield Utd"] },
                { name: "Southampton", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/c/c9/FC_Southampton.svg/120px-FC_Southampton.svg.png" },
                { name: "Sunderland", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/7/77/Logo_Sunderland.svg/120px-Logo_Sunderland.svg.png" },
                { name: "Tottenham", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/b/b4/Tottenham_Hotspur.svg/120px-Tottenham_Hotspur.svg.png", aliases: ["Tottenham Hotspur","Spurs"] },
                { name: "West Ham", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/c/c2/West_Ham_United_FC_logo.svg/120px-West_Ham_United_FC_logo.svg.png", aliases: ["West Ham United"] },
                { name: "Wolves", logo: "https://upload.wikimedia.org/wikipedia/en/thumb/c/c9/Wolverhampton_Wanderers_FC_crest.svg/120px-Wolverhampton_Wanderers_FC_crest.svg.png", aliases: ["Wolverhampton","Wolverhampton Wanderers"] },
                ],
              },
            },
            { id: "vm_kvinner", type: "yesno", points: 1, text: "Går Norge videre fra gruppespillet i fotball-VM for kvinner i 2027?" },
          ],
        },
        {
          title: "Vær og natur",
          questions: [
            { id: "varmerekord", type: "yesno", points: 1, text: "Blir det satt ny varmerekord i Norge?" },
            {
              id: "temp_oslo", type: "number", decimals: 1, unit: "°C", points: 2, closest: 1, tiebreaker: true,
              results: { histogram: { bin: 1 } },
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
              // Navn som er lette å stave feil slås sammen (og godkjennes mot fasiten). «Sir» foran navnet ignoreres.
              results: {
                canonical: [
                  { name: "David Attenborough", aliases: ["Attenborough"], pattern: /\ba+t+[aeiou]+(n+|m+)b[aeiou]*r/ },
                ],
              },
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
      // På resultatsiden slås navn sammen med deltakerlisten (også bare fornavn og skrivefeil)
      results: { canonical: "participants" },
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
