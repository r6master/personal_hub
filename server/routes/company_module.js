const query = require('../query');
const logger = require('../utils/logger')('company_module.js');
const { AUTHENTICATE } = require('../services/authentication');

module.exports = app => {
    app.get('/api/company_module', AUTHENTICATE, async (req, res) => {
        if (!req.query.company_id) {
            return res.status(200).send({
                is_success: false,
                message: 'Company ID is required'
            });
        }

        try {
            const company_modules = await query.get_company_module(
                req.query.company_id
            );
            return res.status(200).send({
                is_success: true,
                company_modules: company_modules.rows,
                message:''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.post('/api/company_module', AUTHENTICATE, async (req, res) => {
        const {
            company_id,
            modules
        } = req.body;
        try {
            //기존 모듈 삭제
            await query.delete_company_module(company_id);

            //새로운 모듈 추가
            modules.map(async(module) => {
                await query.add_company_module(module);
            })

            //기본 permission 맵핑
            await query.set_company_default_permissions(company_id);
            
            logger.info(
                `Company modules created: ${modules.map(({ name }) => name)}`
            );
            return res.status(201).send({
                is_success: true,
                message: 'Company modules have been successfully created',
            });
        } catch (error) {
             logger.error(`Error while creating company modules: ${error.message}`);
            return res.status(200).send({
                is_success: false,
                message: error.message
            });
        }
    });
};