const passport = require('passport');
const fs = require('fs');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', {
    session: false
});
const apiFilter = require("../utils/api_filter");
const create_file = require('../utils/create_file');
const keys = require('../../config/keys');
const logger = require('../utils/logger')('company.js');
const storage = require("../utils/storage");

module.exports = app => {
    app.get('/api/companies', AUTHENTICATE, async (_req, res) => {
        try {
            const company = await query.get_company_list();
            const merged_company = company.rows.reduce((acc, curr) => {
                const duplicate = acc.find(({
                    name
                }) => name === curr.name);

                // 중복되는 도메인 있을시 하나로 mergee
                if (duplicate) {
                    duplicate.domain.push({
                        company_id: curr.id,
                        name: curr.domain
                    });
                    return acc;
                } else {
                    return acc.concat({
                        ...curr,
                        domain: [{
                            company_id: curr.id,
                            name: curr.domain
                        }],
                    });
                }
            }, []);
            const merged_company_with_users_count = await Promise.all(
                merged_company.map(async company => {
                    const users_count = await query.get_users_count_by_company_id(
                        company.id
                    );
                    return {
                        ...company,
                        users_count: users_count.rowCount,
                    };
                })
            );
            return res.status(200).send({
                is_success: true,
                companies: merged_company_with_users_count,
                message: ''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err
            });
        }
    });

    app.get('/api/company', AUTHENTICATE, async (req, res) => {
        try {
            const company_data = await query.get_company_info(req.query.id);
            const company_domain = await query.get_company_domain_by_company_id(
                req.query.id
            );
            company_data.rows[0].logo_url = await storage.convertResourceAddress(company_data.rows[0].logo_url);
            const merged_data = {
                ...company_data.rows[0],
                domain: company_domain.rows.map(({
                    id,
                    domain
                }) => ({
                    id,
                    name: domain,
                })),
            };
            return res.status(200).send({
                is_success: true,
                company: merged_data,
                message: ''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err
            });
        }
    });

    app.post('/api/company', AUTHENTICATE, async (req, res) => {
        try {
            let new_company;
            let {
                blob,
                name,
                description,
                selected_role_company
            } = req.body;

            name = apiFilter.validateFilter(name);
            description = apiFilter.validateFilter(description);

            const company = await query.get_company_by_value(
                'name',
                name.toLowerCase().trim()
            );

            if (company.rowCount > 0) {
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: 'Error: Company with that name already exists'
                    });
            }

            if (blob) {
                const extractedFile = storage.extractPathData(
                    'image',
                    blob,
                    null,
                    name,
                    false
                );
                await storage.uploadFile(extractedFile);
                const {
                    fileName,
                    folder,
                    uuid
                } = extractedFile;
                const url = `${folder}/${uuid}/${fileName}`;
                new_company = await query.create_company(name, description, url);
            } else {
                new_company = await query.create_company(name, description);
            }

            await query.init_company_setting(new_company.rows[0].id);
            await query.save_company_group(new_company.rows[0].id, 1, '');
            logger.info(`Company created: ${new_company.rows[0].id}`);
            return res.status(201).send({
                is_success: true,
                message: 'Company has been created'
            });
        } catch (err) {
            logger.error(`Error while creating new company: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: message.err
            });
        }
    });

    app.put('/api/company', AUTHENTICATE, async (req, res) => {
        try {
            let new_logo_url;
            const {
                blob,
                company_id,
                description,
                is_logo_changed,
                logo_url,
                name,
            } = req.body;

            // create new file if company logo is updated
            if (is_logo_changed && blob) {
                const extractedFile = storage.extractPathData(
                    'image',
                    blob,
                    null,
                    name,
                    false
                );
                await storage.uploadFile(extractedFile);
                const {
                    fileName,
                    folder,
                    uuid
                } = extractedFile;
                new_logo_url = `${folder}/${uuid}/${fileName}`;
            }

            // set logo_url to null if company logo is deleted
            if (is_logo_changed && !blob) {
                new_logo_url = null;
            }

            // do nothing if no change
            if (!is_logo_changed && !blob) {
                new_logo_url = logo_url;
            }

            // delete original company logo image if logo is changed
            if (is_logo_changed && logo_url) {
              await storage.deleteFile(`${logo_url}`);
            }

            await query.update_company_info(
                company_id,
                name,
                description,
                new_logo_url
            );
            logger.info(`Company modified: ${company_id}`);
            return res.status(200).send({
                is_success: true,
                company_id: company_id,
                message: 'Company info has been modified',
            });
        } catch (err) {
            logger.error(`Error while modifiying company ${company_id}: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.delete('/api/company', AUTHENTICATE, async (req, res) => {
        try {
            const {
                id
            } = req.body;
            const company_data = await query.get_company_info(id);

            if (company_data.logo_url) {
                await storage.deleteFile(`${company_data.logo_url}`);
            }

            await query.delete_company(id);
            await query.delete_company_role_by_company_id(id);
            await query.delete_role_permission_by_company_id(id);
            logger.info(`Company deleted: ${id}`);
            return res
                .status(201)
                .send({
                    is_success: true,
                    message: `Company ID: ${id} has been deleted`
                });
        } catch (err) {
            logger.error(`Error while deleting company ${id}: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });
};