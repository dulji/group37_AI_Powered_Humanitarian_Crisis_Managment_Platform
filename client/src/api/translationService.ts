import { apiClient } from "./apiClient";
import type { Language } from "../context/LanguageContext";

const memoryCache = new Map<string, string>();

const BUILTIN_TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {},
  si: {
    // Alerts
    "IMMEDIATE EVACUATION: Lower Kelani River Basin": "ක්ෂණික ඉවත් කිරීමේ නියෝගය: පහළ කැළණි ගංගා ද්‍රෝණිය",
    "Water levels at Nagalagam Street have surpassed major flood threshold (7.2ft). Residents in Kolonnawa and Wellampitiya must evacuate to designated high-ground shelters immediately.":
      "නාගලගම්වීදිය ජල මට්ටම මහා ගංවතුර සීමාව (අඩි 7.2) ඉක්මවා ඇත. කොලොන්නාව සහ වැල්ලම්පිටිය ප්‍රදේශවාසීන් වහාම නම් කළ උස්බිම් ආරක්ෂිත ස්ථාන කරා ඉවත් විය යුතුය.",
    "Drinking Water Safety Advisory — Galle District": "පානීය ජල ආරක්ෂණ උපදේශනය — ගාල්ල දිස්ත්‍රික්කය",
    "Flash floods have compromised local tap lines. Boil all drinking water vigorously for 3 minutes before consumption. Water bowsers dispatched to central bus stands.":
      "හදිසි ගංවතුර නිසා ප්‍රාදේශීය නළ ජල මාර්ග අපවිත්‍ර වී ඇත. භාවිතයට පෙර සියලුම පානීය ජලය විනාඩි 3ක් හොඳින් උණු කරන්න. ප්‍රධාන බස් නැවතුම්පොළවල් වෙත ජල බවුසර් යොමු කර ඇත.",
    "Dry Food Rations Distribution Center Open": "වියළි ආහාර සලාක බෙදාහැරීමේ මධ්‍යස්ථානය විවෘතයි",
    "DMC and Red Cross have opened supply distribution point at Viharamahadevi Park. Priority access for families with infants, pregnant mothers, and elderly persons.":
      "ආපදා කළමනාකරණ මධ්‍යස්ථානය සහ රතු කුරුස සමාජය විසින් විහාරමහාදේවි උද්‍යානයේදී සහන බෙදාහැරීමේ ස්ථානයක් ආරම්භ කර ඇත. ළදරුවන්, ගර්භනී මව්වරුන් සහ වැඩිහිටියන් සහිත පවුල් සඳහා ප්‍රමුඛතාවය හිමිවේ.",
    // Requests
    "Family of 5 trapped on rooftop. Rising water level at 6.5ft. Two elderly citizens unable to swim.":
      "පුද්ගලයින් 5 දෙනෙකුගෙන් යුත් පවුලක් වහලය මත සිරවී ඇත. ජල මට්ටම අඩි 6.5ක් දක්වා ඉහළ ගොස් ඇත. වැඩිහිටියන් දෙදෙනෙකුට පිහිනීමට නොහැක.",
    "Diabetic patient requires emergency insulin recharge. Local pharmacy flooded.":
      "දියවැඩියා රෝගියෙකුට හදිසි ඉන්සියුලින් ප්‍රතිකාර අවශ්‍ය වේ. ප්‍රාදේශීය ඖෂධසල ගංවතුරට හසුවී ඇත.",
    "Flood rescue requested at 42 Temple Road (similar coordinates to req-001).":
      "අංක 42 පන්සල පාර ලිපිනයේ ගංවතුරෙන් මුදාගැනීමේ සහාය ඉල්ලා ඇත (req-001 ට සමාන ඛණ්ඩාංක).",
    "Need potable drinking water for infant and 3 adults. Well has been contaminated.":
      "ළදරුවෙකු සහ වැඩිහිටියන් 3 දෙනෙකු සඳහා පානීය ජලය අවශ්‍ය වේ. ළිං ජලය අපවිත්‍ර වී ඇත.",
  },
  ta: {
    // Alerts
    "IMMEDIATE EVACUATION: Lower Kelani River Basin": "உடனடி வெளியேற்றம்: கீழ் களனி நதிப் படுகை",
    "Water levels at Nagalagam Street have surpassed major flood threshold (7.2ft). Residents in Kolonnawa and Wellampitiya must evacuate to designated high-ground shelters immediately.":
      "நாகலகம் வீதியில் நீர்மட்டம் பெருவெள்ள வரம்பை (7.2 அடி) தாண்டியுள்ளது. கொலன்னாவ மற்றும் வெள்ளம்பிட்டிய மக்கள் உடனடியாக பாதுகாப்பான தங்குமிடங்களுக்கு வெளியேற வேண்டும்.",
    "Drinking Water Safety Advisory — Galle District": "குடிநீர் பாதுகாப்பு ஆலோசனை — காலி மாவட்டம்",
    "Flash floods have compromised local tap lines. Boil all drinking water vigorously for 3 minutes before consumption. Water bowsers dispatched to central bus stands.":
      "திடீர் வெள்ளம் காரணமாக உள்ளூர் குடிநீர் குழாய்கள் பாதிக்கப்பட்டுள்ளன. பருகுவதற்கு முன் அனைத்து நீரையும் 3 நிமிடங்கள் கொதிக்க வைக்கவும். மத்திய பேருந்து நிலையங்களுக்கு தண்ணீர் பவுசர்கள் அனுப்பப்பட்டுள்ளன.",
    "Dry Food Rations Distribution Center Open": "உலர் உணவுப் பொருட்கள் விநியோக மையம் திறப்பு",
    "DMC and Red Cross have opened supply distribution point at Viharamahadevi Park. Priority access for families with infants, pregnant mothers, and elderly persons.":
      "அனர்த்த முகாமைத்துவ மையம் மற்றும் செஞ்சிலுவை சங்கம் இணைந்து விஹாரமகாதேவி பூங்காவில் விநியோக மையத்தை திறந்துள்ளன. பச்சிளங்குழந்தைகள் மற்றும் முதியவர்கள் உள்ள குடும்பங்களுக்கு முன்னுரிமை வழங்கப்படும்.",
    // Requests
    "Family of 5 trapped on rooftop. Rising water level at 6.5ft. Two elderly citizens unable to swim.":
      "5 பேர் கொண்ட குடும்பம் கூரையில் சிக்கியுள்ளது. நீர்மட்டம் 6.5 அடியாக உயர்ந்துள்ளது. இரு முதியவர்களால் நீந்த முடியாது.",
    "Diabetic patient requires emergency insulin recharge. Local pharmacy flooded.":
      "நீரிழிவு நோயாளிக்கு அவசர இன்சுலின் தேவைப்படுகிறது. உள்ளூர் மருந்தகம் வெள்ளத்தில் மூழ்கியுள்ளது.",
    "Flood rescue requested at 42 Temple Road (similar coordinates to req-001).":
      "இலக்கம் 42 கோவில் வீதியில் வெள்ள மீட்பு கோரப்பட்டுள்ளது (req-001 போன்ற ஒருங்கிணைப்புகள்).",
    "Need potable drinking water for infant and 3 adults. Well has been contaminated.":
      "ஒரு குழந்தை மற்றும் 3 பெரியவர்களுக்கு குடிநீர் தேவை. கிணற்று நீர் அசுத்தமடைந்துள்ளது.",
  },
};

