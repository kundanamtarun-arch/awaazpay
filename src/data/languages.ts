import { LanguageCode } from '../types';

export interface LanguageConfig {
  code: LanguageCode;
  name: string;
  nativeName: string;
  speechLocale: string;
  prominent?: boolean;
  regionHint: string;
  sampleVoiceCommands: {
    label: string;
    text: string;
    categoryHint: string;
  }[];
  ui: {
    welcomeHeadline: string;
    welcomeSubheadline: string;
    voiceHeading: string;
    tapToSpeak: string;
    listeningLabel: string;
    dashboardGreeting: string;
    todayIncome: string;
    todayExpense: string;
    todayProfit: string;
    customerCredit: string;
    totalSavings: string;
    explainFinances: string;
    trustCircleHeading: string;
  };
}

export const LANGUAGES: LanguageConfig[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    speechLocale: 'en-IN',
    prominent: true,
    regionHint: 'Pan-India & Business',
    sampleVoiceCommands: [
      {
        label: 'Income (Vegetable Sales)',
        text: 'I earned 1500 rupees selling vegetables today.',
        categoryHint: 'Income · ₹1,500',
      },
      {
        label: 'Expense (Stock Purchase)',
        text: 'Today I spent 300 rupees buying vegetables.',
        categoryHint: 'Expense · ₹300',
      },
      {
        label: 'Customer Credit (Udhar)',
        text: 'Ramesh bought goods worth 500 rupees on credit.',
        categoryHint: 'Credit · Ramesh · ₹500',
      },
      {
        label: 'Loan Repayment',
        text: 'Ramesh repaid 200 rupees today.',
        categoryHint: 'Repayment · Ramesh · ₹200',
      },
    ],
    ui: {
      welcomeHeadline: 'Your business speaks. We listen.',
      welcomeSubheadline:
        'Manage daily income, expenses, customer credit and community savings simply by speaking in your language.',
      voiceHeading: 'Tell Awaaz what happened today.',
      tapToSpeak: 'Tap to Speak',
      listeningLabel: 'Listening to your voice...',
      dashboardGreeting: 'Namaste',
      todayIncome: "Today's Income",
      todayExpense: "Today's Expenses",
      todayProfit: "Today's Profit",
      customerCredit: 'Customer Credit',
      totalSavings: 'Total Savings',
      explainFinances: 'Explain My Finances',
      trustCircleHeading: 'Together, We Save. Together, We Grow.',
    },
  },
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    speechLocale: 'te-IN',
    prominent: true,
    regionHint: 'Andhra Pradesh & Telangana',
    sampleVoiceCommands: [
      {
        label: 'ఆదాయం (కూరగాయల అమ్మకం)',
        text: 'ఈరోజు కూరగాయలు అమ్మి 1500 రూపాయలు సంపాదించాను.',
        categoryHint: 'Income · ₹1,500',
      },
      {
        label: 'ఖర్చు (హోల్‌సేల్ కొనుగోలు)',
        text: 'ఈరోజు కూరగాయలు కొనడానికి 450 రూపాయలు ఖర్చు చేశాను.',
        categoryHint: 'Expense · ₹450',
      },
      {
        label: 'కస్టమర్ బాకీ (అప్పు)',
        text: 'రమేష్ 500 రూపాయల సరుకులు అప్పుగా తీసుకున్నాడు.',
        categoryHint: 'Credit · Ramesh · ₹500',
      },
      {
        label: 'అప్పు చెల్లింపు',
        text: 'రమేష్ ఈరోజు 200 రూపాయలు తిరిగి ఇచ్చాడు.',
        categoryHint: 'Repayment · Ramesh · ₹200',
      },
    ],
    ui: {
      welcomeHeadline: 'మీ వ్యాపారం మాట్లాడుతుంది. మేము వింటాము.',
      welcomeSubheadline:
        'మీ భాషలో మాట్లాడుతూ రోజువారీ ఆదాయం, ఖర్చులు, కస్టమర్ బాకీలు మరియు పొదుపును సులభంగా నమోదు చేయండి.',
      voiceHeading: 'ఈరోజు ఏం జరిగిందో ఆవాజ్‌కు చెప్పండి.',
      tapToSpeak: 'మాట్లాడటానికి నొక్కండి',
      listeningLabel: 'మీ మాట వింటున్నాము...',
      dashboardGreeting: 'నమస్కారం',
      todayIncome: 'ఈరోజు ఆదాయం',
      todayExpense: 'ఈరోజు ఖర్చు',
      todayProfit: 'ఈరోజు లాభం',
      customerCredit: 'కస్టమర్ బాకీలు',
      totalSavings: 'మొత్తం పొదుపు',
      explainFinances: 'నా లెక్కలు వివరించండి',
      trustCircleHeading: 'కలిసి పొదుపు చేద్దాం. కలిసి ఎదుగుదాం.',
    },
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    speechLocale: 'hi-IN',
    regionHint: 'North & Central India',
    sampleVoiceCommands: [
      {
        label: 'कमाई (सब्जी बिक्री)',
        text: 'Aaj sabzi bechkar 1500 rupaye kamaye.',
        categoryHint: 'Income · ₹1,500',
      },
      {
        label: 'खर्च (थोक खरीदारी)',
        text: 'Aaj mandi se sabzi kharidne mein 450 rupaye kharch kiye.',
        categoryHint: 'Expense · ₹450',
      },
      {
        label: 'उधार (ग्राहक खाता)',
        text: 'Ramesh ne 500 rupaye ka saman udhar liya.',
        categoryHint: 'Credit · Ramesh · ₹500',
      },
      {
        label: 'उधार वापसी',
        text: 'Ramesh ne aaj 200 rupaye wapas kiye.',
        categoryHint: 'Repayment · Ramesh · ₹200',
      },
    ],
    ui: {
      welcomeHeadline: 'आपका व्यापार बोलता है। हम सुनते हैं।',
      welcomeSubheadline:
        'अपनी भाषा में बोलकर रोज़ की कमाई, खर्च, उधार और समूह बचत को आसानी से संभालें।',
      voiceHeading: 'आवाज़ को बताएं आज क्या हुआ।',
      tapToSpeak: 'बोलने के लिए दबाएं',
      listeningLabel: 'आपकी बात सुन रहे हैं...',
      dashboardGreeting: 'नमस्ते',
      todayIncome: 'आज की कमाई',
      todayExpense: 'आज का खर्च',
      todayProfit: 'आज का मुनाफा',
      customerCredit: 'ग्राहक उधार',
      totalSavings: 'कुल बचत',
      explainFinances: 'मेरा हिसाब समझाएं',
      trustCircleHeading: 'साथ मिलकर बचाएं। साथ मिलकर बढ़ें।',
    },
  },
  {
    code: 'ta',
    name: 'Tamil',
    nativeName: 'தமிழ்',
    speechLocale: 'ta-IN',
    regionHint: 'Tamil Nadu & Puducherry',
    sampleVoiceCommands: [
      {
        label: 'வருமானம் (காய்கறி விற்பனை)',
        text: 'I earned 1500 rupees selling vegetables today.',
        categoryHint: 'Income · ₹1,500',
      },
      {
        label: 'செலவு',
        text: 'Today I spent 300 rupees buying vegetables.',
        categoryHint: 'Expense · ₹300',
      },
    ],
    ui: {
      welcomeHeadline: 'உங்கள் வணிகம் பேசுகிறது. நாங்கள் கேட்கிறோம்.',
      welcomeSubheadline:
        'உங்கள் மொழியில் பேசி தினசரி வருமானம், செலவுகள் மற்றும் வாடிக்கையாளர் கடனை பதிவு செய்யுங்கள்.',
      voiceHeading: 'இன்று என்ன நடந்தது என்று அவாஸிடம் சொல்லுங்கள்.',
      tapToSpeak: 'பேச தட்டவும்',
      listeningLabel: 'உங்கள் குரலைக் கேட்கிறது...',
      dashboardGreeting: 'வணக்கம்',
      todayIncome: 'இன்றைய வருமானம்',
      todayExpense: 'இன்றைய செலவு',
      todayProfit: 'இன்றைய லாபம்',
      customerCredit: 'வாடிக்கையாளர் கடன்',
      totalSavings: 'மொத்த சேமிப்பு',
      explainFinances: 'என் கணக்கை விளக்கு',
      trustCircleHeading: 'இணைந்து சேமிப்போம். இணைந்து வளர்வோம்.',
    },
  },
  {
    code: 'kn',
    name: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    speechLocale: 'kn-IN',
    regionHint: 'Karnataka',
    sampleVoiceCommands: [
      {
        label: 'ಆದಾಯ (ತರಕಾರಿ ಮಾರಾಟ)',
        text: 'I earned 1500 rupees selling vegetables today.',
        categoryHint: 'Income · ₹1,500',
      },
      {
        label: 'ಖರ್ಚು',
        text: 'Today I spent 300 rupees buying vegetables.',
        categoryHint: 'Expense · ₹300',
      },
    ],
    ui: {
      welcomeHeadline: 'ನಿಮ್ಮ ವ್ಯಾಪಾರ ಮಾತನಾಡುತ್ತದೆ. ನಾವು ಕೇಳುತ್ತೇವೆ.',
      welcomeSubheadline:
        'ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ ದೈನಂದಿನ ಆದಾಯ, ಖರ್ಚು ಮತ್ತು ಗ್ರಾಹಕರ ಸಾಲವನ್ನು ಸುಲಭವಾಗಿ ದಾಖಲಿಸಿ.',
      voiceHeading: 'ಇಂದು ಏನಾಯಿತು ಎಂದು ಅವಾಜ್‌ಗೆ ಹೇಳಿ.',
      tapToSpeak: 'ಮಾತನಾಡಲು ಒತ್ತಿರಿ',
      listeningLabel: 'ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಆಲಿಸಲಾಗುತ್ತಿದೆ...',
      dashboardGreeting: 'ನಮಸ್ಕಾರ',
      todayIncome: 'ಇಂದಿನ ಆದಾಯ',
      todayExpense: 'ಇಂದಿನ ಖರ್ಚು',
      todayProfit: 'ಇಂದಿನ ಲಾಭ',
      customerCredit: 'ಗ್ರಾಹಕರ ಬಾಕಿ',
      totalSavings: 'ಒಟ್ಟು ಉಳಿತಾಯ',
      explainFinances: 'ನನ್ನ ಲೆಕ್ಕ ವಿವರಿಸಿ',
      trustCircleHeading: 'ಒಟ್ಟಾಗಿ ಉಳಿಸೋಣ. ಒಟ್ಟಾಗಿ ಬೆಳೆಯೋಣ.',
    },
  },
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    speechLocale: 'bn-IN',
    regionHint: 'West Bengal & Tripura',
    sampleVoiceCommands: [
      {
        label: 'আয় (সবজি বিক্রি)',
        text: 'I earned 1500 rupees selling vegetables today.',
        categoryHint: 'Income · ₹1,500',
      },
      {
        label: 'খরচ',
        text: 'Today I spent 300 rupees buying vegetables.',
        categoryHint: 'Expense · ₹300',
      },
    ],
    ui: {
      welcomeHeadline: 'আপনার ব্যবসা কথা বলে। আমরা শুনি।',
      welcomeSubheadline:
        'আপনার ভাষায় কথা বলেই প্রতিদিনের আয়, খরচ, বাকি এবং সঞ্চয়ের হিসাব রাখুন।',
      voiceHeading: 'আজ কী হয়েছে আওয়াজ-কে বলুন।',
      tapToSpeak: 'কথা বলতে ট্যাপ করুন',
      listeningLabel: 'আপনার কথা শোনা হচ্ছে...',
      dashboardGreeting: 'নমস্কার',
      todayIncome: 'আজকের আয়',
      todayExpense: 'আজকের খরচ',
      todayProfit: 'আজকের লাভ',
      customerCredit: 'গ্রাহকের বাকি',
      totalSavings: 'মোট সঞ্চয়',
      explainFinances: 'আমার হিসাব বুঝিয়ে দিন',
      trustCircleHeading: 'একসাথে সঞ্চয় করি। একসাথে এগিয়ে চলি।',
    },
  },
  {
    code: 'mr',
    name: 'Marathi',
    nativeName: 'मराठी',
    speechLocale: 'mr-IN',
    regionHint: 'Maharashtra & Goa',
    sampleVoiceCommands: [
      {
        label: 'उत्पन्न (भाजी विक्री)',
        text: 'I earned 1500 rupees selling vegetables today.',
        categoryHint: 'Income · ₹1,500',
      },
      {
        label: 'खर्च',
        text: 'Today I spent 300 rupees buying vegetables.',
        categoryHint: 'Expense · ₹300',
      },
    ],
    ui: {
      welcomeHeadline: 'तुमचा व्यवसाय बोलतो. आम्ही ऐकतो.',
      welcomeSubheadline:
        'तुमच्या भाषेत बोलून रोजचे उत्पन्न, खर्च, उधारी आणि बचत सहज नोंदवा.',
      voiceHeading: 'आज काय झाले ते आवाजला सांगा.',
      tapToSpeak: 'बोलण्यासाठी टॅप करा',
      listeningLabel: 'तुमचे बोलणे ऐकत आहे...',
      dashboardGreeting: 'नमस्कार',
      todayIncome: 'आजचे उत्पन्न',
      todayExpense: 'आजचा खर्च',
      todayProfit: 'आजचा नफा',
      customerCredit: 'ग्राहक उधारी',
      totalSavings: 'एकूण बचत',
      explainFinances: 'माझा हिशोब समजावून सांगा',
      trustCircleHeading: 'एकत्र बचत करूया. एकत्र प्रगती करूया.',
    },
  },
];

export function getLanguageConfig(code: LanguageCode): LanguageConfig {
  return LANGUAGES.find((l) => l.code === code) || LANGUAGES[0];
}
