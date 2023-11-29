const { AUTHENTICATE } = require('../services/authentication');
const apiFilter = require('../utils/api_filter');
const path = require('path');
const audio = require('../utils/audio_process');
const form = require('../utils/formData');
const { encodeAES } = require('../utils/cipher');
const axios = require('axios');
const logger = require('../utils/logger')('digital_expert.js');

const url = 'https://backend.alli.ai/webapi/generative_answer';
const API_KEY = 'SU93YZM4PME8TRSNCJBGHXP1QJM957WF6M';
const MAX_FILE_SIZE = 1024 * 1024 * 10; //10mb
const MIN_QUERY_LENGTH = 5;

async function requestDigitalExpert(userInfo, query) {
    try {
        if (!query || query.length < MIN_QUERY_LENGTH) {
            throw new Error('Not enough text message');
        }

        const { id, email } = userInfo;
        
        //헤더 구성
        const headers = {
            'Content-Type': 'application/json',
            'API-KEY': API_KEY,
            'OWN-USER-ID': id,
            'USER-EMAIL': email
        };

        const data = {
            query,
        };

        logger.info(`digital expert requested: ${query}`);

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
    app.get('/api/digital_expert_key', AUTHENTICATE, async (req, res) => {
        try {
            //FIXME: 사용자가 digital expert사용가능한지 체크

            //사용가능하다면 api key 암호화
            const encryptedKey = encodeAES(API_KEY);

            //암호화된 api key 전송
            res.status(200).send({
                is_success: true,
                result : {
                    key: encryptedKey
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
            const language = req.user.transcript_lang;

            //폼데이터 파싱
            const { files } = await form.parseFormData(req, false, MAX_FILE_SIZE);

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
        const language = req.user.transcript_lang;

        try {
            //폼데이터 파싱
            const { files } = await form.parseFormData(req, false, MAX_FILE_SIZE);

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
};
