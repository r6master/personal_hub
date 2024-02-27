import { useState, useCallback, useRef } from 'react';
import { postTranslate } from '../../utils/postTranslate';
import { useSelector } from 'react-redux';
import { debounce } from 'lodash';
export const useTranslation = (initialState = {}) => {
    const [translatedTexts, setTranslatedTexts] = useState(initialState);
    const [isTranslating, setIsTranslating] = useState(false);

    const currentUserLang = useSelector(state => state.current_user.data.transcript_lang);

    const resetTranslatedTexts = useCallback(() => {
        setTranslatedTexts({});
    }, []);

    const handleTranslate = useCallback(
        debounce(async ({ text, textId, sourceLang, targetLang }) => {
            setIsTranslating(true);
            let sourceLanguageCode;
            let targetLanguageCode;

            // If sourceLang, targetLang values are not provided, use existing values
            sourceLanguageCode = sourceLang ? sourceLang : translatedTexts[textId]?.sourceLanguage;
            targetLanguageCode = targetLang ? targetLang : currentUserLang;

            const result = await postTranslate(text, sourceLanguageCode, targetLanguageCode);

            const {translatedResult, languageFrom ,isSuccess, message } = result;
            if (isSuccess) {
                setIsTranslating(false);
                setTranslatedTexts(prevTexts => ({
                    ...prevTexts,
                    [textId]: {
                        sourceText: text,
                        translatedText: translatedResult,
                        sourceLanguage: languageFrom,
                        targetLanguage: targetLanguageCode,
                    },
                }));
            }

            if(message){
                console.log(message)
            }
        }, 1000),
        [translatedTexts, currentUserLang],
    );

    const handleSelectSourceLanguage = useCallback(
        textId => language => {
            setTranslatedTexts(prevTexts => ({
                ...prevTexts,
                [textId]: {
                    ...prevTexts[textId],
                    sourceLanguage: language.languageCode,
                },
            }));

            handleTranslate({
                text: translatedTexts[textId].sourceText,
                textId,
                sourceLang: language.languageCode,
            });
        },
        [translatedTexts, handleTranslate],
    );

    const handleSelectTargetLanguage = useCallback(
        textId => language => {
            setTranslatedTexts(prevTexts => ({
                ...prevTexts,
                [textId]: {
                    ...prevTexts[textId],
                    targetLanguage: language.languageCode,
                },
            }));

            handleTranslate({
                text: translatedTexts[textId].sourceText,
                textId,
                targetLang: language.languageCode,
            });
        },
        [translatedTexts, handleTranslate],
    );

    return {
        translatedTexts,
        handleTranslate,
        handleSelectSourceLanguage,
        handleSelectTargetLanguage,
        resetTranslatedTexts,
        isTranslating
    };
};
