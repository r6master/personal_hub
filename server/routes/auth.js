const passport = require('passport');
const bcrypt = require('bcryptjs');
const query = require('../query');
const jwt = require('jsonwebtoken');
const serviceAccount = require(`../../${process.env.FIREBASE_CONFIG}`);
const apiFilter = require("../utils/api_filter");
const logger = require('../utils/logger')('auth.js');
const {
    encodeAES,
    decodeAES
} = require("../utils/crypto_rsa.js");
const keys = require('../../config/keys');
const AUTHENTICATE = passport.authenticate("jwt", {
    session: false,
});
const url = require('url');

module.exports = app => {
    // 로그인
    app.put(
        '/api/login_v2',
        passport.authenticate('local', {
            session: false,
        }),
        async (req, res) => {
            const {
                id,
                email,
                first_name,
                last_name,
                is_email_auth,
                is_banned,
                company_id
            } = req.user;
            let {
                module_name,
                ip_address,
                mac_address,
                device_token
            } = req.body;

            device_token = apiFilter.validateFilter(device_token);

            //1. email authenticate check
            if (!is_email_auth) {
                logger.info(`Email is not verified: ${email}`);
                return res.status(200).send({
                    is_success: false,
                    message: 'Email is not verified'
                });
            }

            //2. banned check
            if (is_banned) {
                logger.info(`Account is suspended: ${email}`);
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: 'Your account has been suspended'
                    });
            }


            //3. module check
            const module_id_result = await query.get_module_id(module_name);

            if (module_id_result.rowCount == 0) {
                logger.info(`Can not find module: ${module_name}`);
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: `Can not find module: ${module_name}`
                    });
            }
            let module_id = module_id_result.rows[0].id;

            const module_accessibility = await query.check_module_accessibility(
                id,
                module_id
            );

            if (company_id !== null && !module_accessibility.rows[0].check_module_accessibility) {
                logger.info(`Account is suspended: ${email}`);
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: 'Your role has been suspended'
                    });
            }

            //4. register device token
            if (device_token) {
                //save token
                const result = await query.save_device_token(id, module_id, device_token);
                if (result.rowCount > 0) {
                    logger.info(`token updated (UID:${id})`);
                }
            }

            const token = await jwt.sign({
                    premiumAccount: true,
                    email,
                    first_name,
                    last_name,
                    module_id,
                    ip_address,
                    mac_address,
                    device_token
                },
                serviceAccount.private_key, {
                    expiresIn: '2h'
                }
            );

            // Save log info to db
            await query.create_user_log({
                ip_address,
                mac_address,
                module_id,
                user_id: id,
            });

            logger.info(
                `User log saved: ${JSON.stringify({
                ip_address,
                mac_address,
                module_id,
                user_id: id,
                })}`
            );
            logger.info(`User login: ${JSON.stringify(req.user)}`);
            // Send token back to client
            return res.status(200).send({
                is_success: true,
                ...req.user,
                module_id,
                token,
                iat: new Date().getTime(),
                message: '',
            });
        }
    );


    app.put(
        '/api/login',
        passport.authenticate('local', {
            session: false,
        }),
        async (req, res) => {
            const {
                id,
                email,
                first_name,
                last_name,
                is_email_auth,
                is_banned,
                company_id
            } = req.user;
            let {
                module_id,
                ip_address,
                mac_address,
                device_token
            } = req.body;

            device_token = apiFilter.validateFilter(device_token);

            //1. email authenticate check
            if (!is_email_auth) {
                logger.info(`Email is not verified: ${email}`);
                return res.status(200).send({
                    is_success: false,
                    message: 'Email is not verified'
                });
            }

            //2. banned check
            if (is_banned) {
                logger.info(`Account is suspended: ${email}`);
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: 'Your account has been suspended'
                    });
            }

            const module_accessibility = await query.check_module_accessibility(
                id,
                module_id
            );

            //3. module check
            if (company_id !== null && !module_accessibility.rows[0].check_module_accessibility) {
                logger.info(`Account is suspended: ${email}`);
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: 'Your role has been suspended'
                    });
            }

            //4. register device token
            if (device_token) {
                //save token
                const result = await query.save_device_token(id, module_id, device_token);
                if (result.rowCount > 0) {
                    logger.info(`token updated (UID:${id})`);
                }
            }

            const token = await jwt.sign({
                    premiumAccount: true,
                    email,
                    first_name,
                    last_name
                },
                serviceAccount.private_key, {
                    expiresIn: '1m'
                }
            );

            // Save log info to db
            await query.create_user_log({
                ip_address,
                mac_address,
                module_id,
                user_id: id,
            });



            logger.info(
                `User log saved: ${JSON.stringify({
          ip_address,
          mac_address,
          module_id,
          user_id: id,
        })}`
            );
            logger.info(`User login: ${JSON.stringify(req.user)}`);
            // Send token back to client
            return res.status(200).send({
                is_success: true,
                ...req.user,
                token,
                iat: new Date().getTime(),
                message: '',
            });
        }
    );

    app.post('/api/signup', async (req, res, next) => {
        let {
            email,
            password,
            first_name,
            last_name
        } = req.body;

        first_name = apiFilter.validateFilter(first_name);
        last_name = apiFilter.validateFilter(last_name);

        try {
            // Check if email is already in use
            const user = await query.get_user_by_value('email', email);

            // Create user with encrypted password if email is not in use
            if (user.rowCount === 0) {
                bcrypt.hash(password, 8, async (err, hash) => {
                    if (err) {
                        return next(err);
                    }

                    const domain = email.split('@')[1];
                    const company_data = await query.get_company_id_by_domain(domain);

                    if (company_data.rowCount === 0) {
                        new_user = await query.create_user(
                            email,
                            hash,
                            first_name,
                            last_name
                        );
                    } else {
                        new_user = await query.create_user(
                            email,
                            hash,
                            first_name,
                            last_name,
                            company_data.rows[0].company_id
                        );
                    }

                    logger.info(`New account created: ${email}`);
                    return res.status(201).send({
                        is_success: true,
                        message: 'New account has been created successfully',
                    });
                });
            } else {
                // Send error if email is already in use
                logger.info(`Email is already in use: ${email}`);
                return res.status(200).send({
                    is_success: false,
                    message: 'Email is already in use',
                });
            }
        } catch (err) {
            return next(err);
        }
    });

    app.get('/api/logout', (req, res) => {
        logger.info('User logout');
        req.logout();
        res.status(200).send({
            is_success,
            message: 'You have successfully logged out',
        });
    });

    app.get(
        '/api/current_user',
        passport.authenticate('jwt', {
            session: false,
        }),
        (req, res) => {
            const {
                id,
                first_name,
                last_name,
                email,
                company_id,
                title,
                telephone,
                profile_url,
                is_support_remote,
                is_email_auth,
                is_company_admin,
                is_system_admin,
                is_banned,
                group_roles,
                menu
            } = req.user;

            return res.status(200).send({
                is_success: true,
                user: {
                    id,
                    first_name,
                    last_name,
                    email,
                    company_id,
                    title,
                    telephone,
                    profile_url,
                    is_support_remote,
                    is_email_auth,
                    is_company_admin,
                    is_system_admin,
                    is_banned,
                    group_roles,
                    menu
                }
            })
        }
    );

    app.get('/api/qr', AUTHENTICATE, async (req, res) => {
        try {
            const qr = await query.get_qr_data(req.query.id);
            const encrypted = encodeAES({
                ...qr.rows[0]
            });

            logger.info('QR data');
            console.log(`${keys.server_address}/api/login_qr?qr=${encodeURIComponent(encrypted)}`);
            res.status(200).send({
                is_success: true,
                result: `${keys.server_address}/api/login_qr?qr=${encodeURIComponent(encrypted)}`,
                message: 'You have successfully QR data',
            });
        } catch (e) {
            res.status(200).send({
                is_success: false,
                message: e.message,
            });
        }
    });

    app.get('/api/login_qr', passport.authenticate('qr', {
        session: false,
    }), async (req, res) => {
        try {
            const {
                id,
                email,
                first_name,
                last_name,
                is_email_auth,
                is_banned,
                company_id
            } = req.user;

            let {
                module_name,
                ip_address,
                mac_address,
                device_token
            } = req.query;

            device_token = apiFilter.validateFilter(device_token);

            //1. email authenticate check
            if (!is_email_auth) {
                logger.info(`Email is not verified: ${email}`);
                return res.status(200).send({
                    is_success: false,
                    message: 'Email is not verified'
                });
            }

            //2. banned check
            if (is_banned) {
                logger.info(`Account is suspended: ${email}`);
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: 'Your account has been suspended'
                    });
            }


            //3. module check
            const module_id_result = await query.get_module_id(module_name);

            if (module_id_result.rowCount == 0) {
                logger.info(`Can not find module: ${module_name}`);
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: `Can not find module: ${module_name}`
                    });
            }
            let module_id = module_id_result.rows[0].id;

            const module_accessibility = await query.check_module_accessibility(
                id,
                module_id
            );

            if (company_id !== null && !module_accessibility.rows[0].check_module_accessibility) {
                logger.info(`Account is suspended: ${email}`);
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: 'Your role has been suspended'
                    });
            }

            //4. register device token
            if (device_token) {
                //save token
                const result = await query.save_device_token(id, module_id, device_token);
                if (result.rowCount > 0) {
                    logger.info(`token updated (UID:${id})`);
                }
            }

            const token = await jwt.sign({
                    premiumAccount: true,
                    email,
                    first_name,
                    last_name,
                    module_id,
                    ip_address,
                    mac_address,
                    device_token
                },
                serviceAccount.private_key, {
                    expiresIn: '2h'
                }
            );

            // Save log info to db
            await query.create_user_log({
                ip_address,
                mac_address,
                module_id,
                user_id: id,
            });

            logger.info(
                `User log saved: ${JSON.stringify({
                ip_address,
                mac_address,
                module_id,
                user_id: id,
                })}`
            );
            logger.info(`User login: ${JSON.stringify(req.user)}`);

            if (module_name === 'zinnoHUB') {
                return res.redirect(url.format({
                    pathname: "/",
                    query: {
                        token: token
                    },
                }));
            }

            // Send token back to client
            return res.status(200).send({
                is_success: true,
                ...req.user,
                module_id,
                token,
                iat: new Date().getTime(),
                message: '',
            });

        } catch (e) {
            logger.error(`QR login: ${e.message}`);
            res.status(200).send({
                is_success: false,
                message: e.message,
            });
        }
    });
};