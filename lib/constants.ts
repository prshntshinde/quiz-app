/** Rounds one and two use 45 seconds, round three 30 (see RULES). The first is the default. */
export const TIMER_OPTIONS = [45, 30] as const;
export const CLOCK_AUDIO_PATH = "/clock-45s.mp3";
export const CLOCK_AUDIO_SECONDS = 45;
export const MAX_TEAMS = 12;

export const TIMER_COLORS = ["#004777", "#F7B801", "#A30000", "#A30000"];
export const TIMER_COLORS_TIME = [45, 30, 15, 0];

export const RULES = [
  { id: "rule-1", text: "प्रश्नमंजुषा तीन फेऱ्यांमध्ये घेतली जाईल." },
  { id: "rule-2", text: "मोबाईल फोन आणी बायबल वापरण्यास सक्त्त मनाई आहे." },
  { id: "rule-3", text: "पहिली आणि दुसरी फेरी ४५ सेकंदाची असेल." },
  { id: "rule-4", text: "प्रत्येक प्रश्नाला १० गुण असतील." },
  { id: "rule-5", text: "गट चर्चेला परवानगी आहे." },
  { id: "rule-6", text: "प्रश्नांची उत्तरे फक्त गट नेत्याकडून दिली जातील." },
  { id: "rule-7", text: "इतर टीम सदस्यांना प्रॉम्ट करण्यास सक्त्त मनाई आहे." },
  { id: "rule-8", text: "उत्तर चुकीचे असल्यास ते पुढील गटात पाठवले जाणार नाही." },
  { id: "rule-9", text: "दोन लाइफलाइन (५०-५० आणि डबल) एकदाच वापरता येतील." },
  { id: "rule-10", text: "सहभागींना त्यांची जागा सोडण्याची परवानगी नाही." },
  { id: "rule-11", text: "पहिले ३ गट अंतिम फेरीसाठी निवडले जातील." },
  { id: "rule-12", text: "तिसरी फेरी ३० सेकंदाची आणि नेगेटिव्ह मार्किंगची असेल." },
  { id: "rule-13", text: "श्रोते आणि सहभागींनी गांभीर्य आणि पावित्र्य राखले पाहिजे." },
  { id: "rule-14", text: "शेवटचा निर्णय आयोजकांचा असेल." },
] as const;

export const PAGINATION_DEFAULT_PAGE = 1;
export const PAGINATION_DEFAULT_LIMIT = 10;