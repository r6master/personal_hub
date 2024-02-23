export const languageCodeToLanguage = languageCode => {
    switch (languageCode) {
        case 'ko-KR':
            return '한국어';
        case 'en-US':
            return 'English';
        case 'zh-TW':
            return 'Chinese (Traditional)';
        case 'zh':
            return 'Chinese (simplified)';
        case 'ja-JP':
            return 'Japanese';
        case 'hu-HU':
            return 'Hungarian';
        case 'es-US':
            return 'Spanish (United States)';
        case 'es-ES':
            return 'Spanish';
        default:
            return 'Unknown Language';
    }
};

export const formatLanguageCode = languageCode => {
    switch (languageCode) {
        case 'ko':  
        case'ko-KR':
            return 'ko-KR';
        case 'en':
        case 'en-US':
            return 'en-US';
        case 'zh-TW':
            return 'zh-TW';
        case 'zh':
            return 'zh';
        case 'ja':
        case 'ja-JP':
            return 'ja-JP';
        case 'es-US':
            return 'es-US';
        case 'es':
        case 'es-ES':
            return 'es-ES';
        case 'hu':
        case 'hu-HU':
            return 'hu-HU';
        default:
            return 'Unknown';
    }
}

