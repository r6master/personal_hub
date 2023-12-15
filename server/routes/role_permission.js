const query = require('../query');
const logger = require('../utils/logger')('role_permission.js');
const { AUTHENTICATE } = require('../services/authentication');

module.exports = app => {
    app.get('/api/role_permissions', AUTHENTICATE, async (req, res) => {
        try {
            const role_permissions = await query.get_company_role_permissions(
                req.query.company_id
            );

            const merged_role_permissions = role_permissions.rows.reduce(
                (acc, curr) => {
                    const duplicate = acc.find(({
                        role_id
                    }) => role_id === curr.role_id);
                    if (duplicate) {
                        duplicate.permissions.push({
                            id: curr.feature_id,
                            parent_id: curr.parent_feature_id,
                            name: curr.feature_name,
                        });
                        return acc;
                    } else {
                        return acc.concat({
                            company_id: curr.company_id,
                            role_id: curr.role_id,
                            role_name: curr.role_name,
                            permissions: curr.feature_id ?
                                [{
                                    id: curr.feature_id,
                                    parent_id: curr.parent_feature_id,
                                    name: curr.feature_name,
                                }, ] :
                                [],
                        });
                    }
                },
                []
            );

            return res.status(200).send({
                is_success: true,
                role_permissions: merged_role_permissions,
                message: ''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.post('/api/role_permission', AUTHENTICATE, async (req, res) => {
        try {
            const rolePermissions = req.body;

            for(let i=0; i<rolePermissions.length; i++) {
                const permissions = rolePermissions[i].permissions;
                const roleID = rolePermissions[i].role_id;
                const companyID = rolePermissions[i].company_id;

                //기존 role 제거
                await query.delete_role_permission(roleID);

                //신규 feature mapping
                if (permissions.length > 0) {
                    const featureIDs = permissions.map(permission=>permission.feature_id);
                    await query.create_role_permissions(companyID, featureIDs, roleID);
                }
            }

            logger.info(
                `Role permission updated for company ${req.body[0].company_id}`
            );
            return res
                .status(201)
                .send({
                    is_success: true,
                    message: 'Permissions have been updated successfully'
                });
        } catch (err) {
            logger.error(`Error while creating role permission: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });
};