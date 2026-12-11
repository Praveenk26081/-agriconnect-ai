from typing import Dict, Any

class VoiceProcessor:
    """
    Multilingual Agricultural Voice & Conversational Agronomist Engine
    Supports queries in English (en), Hindi (hi), Tamil (ta), and Telugu (te)
    covering disease symptoms, weather forecasts, market rates, and fertilizer advice.
    """

    RESPONSES = {
        "en": {
            "disease": "For fungal leaf spot or rust, spray Propiconazole 25% EC at 1 ml per liter or organic bio-neem oil early in the morning.",
            "weather": "Current weather is favorable for farming. Maintain scheduled irrigation and monitor soil moisture.",
            "fertilizer": "For vegetative growth, apply balanced NPK in 4:2:1 ratio. Mix with organic compost for best root aeration.",
            "market": "Mandi prices for wheat and basmati rice are trending strong this week. Check the AgriConnect Marketplace for live buyer bids.",
            "default": "Hello! I am AgriConnect AI Agronomist. You can ask me about crop diseases, weather advisories, fertilizer dosages, or marketplace rates."
        },
        "hi": {
            "disease": "फसल में फफूंद या रतुआ रोग के लिए प्रोपिकोनाजोल 25% EC का 1 मिली प्रति लीटर पानी में या नीम के तेल का सुबह छिड़काव करें।",
            "weather": "वर्तमान मौसम खेती के लिए अनुकूल है। ड्रिप सिंचाई का समय पर उपयोग करें।",
            "fertilizer": "फसल वृद्धि के लिए NPK खाद का संतुलित उपयोग करें और खेत में जैविक खाद मिलाएं।",
            "market": "इस सप्ताह मंडी में गेहूं और बासमती चावल के भाव स्थिर हैं। खरीदारों के सीधे ऑर्डर मार्केटप्लेस में देखें।",
            "default": "नमस्ते! मैं एग्रीकनेक्ट एआई कृषि सलाहकार हूँ। आप मुझसे फसल रोग, मौसम, खाद या मंडी भाव के बारे में पूछ सकते हैं।"
        },
        "ta": {
            "disease": "பயிர் இலை கருகல் அல்லது துரு நோய்க்கு, 1 லிட்டர் தண்ணீருக்கு 1 மி.லி புரொபிகோனசோல் அல்லது வேப்பெண்ணெய் கரைசல் தெளிக்கவும்.",
            "weather": "தற்போதைய வானிலை விவசாயத்திற்கு உகந்தது. சொட்டு நீர் பாசனத்தை சரியாக பராமரிக்கவும்.",
            "fertilizer": "பயிர் வளர்ச்சிக்கு சமச்சீரான NPK உரங்களையும் இயற்கை மண்புழு உரத்தையும் இடவும்.",
            "market": "இன்றைய சந்தையில் நெல் மற்றும் காய்கறி விலைகள் நிலையாக உள்ளன. விவசாய சந்தை பக்கத்தில் நேரடி விவரங்களை பார்க்கவும்.",
            "default": "வணக்கம்! நான் அக்ரிகனெக்ட் ஏஐ வேளாண்மை உதவியாளர். பயிர் நோய்கள், வானிலை, உரம் அல்லது சந்தை விலைகள் பற்றி என்னிடம் கேட்கலாம்."
        },
        "te": {
            "disease": "పంట ఆకు మచ్చ తెగులు నివారణకు లీటరు నీటికి 1 మి.లీ ప్రొపికోనజోల్ లేదా వేప నూనెను ఉదయం వేళ పిచికారీ చేయండి.",
            "weather": "ప్రస్తుత వాతావరణం పంటలకు అనుకూలంగా ఉంది. తేమ శాతాన్ని బట్టి నీటి తడులు ఇవ్వండి.",
            "fertilizer": "పంట ఏపుగా పెరగడానికి సరైన మోతాదులో NPK ఎరువులు మరియు సేంద్రీయ ఎరువులను వాడండి.",
            "market": "మార్కెట్లో వరి మరియు కూరగాయల ధరలు నిలకడగా ఉన్నాయి. అగ్రి మార్కెట్ లో తాజా ఆర్డర్లను చూడండి.",
            "default": "నమస్కారం! నేను అగ్రికనెక్ట్ AI వ్యవసాయ సహాయకుడిని. పంట తెగుళ్ళు, వాతావరణం, ఎరువులు లేదా మార్కెట్ ధరల గురించి అడగవచ్చు."
        }
    }

    @classmethod
    def process_query(cls, query_text: str, language: str = "en") -> Dict[str, Any]:
        lang = language.lower() if language.lower() in cls.RESPONSES else "en"
        query_lower = query_text.lower()

        # Intent classification
        if any(w in query_lower for w in ["disease", "yellow", "blight", "rust", "pest", "spot", "रोग", "बीमारी", "நோய்", "தெగులు", "పురుగు"]):
            intent = "disease_remedy"
            response = cls.RESPONSES[lang]["disease"]
        elif any(w in query_lower for w in ["weather", "rain", "temperature", "spray", "मौसम", "बारिश", "வானிலை", "மழை", "వాతావరణం"]):
            intent = "weather_guidance"
            response = cls.RESPONSES[lang]["weather"]
        elif any(w in query_lower for w in ["fertilizer", "urea", "npk", "dose", "खाद", "यूरिया", "உரம்", "ఎరువు"]):
            intent = "fertilizer_dosage"
            response = cls.RESPONSES[lang]["fertilizer"]
        elif any(w in query_lower for w in ["price", "market", "rate", "mandi", "sell", "भाव", "मंडी", "விலை", "சந்தை", "ధర"]):
            intent = "market_intelligence"
            response = cls.RESPONSES[lang]["market"]
        else:
            intent = "general_agronomy"
            response = cls.RESPONSES[lang]["default"]

        return {
            "query": query_text,
            "language": lang,
            "intent": intent,
            "response_text": response,
            "audio_hint": response[:120]
        }
