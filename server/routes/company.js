const query = require('../query');
const { AUTHENTICATE } = require('../services/authentication');
const apiFilter = require("../utils/api_filter");
const logger = require('../utils/logger')('company.js');
const storage = require("../utils/storage");

module.exports = app => {
    app.get('/api/company_manager_assignable_users', AUTHENTICATE, async (req, res) => {
        const {
            id
        } = req.user
        let {
            company_id,
            keyword,
            limit
        } = req.query;

        try {
            company_id = apiFilter.validateFilter(company_id);
            keyword = apiFilter.validateFilter(keyword, false);
            limit = apiFilter.validateDefaultValueFilter(limit, 5);

            const result = await query.get_company_manager_assignable_users(id, company_id, limit, keyword);

            return res.status(200).send({
                is_success: true,
                result: {
                    users: result.rows
                },
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.put('/api/company_manager_user', AUTHENTICATE, async (req, res) => {
        let {
            user_id
        } = req.body;

        try {
            const result = await query.update_company_manager_user(user_id, true);

            return res.status(200).send({
                is_success: true,
                result: result.rows[0].id,
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.delete('/api/company_manager_user', AUTHENTICATE, async (req, res) => {
        let {
            user_id
        } = req.body;

        try {
            const result = await query.update_company_manager_user(user_id, false);
            return res.status(200).send({
                is_success: true,
                result: result.rows[0].id,
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.get('/api/companies', AUTHENTICATE, async (req, res) => {
        let {
            keyword,
            sort_key,
            sort_order,
            page,
            limit,
        } = req.query;

        let total_count;
        let company_list;

        try {
            // validate filters
            keyword = apiFilter.validateFilter(keyword, false);
            page = apiFilter.validateFilter(page, false);
            limit = apiFilter.validateFilter(limit, false);
            sort_key = apiFilter.validateSortKey("company", sort_key);
            sort_order = apiFilter.validateSortOrder(sort_order);

            total_count = await query.get_company_list_count({
                keyword,
            });

            company_list = await query.get_company_list({
                keyword,
                sort_key,
                sort_order,
                page,
                limit,
            });

            await Promise.all(
                company_list.rows.map(async (element) => {
                    if (element.profile_url !== null) {
                        element.profile_url = await storage.convertResourceAddress(
                            element.profile_url
                        );
                    }
                }));

            return res.status(200).send({
                is_success: true,
                result: {
                    page,
                    limit,
                    companies: company_list.rows,
                    total_count: total_count.rows[0].total_count,
                },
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
        const {
            id
        } = req.query
        try {
            const company_data = await query.get_company_info(id);
            const company_managers = await query.get_company_managers(
                id, req.user.id
            );

            const system_privacy_levels = await query.get_privacy_level();
            const space_privacy_levels = await query.get_company_space_privacy_level(id);
            const content_privacy_levels = await query.get_company_content_privacy_level(id);

            if (company_data.rows[0].logo_url) {
                await Promise.all(company_data.rows[0].logo_url = await storage.convertResourceAddress(
                    company_data.rows[0].logo_url
                ));
            }


            const managers = await Promise.all(company_managers.rows.map(async (element) => {
                if (element.profile_url !== null) {
                    element.profile_url = await storage.convertResourceAddress(
                        element.profile_url
                    );
                }
                return element
            }));

            return res.status(200).send({
                is_success: true,
                result: 
                    {
                        ...company_data.rows[0],
                        managers: [... company_managers.rows],
                        system_privacy_levels: [... system_privacy_levels.rows],
                        space_privacy_levels: [... space_privacy_levels.rows],
                        content_privacy_levels: [... content_privacy_levels.rows]

                    },
                message: ''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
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
                plan_id,
                time_from,
                time_to
            } = req.body;

            name = apiFilter.validateFilter(name);
            description = apiFilter.validateFilter(description);
            plan_id = apiFilter.validateFilter(plan_id);
            time_from = apiFilter.validateFilter(time_from);
            time_to = apiFilter.validateFilter(time_to);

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
                new_company = await query.create_company(name, description, url, plan_id, time_from, time_to);
            } else {
                new_company = await query.create_company(name, description, null, plan_id, time_from, time_to);
            }

            await query.init_company_setting(new_company.rows[0].id);
            // await query.save_company_group(new_company.rows[0].id, 1, '');
            logger.info(`Company created: ${new_company.rows[0].id}`);
            return res.status(201).send({
                is_success: true,
                result: new_company.rows[0],
                message: 'Company has been created'
            });
        } catch (err) {
            logger.error(`Error while creating new company: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message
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
                plan_id,
                time_from,
                time_to,
                is_allow_onprem_function,
                space_privacy_levels,
                content_privacy_levels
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

            //회사정보 업데이트
            const company = await query.update_company_info(
                company_id,
                name,
                description,
                new_logo_url,
                plan_id,
                time_from,
                time_to,
                is_allow_onprem_function ? true : false
            );

            //privacy level 정보 업데이트
            await query.reset_company_space_privacy_level(company_id);
            await query.set_company_space_privacy_level(company_id, space_privacy_levels);
            await query.reset_company_content_privacy_level(company_id);
            await query.set_company_content_privacy_level(company_id, space_privacy_levels);

            logger.info(`Company modified: ${company_id}`);
            return res.status(200).send({
                is_success: true,
                result: company.rows[0],
                message: 'Company info has been modified',
            });
        } catch (err) {
            logger.error(err.message);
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
            await query.delete_permission_by_company_id(id);
            logger.info(`Company deleted: ${id}`);
            return res
                .status(201)
                .send({
                    is_success: true,
                    result: id,
                    message: `Company ID: ${id} has been deleted`
                });
        } catch (err) {
            logger.error(`Error while deleting company. ${err.message}`);
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.get('/api/company_landing_page_path', async (req, res) => {
        try {
            const {
                url
            } = req.query;
            const companyLandingPageInfo = await query.get_company_custom_landing_info(url);

            return res
                .status(200)
                .send({
                    is_success: true,
                    result: companyLandingPageInfo.rows[0].path,
                    message: ``
                });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });
};