function getCacheKey(lang: Language, text: string): string {
  return `gemini_tr_${lang}_${text.trim()}`;
}

function getFromCache(lang: Language, text: string): string | null {
  const trimmed = text.trim();
  const key = getCacheKey(lang, trimmed);
  if (memoryCache.has(key)) {
    return memoryCache.get(key)!;
  }
  if (typeof window !== "undefined") {
    try {
      const stored = sessionStorage.getItem(key);
      if (stored) {
        memoryCache.set(key, stored);
        return stored;
      }
    } catch {
      // Ignore sessionStorage exceptions
    }
  }

  // Fallback to built-in dictionary
  const builtin = BUILTIN_TRANSLATIONS[lang]?.[trimmed];
  if (builtin) {
    return builtin;
  }

  return null;
}

function setInCache(lang: Language, text: string, translation: string): void {
  const key = getCacheKey(lang, text);
  memoryCache.set(key, translation);
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem(key, translation);
    } catch {
      // Ignore quota exceeded
    }
  }
}

export const translationService = {
  /**
   * Translates a single text string into the target language using Google Gemini 3.5 Flash.
   */
  async translateText(text: string, targetLanguage: Language): Promise<string> {
    if (!text || text.trim() === "" || targetLanguage === "en") {
      return text;
    }

    const cached = getFromCache(targetLanguage, text);
    if (cached) {
      return cached;
    }

    try {
      const response = await apiClient.post<{ translations: string[] }>("/ai/translate", {
        texts: [text],
        targetLanguage,
      });

      const translated = response.data.translations?.[0] || text;
      if (translated && translated !== text) {
        setInCache(targetLanguage, text, translated);
      }
      return translated;
    } catch {
      return BUILTIN_TRANSLATIONS[targetLanguage]?.[text.trim()] || text;
    }
  },

  /**
   * Efficiently translates a batch of text strings, utilizing cache and falling back gracefully.
   */
  async translateBatch(texts: string[], targetLanguage: Language): Promise<string[]> {
    if (!texts || texts.length === 0 || targetLanguage === "en") {
      return texts;
    }

    const results: string[] = new Array(texts.length);
    const missingIndices: number[] = [];
    const missingTexts: string[] = [];

    texts.forEach((text, i) => {
      if (!text || text.trim() === "") {
        results[i] = text;
        return;
      }
      const cached = getFromCache(targetLanguage, text);
      if (cached) {
        results[i] = cached;
      } else {
        missingIndices.push(i);
        missingTexts.push(text);
      }
    });

    if (missingTexts.length === 0) {
      return results;
    }

    try {
      const response = await apiClient.post<{ translations: string[] }>("/ai/translate", {
        texts: missingTexts,
        targetLanguage,
      });

      const apiTranslations = response.data.translations || [];
      missingIndices.forEach((origIndex, batchIndex) => {
        const rawTranslated = apiTranslations[batchIndex];
        const translated =
          rawTranslated && rawTranslated !== texts[origIndex]
            ? rawTranslated
            : BUILTIN_TRANSLATIONS[targetLanguage]?.[texts[origIndex].trim()] || texts[origIndex];

        results[origIndex] = translated;
        if (translated !== texts[origIndex]) {
          setInCache(targetLanguage, texts[origIndex], translated);
        }
      });
    } catch {
      // Fallback on error: try built-in dictionary first, then original text
      missingIndices.forEach((origIndex) => {
        const builtin = BUILTIN_TRANSLATIONS[targetLanguage]?.[texts[origIndex].trim()];
        results[origIndex] = builtin || texts[origIndex];
      });
    }

    return results;
  },
};
