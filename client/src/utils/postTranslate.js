import axios from 'axios';
import { checkTokenExpire } from './auth';

export const postTranslate = async (text, language_from, language_to) => {
    try {
        const request = await axios.post(
            '/api/translate',
            { text, language_from, language_to },
            await checkTokenExpire(),
        );
        const { is_success, result, message } = request.data;

        if (message.length > 0) {
            throw new Error(message);
        } else {
            return {
                isSuccess: is_success,
                translatedResult:result.text,
                languageFrom: result.language_from
            };
        }
    } catch (error) {
        console.log(error);
        return {
            isSuccess: false,
            message: error.message,
        };
    }
};
