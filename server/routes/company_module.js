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
            const roles = await query.get_company_roles_by_company_id(company_id);
            const company_modules = await query.get_company_module(company_id);
            const company_admin = roles.rows.find(
                ({
                    name
                }) => name === 'Company Admin'
            );

            // 지울 회사 모듈 계산
            const company_modules_to_delete = company_modules.rows.filter(
                ({
                    id
                }) => !modules.some(module => module.id === id)
            );
            // 새로 추가된 모듈 계산
            const company_modules_to_insert = modules.filter(
                ({
                    id
                }) => !company_modules.rows.some(module => module.id === id)
            );
            if (company_modules_to_delete.length > 0) {
                for (const module of company_modules_to_delete) {
                    await query.delete_company_module(company_id, module.id);
                    await query.delete_company_module_permission(company_id, module.id);
                }
            }
            if (company_modules_to_insert.length > 0) {
                for (const module of company_modules_to_insert) {
                    await query.create_company_module(company_id, module.id);
                    const features = await query.get_features_by_module_id(module.id);

                    if(company_admin){
                        for (const feature of features.rows) {
                            await query.create_role_permission(
                                company_id,
                                feature.id,
                                company_admin.id
                            );
                        }
                    }
                }
            }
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