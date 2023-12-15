const query = require("../query");
const {
    checkModuleAccessibility,
    getAccessibleFeature,
    getAccessiblePrivacyLevel,
    getDigitalExpertInfo,
} = require("../services/authorization");
const {
    hashPassword,
    decodeToken,
    createRefreshToken,
    createTokenSet,
    AUTHENTICATE,
    AUTHENTICATE_LOCAL,
    AUTHENTICATE_QR,
} = require("../services/authentication");
const { generateFirebaseToken } = require("../utils/firebase_transporter");
const apiFilter = require("../utils/api_filter");
const url = require("url");
const logger = require("../utils/logger")("auth.js");
const { encodeAES } = require("../utils/cipher");
const keys = require("../../config/keys");

module.exports = (app) => {
    app.post("/api/signup", async (req, res, next) => {
        let { email, password, first_name, last_name } = req.body;
        let { company_id } = req.query;

        if (!email) {
            return res.status(200).send({
                is_success: false,
                message: "email is required",
            });
        }

        if (!password) {
            return res.status(200).send({
                is_success: false,
                message: "password is required",
            });
        }

        if (!first_name) {
            return res.status(200).send({
                is_success: false,
                message: "first name is required",
            });
        }

        if (!last_name) {
            return res.status(200).send({
                is_success: false,
                message: "last name is required",
            });
        }

        first_name = apiFilter.validateFilter(first_name);
        last_name = apiFilter.validateFilter(last_name);
        company_id = apiFilter.validateFilter(company_id);

        try {
            // Check if email is already in use
            const user = await query.get_user_by_value("email", email);

            // Create user with encrypted password if email is not in use
            if (user.rowCount === 0) {
                hashPassword(password, async (hash) => {
                    new_user = await query.create_user(
                        email,
                        hash,
                        first_name,
                        last_name,
                        company_id
                    );

                    if (company_id) {
                        await query.assign_company_user(
                            company_id,
                            new_user.rows[0].id
                        );
                        const company_roles =
                            await query.get_company_roles_by_company_id(
                                company_id
                            );

                        const default_role = company_roles.rows.find(
                            (element) => element.is_default === true
                        );
                        await query.create_user_role(
                            new_user.rows[0].id,
                            default_role.id
                        );
                        await query.verify_user_email(email);
                    }

                    logger.info(`New account created: ${email}`);
                    return res.status(201).send({
                        is_success: true,
                        user_id: new_user.rows[0].id,
                        message: "New account has been created successfully",
                    });
                });
            } else {
                // Send error if email is already in use
                logger.info(`Email is already in use: ${email}`);
                return res.status(200).send({
                    is_success: false,
                    message: "Email is already in use",
                });
            }
        } catch (err) {
            return next(err);
        }
    });

    // 로그인
    app.put("/api/login_v2", AUTHENTICATE_LOCAL, async (req, res) => {
        const { id, email, company_id, is_system_admin, is_company_admin } =
            req.user;
        let { module_name, ip_address, mac_address, device_id } = req.body;

        try {
            //filter
            device_id = apiFilter.validateFilter(device_id);
            if (!module_name) {
                return res.status(200).send({
                    is_success: false,
                    message: "module_name is required",
                });
            }

            //AUTHORIZATION STAGE
            //1. check module
            const moduleID = await checkModuleAccessibility(module_name, id);

            //2. retrieve features
            const featureList = await getAccessibleFeature(moduleID, id);
            const isAdmin = is_company_admin || is_system_admin ? true : false;
            const {
                assigned_groups,
                space_privacy_levels,
                content_privacy_levels,
            } = await getAccessiblePrivacyLevel(company_id, id, isAdmin);

            //3. digital expert
            const digitalExpert = await getDigitalExpertInfo(company_id, featureList);

            //4. TOKEN ISSUING STAGE
            const { token, refreshToken } = await createTokenSet(
                id,
                email,
                moduleID
            );

            //5. LOGGING STAGE
            // register refresh token
            await query.set_device_token(id, moduleID, device_id ? device_id : id, 'refresh', refreshToken);

            // Save log info to db
            await query.create_user_log({
                user_id: id,
                feature_id: moduleID,
                ip_address,
                mac_address,
            });

            logger.info(`${req.user.email} logged in with token:${token}`);

            // Send token back to client
            return res.status(200).send({
                is_success: true,
                ...req.user,
                module_id: moduleID,
                token,
                refresh_token: refreshToken,
                feature_list: featureList,
                assigned_groups,
                space_privacy_levels,
                content_privacy_levels,
                digital_expert: digitalExpert,
                message: "",
            });
        } catch (error) {
            logger.error(`Login error : ${error.message}`);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.get("/api/qr", AUTHENTICATE, async (req, res) => {
        try {
            const qr = await query.get_qr_data(req.user.id);
            const encrypted = encodeAES({
                ...qr.rows[0],
            });

            logger.debug(
                `${keys.server_address}/api/login_qr?qr=${encodeURIComponent(
                    encrypted
                )}`
            );
            return res.status(200).send({
                is_success: true,
                result: `${
                    keys.server_address
                }/api/login_qr?qr=${encodeURIComponent(encrypted)}`,
                message: "You have successfully QR data",
            });
        } catch (e) {
            return res.status(200).send({
                is_success: false,
                message: e.message,
            });
        }
    });

    app.get("/api/login_qr", AUTHENTICATE_QR, async (req, res) => {
        try {
            const { id, email } = req.user;

            let { module_name, ip_address, mac_address, device_id } =
                req.query;

            device_id = apiFilter.validateFilter(device_id);

            //AUTHORIZATION STAGE
            //1. check module
            const moduleID = await checkModuleAccessibility(module_name, id);

            //2. retrieve features
            const featureList = await getAccessibleFeature(moduleID, id);

            //TOKEN ISSUING STAGE
            const { token, refreshToken } = await createTokenSet(
                id,
                email,
                moduleID
            );

            // LOGGING STAGE
            //0. register refresh token
            await query.set_device_token(id, moduleID, device_id ? device_id : id, 'refresh', refreshToken);

            //2. Save log info to db
            await query.create_user_log({
                user_id: id,
                feature_id: moduleID,
                ip_address,
                mac_address,
            });

            logger.info(`${req.user.email} logged in`);

            if (module_name === "web") {
                return res.redirect(
                    url.format({
                        pathname: "/",
                        query: {
                            token: req.user.token,
                        },
                    })
                );
            }

            // Send token back to client
            return res.status(200).send({
                is_success: true,
                ...req.user,
                module_id: moduleID,
                token,
                refresh_token: refreshToken,
                feature_list: featureList,
                iat: new Date().getTime(),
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

    app.get("/api/logout", async (req, res) => {
        try {
            logger.info(`User logout`);
            req.logout();
            return res.status(200).send({
                is_success: true,
                message: "You have successfully logged out",
            });
        } catch (error) {
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });


    app.put("/api/logout", async (req, res) => {
        try {
            const { email, id } = req.body;
            req.logout();

            logger.info(`${email} logout`);

            //로그아웃 액티비티 기록
            const path = `${req.method ?? ''} ${req.path ?? ''}`;
            if(id) {
                //로그 기록
                query.log_user_activity(id, path);
            } else if(email) {
                //email만 전달 된 경우 로그 기록
                const user = await query.get_user_by_value("email", email);
                if(user.rowCount > 0) {
                    query.log_user_activity(user.rows[0].id, path);
                }
            }
            
            return res.status(200).send({
                is_success: true,
                message: "You have successfully logged out",
            });
        } catch (error) {
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.get("/api/current_user", AUTHENTICATE, (req, res, next) => {
        try {
            return res.status(200).send({
                is_success: true,
                user: req.user,
            });
        } catch (error) {
            logger.error(error.message);

            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.post("/api/refresh_token", AUTHENTICATE, async (req, res) => {
        try {
            const email = req.user.email;
            const module_id = req.user.module_id;
            const refreshToken = req.body.refreshToken;
            const token = await createRefreshToken(
                email,
                module_id,
                refreshToken
            );

            logger.info(`${email} issued refresh token`);

            return res.status(200).send({
                is_success: true,
                result: {
                    token,
                },
            });
        } catch (e) {
            logger.error(e);
            return res.status(200).send({
                is_success: false,
                message: e.message,
            });
        }
    });

    app.post("/api/device_token", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            const { module_id, device_id, token_type, token } = req.body;

            let message = null;

            if(token_type === 'push') {
                //중복 토큰 제거
                const redundantResult = await query.delete_redundant_token(token);
                if(redundantResult.rowCount > 0) {
                    message = `${redundantResult.rows.map(user=>user.user_id).toString()} user token deleted due to redundancy`;
                }
            }
            
            //신규토큰 등록
            await query.set_device_token(id, module_id, device_id ? device_id : id, token_type, token);

            logger.info(`${id} ${token_type} token updated`);

            return res.status(200).send({
                is_success: true,
                message,
            });
        } catch (e) {
            logger.error(e);
            return res.status(200).send({
                is_success: false,
                message: e.message,
            });
        }
    });

    app.put("/api/user_activity_out", AUTHENTICATE, async (req, res) => {
        try {
            logger.info(`${req.user.id} user_activity_out detected`);
            return res.status(200).send({
                is_success: true,
            });
        } catch (e) {
            logger.error(e);
            return res.status(200).send({
                is_success: false,
                message: e.message,
            });
        }
    });
};
