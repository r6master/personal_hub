const { log } = require('winston');
const { AUTHENTICATE } = require('../services/authentication');
const apiFilter = require('../utils/api_filter');
const axios = require('axios');
const logger = require('../utils/logger')('digital_expert.js');

const url = 'https://backend.alli.ai/webapi/generative_answer';
const API_KEY = 'SU93YZM4PME8TRSNCJBGHXP1QJM957WF6M';

module.exports = (app) => {
    app.post('/api/digital_expert', AUTHENTICATE, async (req, res) => {
        try {
            const { id, email } = req.user;
            const { query } = req.body;

            const headers = {
                'Content-Type': 'application/json',
                'API-KEY': API_KEY,
                'OWN-USER-ID': id,
                'Content-Type': 'application/json',
                'USER-EMAIL': email
            };

            const data = {
                query,
            };

            logger.info(`digital expert requested: ${query}`);

            const response = await axios.post(url, data, { headers });

            logger.info(`digital expert response: ${response.data.answer}`);

            res.status(200).send({
                is_success: true,
                result: response.data.answer,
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
};
