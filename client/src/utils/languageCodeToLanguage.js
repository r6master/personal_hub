export const languageCodeToLanguage = languageCode => {
    switch (languageCode) {
        case 'ko-KR':
            return '한국어';
        case 'en-US':
            return 'English';
        case 'zh-TW':
            return 'Chinese (Traditional)';
        case 'Chinese (simplified)':
            return 'zh';
        case 'ja-JP':
            return 'Japanese';
        case 'es-US':
            return 'Spanish (United States)';
        case 'es-ES':
            return 'Spanish';
        default:
            return 'Unknown Language';
    }
};
