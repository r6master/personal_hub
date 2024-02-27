const { AUTHENTICATE } = require('../services/authentication');
const query = require("../query");
const path = require('path');
const audio = require('../utils/audio_process');
const form = require('../utils/formData');
const { encodeAES } = require('../utils/cipher');
const axios = require('axios');
const {TranslationServiceClient} = require('@google-cloud/translate');
const { exceptions } = require('winston');
const ai = require('../utils/ai');
const logger = require('../utils/logger')('digital_expert.js');

const MAX_FILE_SIZE = 1024 * 1024 * 10; //10mb
const MIN_QUERY_LENGTH = 2;
const DEFAULT_LOCATION = 'asia-northeast3-a';

async function requestDigitalExpert(userInfo, question) {
    try {
        if (!question || question.length < MIN_QUERY_LENGTH) {
            throw new Error('Not enough text message');
        }

        const { id, email, company_id } = userInfo;

        const digitalExpertResult = await query.get_digital_expert_info(company_id);
        const url = digitalExpertResult.rows[0].api_address;
        const api_key = digitalExpertResult.rows[0].api_key;
        
        //헤더 구성
        const headers = {
            'Content-Type': 'application/json',
            'API-KEY': api_key,
            'OWN-USER-ID': id,
            'USER-EMAIL': email
        };

        const data = {
            query: question,
        };

        logger.info(`digital expert requested: ${question}`);

        //digital expert 요청
        const response = await axios.post(url, data, { headers });

        logger.info(`digital expert response: ${response.data.answer}`);

        return response.data.answer;
    } catch (error) {
        logger.error(error.message);
        throw error;
    }
}

module.exports = (app) => {
    app.get('/api/digital_expert_info', AUTHENTICATE, async (req, res) => {
        try {
            const { company_id } = req.user;

            //사용자가 digital expert사용가능한지 체크
            const digitalExpertResult = await query.get_digital_expert_info(company_id);
            if(digitalExpertResult.rows.length === 0) throw exceptions('Digital Expert is not available');

            const api_address = digitalExpertResult.rows[0].api_address;
            const api_key = encodeAES(digitalExpertResult.rows[0].api_key);
            const app_address = encodeAES(digitalExpertResult.rows[0].app_address);

            //암호화된 api key 전송
            res.status(200).send({
                is_success: true,
                result : {
                    app_address,
                    api_address,
                    api_key
                },
                message: null,
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.get('/api/digital_expert_key', AUTHENTICATE, async (req, res) => {
        try {
            const { company_id } = req.user;

            //사용자가 digital expert사용가능한지 체크
            const digitalExpertResult = await query.get_digital_expert_info(company_id);
            if(digitalExpertResult.rows.length === 0) throw exceptions('Digital Expert is not available');

            const url = digitalExpertResult.rows[0].url;
            const API_KEY = encodeAES(digitalExpertResult.rows[0].key);

            //암호화된 api key 전송
            res.status(200).send({
                is_success: true,
                result : {
                    key: API_KEY
                },
                message: null,
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.post('/api/digital_expert', AUTHENTICATE, async (req, res) => {
        try {
            const query = req.body.query;
            //digital expert에게 문의
            const result = await requestDigitalExpert(req.user, query);

            res.status(200).send({
                is_success: true,
                result : {
                    text: result
                },
                message: null,
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.post("/api/voice_digital_expert", AUTHENTICATE, async (req, res) => {
        try {
            const userID = req.user.id;
            
            //폼데이터 파싱
            const { fields, files } = await form.parseFormData(req, false, MAX_FILE_SIZE);
            const language = fields.language ?? req.user.transcript_lang;

            //코덱변환을 위한 파일 준비
            const oldPath = files.audio_file.filepath;
            const newPath = path.join(__dirname,'../../', `audioMemos/${userID}.mp3`);

            //음성 처리를 위해 mp3로 변환
            const convertResult = await audio.speechToText(oldPath, newPath, language, 'webm');

            //digital expert에게 문의
            const result = await requestDigitalExpert(req.user, convertResult);
    
            return res.status(200).send({
                is_success: true,
                result: {
                    text: result
                },
                message: "",
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.post("/api/transcript", AUTHENTICATE, async (req, res) => {
        const userID = req.user.id;
        
        try {
            //폼데이터 파싱
            const { fields, files } = await form.parseFormData(req, false, MAX_FILE_SIZE);
            const language = fields.language ?? req.user.transcript_lang;

            //코덱변환을 위한 파일 준비
            const oldPath = files.audio_file.filepath;
            const newPath = path.join(__dirname,'../../', `audioMemos/${userID}.mp3`);

            //음성 처리를 위해 mp3로 변환
            const convertResult = await audio.speechToText(oldPath, newPath, language, 'webm');
    
            return res.status(200).send({
                is_success: true,
                result: {
                    text: convertResult
                },
                message: "",
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.post("/api/translate", AUTHENTICATE, async (req, res) => {
        try {
            const { text, language_from, language_to } = req.body;
            // if(!language_from || !language_to) throw new Error('Language is not defined');
            if( !language_to) throw new Error('Language is not defined');

            const result = await ai.translateText(text, language_from, language_to);
    
            return res.status(200).send({
                is_success: true,
                result: {
                    text: result.translatedText,
                    language_from: result.language_from
                },
                message: "",
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });
};
