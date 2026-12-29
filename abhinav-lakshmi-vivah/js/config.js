export const SITE_CONFIG = {
  weddingDateISO: "2027-01-26T19:00:00+05:30",
  weddingDateDisplay: "26 जनवरी 2027",
  weddingDayDisplay: "मंगलवार",
  vidaiDateDisplay: "27 जनवरी 2027",

  couple: {
    brideShort: "लक्ष्मी",
    groomShort: "अभिनव",
    brideFull: "आयु. लक्ष्मी गुप्ता",
    groomFull: "चि. अभिनव गुप्ता",
    brideParents: "सुपुत्री: श्रीमती पार्वती देवी एवं स्व. सुरेश गुप्ता",
    groomParents: "सुपुत्र: श्रीमती नीतू गुप्ता एवं श्री बलदाऊ गुप्ता",
    brideCity: "सदर बाजार कैंट, वाराणसी",
    groomCity: "औसानगंज, वाराणसी"
  },

  invocation: "॥ श्री गणेशाय नमः ॥",
  shloka: "सर्व मंगल मांगल्ये शिवे सर्वार्थ साधिके।\nशरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तुते॥",
  blessingsLine: "बाबा श्री काशी विश्वनाथ जी एवं माँ अन्नपूर्णा जी के आशीर्वाद से",

  // Pre-scratch poetic lines (zero date leak!)
  nandiText: {
    kicker: "गौरा–पार्वती की अनुकम्पा से",
    main: "प्रेम की पावन यात्रा",
    place: "काशी • वाराणसी"
  },
  heroSubLine: "दो आत्माओं का पावन संगम • काशी",

  defaultGuestName: "प्रिय परिजन",
  defaultGuestMode: "family",

  // Opening choreography (milliseconds)
  timings: {
    doorStartDelay: 380,
    fallbackDoorDurationMs: 5200,
    curtainPauseAfterDoorMs: 550,
    curtainDurationMs: 3600,
    nandiDateDelayAfterCurtainMs: 1200,
    nandiHoldBeforeKailashMs: 4200,
    kailashCrossfadeMs: 2400
  },

  handOrigins: {
    shiva: { x: 0.352, y: 0.465 },
    parvati: { x: 0.558, y: 0.465 }
  },

  events: [
    {
      title: "हल्दी की रस्म",
      date: "मंगलवार, 26 जनवरी 2027",
      time: "प्रातः 10:00 बजे",
      note: "मंगल गीतों और हल्दी की सौंधी खुशबू के साथ शुभ शुरुआत",
      image: "assets/images/event-haldi.jpeg"
    },
    {
      title: "मातृका पूजन",
      date: "मंगलवार, 26 जनवरी 2027",
      time: "दोपहर 12:00 बजे",
      note: "कुलदेवी एवं मातृशक्ति के पूजन संग शुभ मंगल की कामना",
      image: "assets/images/event-puja.jpeg"
    },
    {
      title: "आशीर्वाद गोष्ठी",
      date: "मंगलवार, 26 जनवरी 2027",
      time: "सायं 08:00 बजे से आपके आगमन तक",
      note: "स्नेहमय स्वागत, संध्या दीप और आत्मीय भेंट",
      image: "assets/images/event-goshthi.jpeg"
    },
    {
      title: "शुभ विवाह",
      date: "मंगलवार, 26 जनवरी 2027",
      time: "रात्रि (लग्नानुसार)",
      note: "पाणिग्रहण संस्कार एवं अग्नि के समक्ष सात पवित्र वचन",
      image: "assets/images/event-vivah.jpeg"
    },
    {
      title: "विदाई",
      date: "बुधवार, 27 जनवरी 2027",
      time: "प्रातःकाल",
      note: "मंगल आशीर्वाद और स्नेहभरी पलकों के साथ नवजीवन की ओर",
      image: "assets/images/event-vidai.jpeg"
    }
  ],

  venue: {
    name: "वैश्य मंडपम",
    area: "भारत मिलाप मैदान, नाटी इमली",
    city: "वाराणसी, उत्तर प्रदेश - 221002",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=Bharat+Milap+Maidan,+Nati+Imli,+Varanasi,+Uttar+Pradesh+221002&t=&z=16&ie=UTF8&iwloc=&output=embed",
    directionsUrl:
      "https://www.google.com/maps/search/?api=1&query=Bharat+Milap+Maidan+Nati+Imli+Varanasi+221002"
  },

  contact: {
    name: "श्री सत्यनारायण प्रसाद गुप्ता",
    phones: ["9415997149", "9250245362"],
    whatsappNumber: "919415997149"
  },

  audio: {
    shankh: "assets/audio/shankh.mp3",
    dhun: "assets/audio/shiv-dhun.mp3",
    dhunTargetVolume: 0.62
  },

  photos: {
    couple: "assets/photos/couple.jpeg",
    groom: "assets/photos/groom.jpeg",
    bride: "assets/photos/bride.jpeg"
  },

  images: {
    door: "assets/images/door-cover.jpeg",
    curtain: "assets/images/curtain-closed.jpeg",
    paperBg: "assets/images/paper-bg.jpeg",
    nandi: "assets/images/keyframe-nandi.jpeg",
    kailash: "assets/images/keyframe-kailash.jpeg",
    trishul: "assets/images/trishul-divider.jpeg",
    kashiSketch: "assets/images/kashi-sketch.jpeg",
    corner: "assets/images/corner-motif.jpeg"
  },

  // Step 3 mein Apps Script deploy karke apna /exec URL yahan paste karo
  googleSheetsUrl: "https://script.google.com/macros/s/AKfycbwF7tHoPYguF-2fvGCQs3SEu_MVgnF8ycMJmSn66xjSyRvt9JdJPnnMvJkIxAc_4Ynq3w/exec"
};