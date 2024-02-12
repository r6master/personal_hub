const config = require("../../config/keys");
const cloudKey = require(`../../config/${config.CLOUD_STORAGE_ADMIN}`);
const speech = require("@google-cloud/speech");
const { TranslationServiceClient } = require("@google-cloud/translate");

const logger = require("./logger")("ai.js");

// Instantiates a client
const translationClient = new TranslationServiceClient({
    credentials: cloudKey,
});
const transcriptClient = new speech.SpeechClient({ credentials: cloudKey });

async function translateText(
    originalText,
    sourceLanguageCode,
    targetLanguageCode
) {
    // 번역 요청 설정
    const request = {
        parent: `projects/${cloudKey.project_id}/locations/global`,
        sourceLanguageCode: sourceLanguageCode,
        targetLanguageCode: targetLanguageCode,
        contents: [originalText],
        mimeType: 'text/plain', // mime types: text/plain, text/html
    };

    try {
        const response = await translationClient.translateText(request);
        const translatedText = response[0].translations[0].translatedText;
        console.log(`translate result: ${translatedText}`);
        return translatedText;
    } catch (error) {
        console.error(`translate error: ${error}`);
        return null;
    }
}

async function transcriptAudio(
    audio,
    encoding,
    sampleRateHertz,
    languageCode,
    alternativeLanguageCodes
) {
    const config = {
        model: "latest_short",
        enableWordTimeOffsets: true,
        encoding: encoding,
        sampleRateHertz: sampleRateHertz,
        languageCode: languageCode,
        alternativeLanguageCodes: alternativeLanguageCodes ?? [],
    };

    const request = {
        config: config,
        audio,
    };

    // Detects speech in the audio file
    const [response] = await transcriptClient.recognize(request);
    const transcription = response.results
        .map((result) => result.alternatives[0].transcript)
        .join("\n");
    logger.info(`Transcription: ${transcription}`);

    return transcription;
}

module.exports = {
    translateText,
    transcriptAudio,
};
