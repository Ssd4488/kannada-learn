const KANNADA_DATA = {

    vowels: [
        { kannada: 'ಅ', transliteration: 'a', hindi: 'अ', english: 'a as in cup' },
        { kannada: 'ಆ', transliteration: 'ā', hindi: 'आ', english: 'aa as in car' },
        { kannada: 'ಇ', transliteration: 'i', hindi: 'इ', english: 'i as in sit' },
        { kannada: 'ಈ', transliteration: 'ī', hindi: 'ई', english: 'ee as in see' },
        { kannada: 'ಉ', transliteration: 'u', hindi: 'उ', english: 'u as in put' },
        { kannada: 'ಊ', transliteration: 'ū', hindi: 'ऊ', english: 'oo as in moon' },
        { kannada: 'ಋ', transliteration: 'ṛ', hindi: 'ऋ', english: 'ri as in river' },
        { kannada: 'ಎ', transliteration: 'e', hindi: 'ए (short)', english: 'e as in bed' },
        { kannada: 'ಏ', transliteration: 'ē', hindi: 'ए', english: 'ay as in say' },
        { kannada: 'ಐ', transliteration: 'ai', hindi: 'ऐ', english: 'ai as in ice' },
        { kannada: 'ಒ', transliteration: 'o', hindi: 'ओ (short)', english: 'o as in go (short)' },
        { kannada: 'ಓ', transliteration: 'ō', hindi: 'ओ', english: 'o as in go' },
        { kannada: 'ಔ', transliteration: 'au', hindi: 'औ', english: 'ou as in out' },
        { kannada: 'ಅಂ', transliteration: 'aṃ', hindi: 'अं', english: 'am (nasal)' },
        { kannada: 'ಅಃ', transliteration: 'aḥ', hindi: 'अः', english: 'ah (aspirate)' },
    ],

    consonants: [
        { kannada: 'ಕ', transliteration: 'ka', hindi: 'क', english: 'ka' },
        { kannada: 'ಖ', transliteration: 'kha', hindi: 'ख', english: 'kha' },
        { kannada: 'ಗ', transliteration: 'ga', hindi: 'ग', english: 'ga' },
        { kannada: 'ಘ', transliteration: 'gha', hindi: 'घ', english: 'gha' },
        { kannada: 'ಙ', transliteration: 'ṅa', hindi: 'ङ', english: 'nga' },
        { kannada: 'ಚ', transliteration: 'cha', hindi: 'च', english: 'cha' },
        { kannada: 'ಛ', transliteration: 'chha', hindi: 'छ', english: 'chha' },
        { kannada: 'ಜ', transliteration: 'ja', hindi: 'ज', english: 'ja' },
        { kannada: 'ಝ', transliteration: 'jha', hindi: 'झ', english: 'jha' },
        { kannada: 'ಞ', transliteration: 'ña', hindi: 'ञ', english: 'nya' },
        { kannada: 'ಟ', transliteration: 'ṭa', hindi: 'ट', english: 'ta (hard)' },
        { kannada: 'ಠ', transliteration: 'ṭha', hindi: 'ठ', english: 'tha (hard)' },
        { kannada: 'ಡ', transliteration: 'ḍa', hindi: 'ड', english: 'da (hard)' },
        { kannada: 'ಢ', transliteration: 'ḍha', hindi: 'ढ', english: 'dha (hard)' },
        { kannada: 'ಣ', transliteration: 'ṇa', hindi: 'ण', english: 'na (retroflex)' },
        { kannada: 'ತ', transliteration: 'ta', hindi: 'त', english: 'ta (soft)' },
        { kannada: 'ಥ', transliteration: 'tha', hindi: 'थ', english: 'tha (soft)' },
        { kannada: 'ದ', transliteration: 'da', hindi: 'द', english: 'da (soft)' },
        { kannada: 'ಧ', transliteration: 'dha', hindi: 'ध', english: 'dha (soft)' },
        { kannada: 'ನ', transliteration: 'na', hindi: 'न', english: 'na' },
        { kannada: 'ಪ', transliteration: 'pa', hindi: 'प', english: 'pa' },
        { kannada: 'ಫ', transliteration: 'pha', hindi: 'फ', english: 'pha' },
        { kannada: 'ಬ', transliteration: 'ba', hindi: 'ब', english: 'ba' },
        { kannada: 'ಭ', transliteration: 'bha', hindi: 'भ', english: 'bha' },
        { kannada: 'ಮ', transliteration: 'ma', hindi: 'म', english: 'ma' },
        { kannada: 'ಯ', transliteration: 'ya', hindi: 'य', english: 'ya' },
        { kannada: 'ರ', transliteration: 'ra', hindi: 'र', english: 'ra' },
        { kannada: 'ಲ', transliteration: 'la', hindi: 'ल', english: 'la' },
        { kannada: 'ವ', transliteration: 'va', hindi: 'व', english: 'va' },
        { kannada: 'ಶ', transliteration: 'śa', hindi: 'श', english: 'sha (palatal)' },
        { kannada: 'ಷ', transliteration: 'ṣa', hindi: 'ष', english: 'sha (retroflex)' },
        { kannada: 'ಸ', transliteration: 'sa', hindi: 'स', english: 'sa' },
        { kannada: 'ಹ', transliteration: 'ha', hindi: 'ह', english: 'ha' },
        { kannada: 'ಳ', transliteration: 'ḷa', hindi: 'ळ', english: 'la (retroflex)' },
    ],

    numbers: [
        { number: 0, kannada: '೦', word: 'ಸೊನ್ನೆ', transliteration: 'sonne', hindi: 'शून्य' },
        { number: 1, kannada: '೧', word: 'ಒಂದು', transliteration: 'ondu', hindi: 'एक' },
        { number: 2, kannada: '೨', word: 'ಎರಡು', transliteration: 'eraḍu', hindi: 'दो' },
        { number: 3, kannada: '೩', word: 'ಮೂರು', transliteration: 'mūru', hindi: 'तीन' },
        { number: 4, kannada: '೪', word: 'ನಾಲ್ಕು', transliteration: 'nālku', hindi: 'चार' },
        { number: 5, kannada: '೫', word: 'ಐದು', transliteration: 'aidu', hindi: 'पाँच' },
        { number: 6, kannada: '೬', word: 'ಆರು', transliteration: 'āru', hindi: 'छह' },
        { number: 7, kannada: '೭', word: 'ಏಳು', transliteration: 'ēḷu', hindi: 'सात' },
        { number: 8, kannada: '೮', word: 'ಎಂಟು', transliteration: 'eṇṭu', hindi: 'आठ' },
        { number: 9, kannada: '೯', word: 'ಒಂಬತ್ತು', transliteration: 'ombattu', hindi: 'नौ' },
        { number: 10, kannada: '೧೦', word: 'ಹತ್ತು', transliteration: 'hattu', hindi: 'दस' },
        { number: 20, kannada: '೨೦', word: 'ಇಪ್ಪತ್ತು', transliteration: 'ippattu', hindi: 'बीस' },
        { number: 30, kannada: '೩೦', word: 'ಮೂವತ್ತು', transliteration: 'mūvattu', hindi: 'तीस' },
        { number: 40, kannada: '೪೦', word: 'ನಲವತ್ತು', transliteration: 'nalavattu', hindi: 'चालीस' },
        { number: 50, kannada: '೫೦', word: 'ಐವತ್ತು', transliteration: 'aivattu', hindi: 'पचास' },
        { number: 100, kannada: '೧೦೦', word: 'ನೂರು', transliteration: 'nūru', hindi: 'सौ' },
    ],

    greetings: [
        { kannada: 'ನಮಸ್ಕಾರ', transliteration: 'Namaskāra', hindi: 'नमस्कार', english: 'Hello / Greetings' },
        { kannada: 'ಶುಭೋದಯ', transliteration: 'Shubhōdaya', hindi: 'सुप्रभात', english: 'Good morning' },
        { kannada: 'ಶುಭ ಸಂಜೆ', transliteration: 'Shubha sanje', hindi: 'शुभ संध्या', english: 'Good evening' },
        { kannada: 'ಶುಭ ರಾತ್ರಿ', transliteration: 'Shubha rātri', hindi: 'शुभ रात्रि', english: 'Good night' },
        { kannada: 'ಹೇಗಿದ್ದೀರಿ?', transliteration: 'Hēgiddīri?', hindi: 'कैसे हो?', english: 'How are you?' },
        { kannada: 'ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ', transliteration: 'Nānu chennāgiddēne', hindi: 'मैं अच्छा हूँ', english: 'I am fine' },
        { kannada: 'ಧನ್ಯವಾದ', transliteration: 'Dhanyavāda', hindi: 'धन्यवाद', english: 'Thank you' },
        { kannada: 'ದಯವಿಟ್ಟು', transliteration: 'Dayaviṭṭu', hindi: 'कृपया', english: 'Please' },
        { kannada: 'ಕ್ಷಮಿಸಿ', transliteration: 'Kṣamisi', hindi: 'माफ़ कीजिए', english: 'Sorry / Excuse me' },
        { kannada: 'ಹೌದು', transliteration: 'Haudu', hindi: 'हाँ', english: 'Yes' },
        { kannada: 'ಇಲ್ಲ', transliteration: 'Illa', hindi: 'नहीं', english: 'No' },
        { kannada: 'ಬನ್ನಿ', transliteration: 'Banni', hindi: 'आइए', english: 'Come (respectful)' },
        { kannada: 'ಹೋಗಿ ಬನ್ನಿ', transliteration: 'Hōgi banni', hindi: 'जाइए (विदा)', english: 'Goodbye' },
    ],

    dailyPhrases: [
        { kannada: 'ನನ್ನ ಹೆಸರು ___', transliteration: 'Nanna hesaru ___', hindi: 'मेरा नाम ___ है', english: 'My name is ___' },
        { kannada: 'ನಿಮ್ಮ ಹೆಸರೇನು?', transliteration: 'Nimma hesarēnu?', hindi: 'आपका नाम क्या है?', english: 'What is your name?' },
        { kannada: 'ಇದು ಎಷ್ಟು?', transliteration: 'Idu eṣṭu?', hindi: 'यह कितने का है?', english: 'How much is this?' },
        { kannada: 'ನನಗೆ ಅರ್ಥವಾಗಲಿಲ್ಲ', transliteration: 'Nanage arthavāgalilla', hindi: 'मुझे समझ नहीं आया', english: "I didn't understand" },
        { kannada: 'ದಯವಿಟ್ಟು ನಿಧಾನವಾಗಿ ಮಾತನಾಡಿ', transliteration: 'Dayaviṭṭu nidhānavāgi mātanāḍi', hindi: 'कृपया धीरे बोलिए', english: 'Please speak slowly' },
        { kannada: 'ನೀರು ಬೇಕು', transliteration: 'Nīru bēku', hindi: 'पानी चाहिए', english: 'I need water' },
        { kannada: 'ಊಟ ಆಯಿತಾ?', transliteration: 'Ūṭa āyitā?', hindi: 'खाना हो गया?', english: 'Have you eaten?' },
        { kannada: 'ಎಲ್ಲಿ ಹೋಗಬೇಕು?', transliteration: 'Elli hōgabēku?', hindi: 'कहाँ जाना है?', english: 'Where to go?' },
        { kannada: 'ಸ್ವಲ್ಪ ನಿಲ್ಲಿ', transliteration: 'Svalpa nilli', hindi: 'ज़रा रुकिए', english: 'Wait a moment' },
        { kannada: 'ಒಳ್ಳೆಯದು', transliteration: 'Oḷḷeyadu', hindi: 'अच्छा है', english: 'Good / Nice' },
    ],

    food: [
        { kannada: 'ಊಟ', transliteration: 'Ūṭa', hindi: 'खाना', english: 'Food / Meal' },
        { kannada: 'ನೀರು', transliteration: 'Nīru', hindi: 'पानी', english: 'Water' },
        { kannada: 'ಚಹಾ', transliteration: 'Chahā', hindi: 'चाय', english: 'Tea' },
        { kannada: 'ಕಾಫಿ', transliteration: 'Kāphi', hindi: 'कॉफ़ी', english: 'Coffee' },
        { kannada: 'ಅನ್ನ', transliteration: 'Anna', hindi: 'चावल', english: 'Rice' },
        { kannada: 'ರೊಟ್ಟಿ', transliteration: 'Roṭṭi', hindi: 'रोटी', english: 'Roti / Bread' },
        { kannada: 'ಸಾರು', transliteration: 'Sāru', hindi: 'रसम / दाल', english: 'Rasam / Lentil soup' },
        { kannada: 'ಸಾಂಬಾರ್', transliteration: 'Sāmbār', hindi: 'सांभर', english: 'Sambar' },
        { kannada: 'ಮೊಸರು', transliteration: 'Mosaru', hindi: 'दही', english: 'Curd / Yogurt' },
        { kannada: 'ಹಣ್ಣು', transliteration: 'Haṇṇu', hindi: 'फल', english: 'Fruit' },
        { kannada: 'ತರಕಾರಿ', transliteration: 'Tarakāri', hindi: 'सब्ज़ी', english: 'Vegetable' },
        { kannada: 'ಹಾಲು', transliteration: 'Hālu', hindi: 'दूध', english: 'Milk' },
    ],

    travel: [
        { kannada: 'ಬಸ್ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?', transliteration: 'Bus nildāṇa ellide?', hindi: 'बस स्टैंड कहाँ है?', english: 'Where is the bus stop?' },
        { kannada: 'ರೈಲ್ವೆ ನಿಲ್ದಾಣ', transliteration: 'Railve nildāṇa', hindi: 'रेलवे स्टेशन', english: 'Railway station' },
        { kannada: 'ಎಡಕ್ಕೆ ತಿರುಗಿ', transliteration: 'Eḍakke tirugi', hindi: 'बाएँ मुड़ो', english: 'Turn left' },
        { kannada: 'ಬಲಕ್ಕೆ ತಿರುಗಿ', transliteration: 'Balakke tirugi', hindi: 'दाएँ मुड़ो', english: 'Turn right' },
        { kannada: 'ನೇರವಾಗಿ ಹೋಗಿ', transliteration: 'Nēravāgi hōgi', hindi: 'सीधे जाओ', english: 'Go straight' },
        { kannada: 'ಎಷ್ಟು ದೂರ?', transliteration: 'Eṣṭu dūra?', hindi: 'कितनी दूर?', english: 'How far?' },
        { kannada: 'ಆಟೋ ಬೇಕು', transliteration: 'Āṭō bēku', hindi: 'ऑटो चाहिए', english: 'I need an auto' },
    ],

    colors: [
        { kannada: 'ಕೆಂಪು', transliteration: 'Kempu', hindi: 'लाल', english: 'Red' },
        { kannada: 'ನೀಲಿ', transliteration: 'Nīli', hindi: 'नीला', english: 'Blue' },
        { kannada: 'ಹಸಿರು', transliteration: 'Hasiru', hindi: 'हरा', english: 'Green' },
        { kannada: 'ಹಳದಿ', transliteration: 'Haḷadi', hindi: 'पीला', english: 'Yellow' },
        { kannada: 'ಬಿಳಿ', transliteration: 'Biḷi', hindi: 'सफ़ेद', english: 'White' },
        { kannada: 'ಕಪ್ಪು', transliteration: 'Kappu', hindi: 'काला', english: 'Black' },
        { kannada: 'ಕಿತ್ತಳೆ', transliteration: 'Kittaḷe', hindi: 'नारंगी', english: 'Orange' },
        { kannada: 'ನೇರಳೆ', transliteration: 'Nēraḷe', hindi: 'बैंगनी', english: 'Purple' },
    ],

    family: [
        { kannada: 'ಅಪ್ಪ', transliteration: 'Appa', hindi: 'पापा / पिता', english: 'Father' },
        { kannada: 'ಅಮ್ಮ', transliteration: 'Amma', hindi: 'माँ / माता', english: 'Mother' },
        { kannada: 'ಅಣ್ಣ', transliteration: 'Aṇṇa', hindi: 'बड़ा भाई', english: 'Elder brother' },
        { kannada: 'ಅಕ್ಕ', transliteration: 'Akka', hindi: 'बड़ी बहन', english: 'Elder sister' },
        { kannada: 'ತಮ್ಮ', transliteration: 'Tamma', hindi: 'छोटा भाई', english: 'Younger brother' },
        { kannada: 'ತಂಗಿ', transliteration: 'Tangi', hindi: 'छोटी बहन', english: 'Younger sister' },
        { kannada: 'ಅಜ್ಜ', transliteration: 'Ajja', hindi: 'दादा / नाना', english: 'Grandfather' },
        { kannada: 'ಅಜ್ಜಿ', transliteration: 'Ajji', hindi: 'दादी / नानी', english: 'Grandmother' },
        { kannada: 'ಗಂಡ', transliteration: 'Gaṇḍa', hindi: 'पति', english: 'Husband' },
        { kannada: 'ಹೆಂಡತಿ', transliteration: 'Heṇḍati', hindi: 'पत्नी', english: 'Wife' },
        { kannada: 'ಮಗ', transliteration: 'Maga', hindi: 'बेटा', english: 'Son' },
        { kannada: 'ಮಗಳು', transliteration: 'Magaḷu', hindi: 'बेटी', english: 'Daughter' },
    ],

    grammar: {
        sentenceStructure: {
            title: 'Sentence Structure',
            content: 'Kannada follows Subject + Object + Verb (SOV) order, same as Hindi.',
            examples: [
                { kannada: 'ನಾನು ಊಟ ಮಾಡುತ್ತೇನೆ', transliteration: 'Nānu ūṭa māḍuttēne', hindi: 'मैं खाना खाता हूँ', english: 'I eat food', structure: 'I + food + eat' },
                { kannada: 'ಅವನು ಪುಸ್ತಕ ಓದುತ್ತಾನೆ', transliteration: 'Avanu pustaka ōduttāne', hindi: 'वह किताब पढ़ता है', english: 'He reads a book', structure: 'He + book + reads' },
            ]
        },
        pronouns: {
            title: 'Pronouns',
            items: [
                { kannada: 'ನಾನು', transliteration: 'Nānu', hindi: 'मैं', english: 'I' },
                { kannada: 'ನೀನು', transliteration: 'Nīnu', hindi: 'तू', english: 'You (informal)' },
                { kannada: 'ನೀವು', transliteration: 'Nīvu', hindi: 'आप', english: 'You (formal)' },
                { kannada: 'ಅವನು', transliteration: 'Avanu', hindi: 'वह (पुरुष)', english: 'He' },
                { kannada: 'ಅವಳು', transliteration: 'Avaḷu', hindi: 'वह (स्त्री)', english: 'She' },
                { kannada: 'ಅವರು', transliteration: 'Avaru', hindi: 'वे / आप', english: 'They / He-She (respectful)' },
                { kannada: 'ನಾವು', transliteration: 'Nāvu', hindi: 'हम', english: 'We' },
            ]
        },
        commonVerbs: {
            title: 'Common Verbs',
            items: [
                { kannada: 'ಮಾಡು', transliteration: 'Māḍu', hindi: 'करना', english: 'To do' },
                { kannada: 'ಹೋಗು', transliteration: 'Hōgu', hindi: 'जाना', english: 'To go' },
                { kannada: 'ಬಾ', transliteration: 'Bā', hindi: 'आना', english: 'To come' },
                { kannada: 'ತಿನ್ನು', transliteration: 'Tinnu', hindi: 'खाना', english: 'To eat' },
                { kannada: 'ಕುಡಿ', transliteration: 'Kuḍi', hindi: 'पीना', english: 'To drink' },
                { kannada: 'ಓದು', transliteration: 'Ōdu', hindi: 'पढ़ना', english: 'To read' },
                { kannada: 'ಬರೆ', transliteration: 'Bare', hindi: 'लिखना', english: 'To write' },
                { kannada: 'ನೋಡು', transliteration: 'Nōḍu', hindi: 'देखना', english: 'To see' },
                { kannada: 'ಕೇಳು', transliteration: 'Kēḷu', hindi: 'सुनना / पूछना', english: 'To hear / To ask' },
                { kannada: 'ಮಾತನಾಡು', transliteration: 'Mātanāḍu', hindi: 'बोलना', english: 'To speak' },
                { kannada: 'ಕೊಡು', transliteration: 'Koḍu', hindi: 'देना', english: 'To give' },
                { kannada: 'ತೆಗೆದುಕೊ', transliteration: 'Tegeduko', hindi: 'लेना', english: 'To take' },
            ]
        }
    },

    talkLessons: [
        {
            id: 'greetings',
            title: 'Greetings',
            icon: '👋',
            steps: [
                { bot: 'ನಮಸ್ಕಾರ! (Namaskāra) — means Hello!', expect: 'namaskara', hint: 'Say: Namaskāra' },
                { bot: 'ಹೇಗಿದ್ದೀರಿ? (Hēgiddīri?) — means How are you?', expect: 'hegiddiri', hint: 'Say: Hēgiddīri' },
                { bot: 'ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ (Nānu chennāgiddēne) — means I am fine', expect: 'nanu chennagiddene', hint: 'Say: Nānu chennāgiddēne' },
                { bot: 'ಧನ್ಯವಾದ (Dhanyavāda) — means Thank you', expect: 'dhanyavada', hint: 'Say: Dhanyavāda' },
                { bot: 'ಹೋಗಿ ಬನ್ನಿ (Hōgi banni) — means Goodbye', expect: 'hogi banni', hint: 'Say: Hōgi banni' },
            ]
        },
        {
            id: 'introduce',
            title: 'Introduce Yourself',
            icon: '🙋',
            steps: [
                { bot: 'ನಿಮ್ಮ ಹೆಸರೇನು? (Nimma hesarēnu?) — means What is your name?', expect: 'nimma hesarenu', hint: 'Say: Nimma hesarēnu' },
                { bot: 'ನನ್ನ ಹೆಸರು ___ (Nanna hesaru ___) — means My name is ___', expect: 'nanna hesaru', hint: 'Say: Nanna hesaru [your name]' },
                { bot: 'ನೀವು ಎಲ್ಲಿಂದ? (Nīvu ellinda?) — means Where are you from?', expect: 'nivu ellinda', hint: 'Say: Nīvu ellinda' },
                { bot: 'ನಿಮಗೆ ಕನ್ನಡ ಬರುತ್ತಾ? (Nimage kannaḍa baruttā?) — means Do you know Kannada?', expect: 'nimage kannada barutta', hint: 'Say: Nimage kannaḍa baruttā' },
                { bot: 'ಸ್ವಲ್ಪ ಬರುತ್ತೆ (Svalpa barutte) — means I know a little', expect: 'svalpa barutte', hint: 'Say: Svalpa barutte' },
            ]
        },
        {
            id: 'food',
            title: 'Ordering Food',
            icon: '🍛',
            steps: [
                { bot: 'ಊಟ ಬೇಕಾ? (Ūṭa bēkā?) — means Do you want food?', expect: 'uta beka', hint: 'Say: Ūṭa bēkā' },
                { bot: 'ಹೌದು, ಊಟ ಬೇಕು (Haudu, ūṭa bēku) — means Yes, I want food', expect: 'haudu uta beku', hint: 'Say: Haudu, ūṭa bēku' },
                { bot: 'ನೀರು ಕೊಡಿ (Nīru koḍi) — means Give me water', expect: 'niru kodi', hint: 'Say: Nīru koḍi' },
                { bot: 'ಒಂದು ಕಾಫಿ ಕೊಡಿ (Ondu kāphi koḍi) — means Give me one coffee', expect: 'ondu kaphi kodi', hint: 'Say: Ondu kāphi koḍi' },
                { bot: 'ಬಿಲ್ ಕೊಡಿ (Bill koḍi) — means Give the bill', expect: 'bill kodi', hint: 'Say: Bill koḍi' },
            ]
        },
        {
            id: 'directions',
            title: 'Asking Directions',
            icon: '🗺️',
            steps: [
                { bot: 'ಬಸ್ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ? (Bus nildāṇa ellide?) — means Where is the bus stop?', expect: 'bus nildana ellide', hint: 'Say: Bus nildāṇa ellide' },
                { bot: 'ಎಡಕ್ಕೆ ತಿರುಗಿ (Eḍakke tirugi) — means Turn left', expect: 'edakke tirugi', hint: 'Say: Eḍakke tirugi' },
                { bot: 'ಬಲಕ್ಕೆ ತಿರುಗಿ (Balakke tirugi) — means Turn right', expect: 'balakke tirugi', hint: 'Say: Balakke tirugi' },
                { bot: 'ನೇರವಾಗಿ ಹೋಗಿ (Nēravāgi hōgi) — means Go straight', expect: 'neravagi hogi', hint: 'Say: Nēravāgi hōgi' },
                { bot: 'ಎಷ್ಟು ದೂರ? (Eṣṭu dūra?) — means How far?', expect: 'eshtu dura', hint: 'Say: Eṣṭu dūra' },
            ]
        },
        {
            id: 'numbers',
            title: 'Numbers Practice',
            icon: '🔢',
            steps: [
                { bot: 'ಒಂದು (Ondu) — means One', expect: 'ondu', hint: 'Say: Ondu' },
                { bot: 'ಎರಡು (Eraḍu) — means Two', expect: 'eradu', hint: 'Say: Eraḍu' },
                { bot: 'ಮೂರು (Mūru) — means Three', expect: 'muru', hint: 'Say: Mūru' },
                { bot: 'ನಾಲ್ಕು (Nālku) — means Four', expect: 'nalku', hint: 'Say: Nālku' },
                { bot: 'ಐದು (Aidu) — means Five', expect: 'aidu', hint: 'Say: Aidu' },
                { bot: 'ಹತ್ತು (Hattu) — means Ten', expect: 'hattu', hint: 'Say: Hattu' },
            ]
        },
    ],

    quizQuestions: [
        { question: 'ನಮಸ್ಕಾರ', translit: 'Namaskāra', type: 'meaning', options: ['Hello', 'Goodbye', 'Thank you', 'Sorry'], answer: 'Hello' },
        { question: 'ಧನ್ಯವಾದ', translit: 'Dhanyavāda', type: 'meaning', options: ['Please', 'Sorry', 'Thank you', 'Hello'], answer: 'Thank you' },
        { question: 'ನೀರು', translit: 'Nīru', type: 'meaning', options: ['Milk', 'Tea', 'Water', 'Coffee'], answer: 'Water' },
        { question: 'ಅಪ್ಪ', translit: 'Appa', type: 'meaning', options: ['Mother', 'Father', 'Brother', 'Sister'], answer: 'Father' },
        { question: 'ಅಮ್ಮ', translit: 'Amma', type: 'meaning', options: ['Father', 'Sister', 'Mother', 'Wife'], answer: 'Mother' },
        { question: 'ಕೆಂಪು', translit: 'Kempu', type: 'meaning', options: ['Blue', 'Green', 'Yellow', 'Red'], answer: 'Red' },
        { question: 'ಹಸಿರು', translit: 'Hasiru', type: 'meaning', options: ['Red', 'Green', 'Black', 'White'], answer: 'Green' },
        { question: 'ಒಂದು', translit: 'Ondu', type: 'meaning', options: ['Two', 'Three', 'One', 'Four'], answer: 'One' },
        { question: 'ಐದು', translit: 'Aidu', type: 'meaning', options: ['Three', 'Five', 'Seven', 'Ten'], answer: 'Five' },
        { question: 'ಹೌದು', translit: 'Haudu', type: 'meaning', options: ['No', 'Maybe', 'Yes', 'Please'], answer: 'Yes' },
        { question: 'ಇಲ್ಲ', translit: 'Illa', type: 'meaning', options: ['Yes', 'No', 'Hello', 'Sorry'], answer: 'No' },
        { question: 'ಕಾಫಿ', translit: 'Kāphi', type: 'meaning', options: ['Tea', 'Coffee', 'Milk', 'Juice'], answer: 'Coffee' },
        { question: 'ಅನ್ನ', translit: 'Anna', type: 'meaning', options: ['Bread', 'Rice', 'Fruit', 'Vegetable'], answer: 'Rice' },
        { question: 'ಹಾಲು', translit: 'Hālu', type: 'meaning', options: ['Water', 'Curd', 'Milk', 'Tea'], answer: 'Milk' },
        { question: 'What is "Thank you" in Kannada?', type: 'reverse', options: [
            { kannada: 'ನಮಸ್ಕಾರ', translit: 'Namaskāra' },
            { kannada: 'ಧನ್ಯವಾದ', translit: 'Dhanyavāda' },
            { kannada: 'ಕ್ಷಮಿಸಿ', translit: 'Kṣamisi' },
            { kannada: 'ದಯವಿಟ್ಟು', translit: 'Dayaviṭṭu' }
        ], answer: 'ಧನ್ಯವಾದ' },
        { question: 'What is "Water" in Kannada?', type: 'reverse', options: [
            { kannada: 'ಹಾಲು', translit: 'Hālu' },
            { kannada: 'ಚಹಾ', translit: 'Chahā' },
            { kannada: 'ನೀರು', translit: 'Nīru' },
            { kannada: 'ಕಾಫಿ', translit: 'Kāphi' }
        ], answer: 'ನೀರು' },
        { question: 'What is "Father" in Kannada?', type: 'reverse', options: [
            { kannada: 'ಅಮ್ಮ', translit: 'Amma' },
            { kannada: 'ಅಪ್ಪ', translit: 'Appa' },
            { kannada: 'ಅಣ್ಣ', translit: 'Aṇṇa' },
            { kannada: 'ಅಕ್ಕ', translit: 'Akka' }
        ], answer: 'ಅಪ್ಪ' },
        { question: 'What is "Yes" in Kannada?', type: 'reverse', options: [
            { kannada: 'ಇಲ್ಲ', translit: 'Illa' },
            { kannada: 'ಹೌದು', translit: 'Haudu' },
            { kannada: 'ಬನ್ನಿ', translit: 'Banni' },
            { kannada: 'ಹೋಗಿ', translit: 'Hōgi' }
        ], answer: 'ಹೌದು' },
        { question: 'What is "Red" in Kannada?', type: 'reverse', options: [
            { kannada: 'ನೀಲಿ', translit: 'Nīli' },
            { kannada: 'ಹಳದಿ', translit: 'Haḷadi' },
            { kannada: 'ಕೆಂಪು', translit: 'Kempu' },
            { kannada: 'ಹಸಿರು', translit: 'Hasiru' }
        ], answer: 'ಕೆಂಪು' },
        { question: 'What is "Five" in Kannada?', type: 'reverse', options: [
            { kannada: 'ಮೂರು', translit: 'Mūru' },
            { kannada: 'ಎರಡು', translit: 'Eraḍu' },
            { kannada: 'ಹತ್ತು', translit: 'Hattu' },
            { kannada: 'ಐದು', translit: 'Aidu' }
        ], answer: 'ಐದು' },
    ]
};
