// 회사 role 정보

const passport = require('passport');
const query = require('../query');
const apiFilter = require("../utils/api_filter");
const logger = require('../utils/logger')('company_role.js');
const AUTHENTICATE = passport.authenticate('jwt', {
    session: false
});

module.exports = app => {
    app.get('/api/company_roles', AUTHENTICATE, async (req, res) => {
        try {
            const company_roles = await query.get_company_roles_by_company_id(
                req.query.company_id
            );
            return res.status(200).send({
                is_success: true,
                company_roles: company_roles.rows,
                message: ''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.get('/api/company_role', AUTHENTICATE, async (req, res) => {
        if (!req.query.company_id) {
            return res.status(200).send({
                is_success: false,
                message: 'Company ID is required'
            });
        }

        try {
            const company_role = await query.get_company_roles_for_managers(
                req.query.company_id
            );
            return res.status(200).send({is_success:true, company_role:company_role.rows, message:''});
        } catch (err) {
            return res.status(200).send({is_success:false, message:err.message});
        }
    });

    app.post('/api/company_role', AUTHENTICATE, async (req, res) => {
        try {
            let {
                company_id,
                name,
                description
            } = req.body;

            name = apiFilter.validateFilter(name);

            const company_roles = await query.get_company_roles_by_company_id(
                company_id
            );
            const is_duplicate = company_roles.rows.find(
                role => role.name.toLowerCase().trim() === name.toLowerCase().trim()
            );

            if (is_duplicate) {
                logger.info(
                    `Duplicate role name. Please enter a different role name: ${name}`
                );
                return res.status(200).send({
                    is_success: false,
                    message: 'Duplicate role name',
                    description: 'Please enter a different role name',
                });
            }

            const new_company_role = await query.create_company_role({
                company_id,
                name,
                description,
                is_default: false,
            });
            logger.info(`New company role created: ${name}`);
            return res.status(201).send({
                is_success: true,
                message: 'New role added',
                description: 'New role has been successfully added',
                result: new_company_role.rows[0]
            });
        } catch (err) {
            logger.error(`Error while creating company role: ${err}`);
            return res.status(200).send({is_success:false, message: err.message});
        }
    });

    app.put('/api/company_role', AUTHENTICATE, async (req, res) => {
        if (req.body.data.every(({
                is_default
            }) => !is_default)) {
            logger.info('A default role must be checked');
            return res.status(200).send({
                is_success: false,
                message: 'Default role required',
                description: 'A default role must be checked',
            });
        }

        if (req.body.data.filter(({
                is_default
            }) => is_default).length > 1) {
            logger.info('Only one default role must be checked');
            return res.status(200).send({
                is_success: false,
                message: 'Too many default roles checked',
                description: 'Only one default role must be checked',
            });
        }

        try {
            for (const role of req.body.data) {
                const {
                    id,
                    name,
                    description,
                    is_default
                } = role;
                await query.modify_company_role({
                    id,
                    name:apiFilter.validateFilter(name),
                    description:apiFilter.validateFilter(description),
                    is_default
                });
            }

            return res.status(201).send({
                is_success: true,
                message: 'Role modified',
                description: 'Role information has been successfully modified',
            });
        } catch (err) {
            logger.error(`Error while modifying company role: ${err}`);
            return res.status(200).send({is_success:false, message:err.message});
        }
    });

    app.delete('/api/company_role', AUTHENTICATE, async (req, res) => {
        try {
            const company_default_role = await query.get_company_default_role(
                req.body.company_id
            );
            const users = await query.get_user_role_by_value(
                'role_id',
                req.body.role_id
            );
            for (const user of users.rows) {
                await query.modify_user_role(
                    user.user_id,
                    company_default_role.rows[0].id
                );
            }
            await query.delete_company_role(req.body.role_id);
            logger.info(`Company role deleted: ${req.body.role_id}`);
            return res.status(200).send({
                is_success: true,
                message: 'Company role has been deleted'
            });
        } catch (err) {
            logger.error(`Error while deleting company role: ${err}`);
            return res.status(200).send({is_success:false, message:err});
        }
    });
};