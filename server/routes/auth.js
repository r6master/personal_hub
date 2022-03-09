const passport = require('passport');
const bcrypt = require('bcryptjs');
const query = require('../query');
const jwt = require('jsonwebtoken');
const serviceAccount = require('../../zinnoemv-441fd23641f6.json');
const firebase = require("../utils/firebase_transporter");
const apiFilter = require("../utils/api_filter");
const logger = require('../utils/logger')('auth.js');

module.exports = app => {
    // init firebase app
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: 'https://intellian-20f4f.firebaseio.com',
    });

    // 로그인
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
            const {
                module_id,
                ip_address,
                mac_address
            } = req.body;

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

            //fcreate firebase token
            const additionalClaims = {
                premiumAccount: true,
                email,
                first_name,
                last_name,
            };

            admin
                .auth()
                .createCustomToken(id, additionalClaims)
                .then(async function(token) {
                    // Sign in using custom token
                    fireauth.signInWithCustomToken(token).catch(err => logger.error(err));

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
                })
                .catch(function(err) {
                    logger.error('There was an error while creating custom token');
                    return res.status(200).send({
                        is_success: false,
                        message: err.message
                    });
                });
        }
    );

    app.post('/api/signup', async (req, res, next) => {
        const {
            email,
            password,
            first_name,
            last_name
        } = req.body;

        try {
            // Check if email is already in use
            const user = await query.get_user_by_value('email', email);

            // Create user with encrypted password if email is not in use
            if (user.rowCount === 0) {
                bcrypt.hash(password, 8, async (err, hash) => {
                    if (err) {
                        return next(err);
                    }

                    let new_user;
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
        (req, res) => res.status(200).send({
            is_success: true,
            user: req.user
        })
    );

    app.get('/api/qr', async (req, res) => {
        try {
            logger.info('QR data');

            const qr = await query.get_qr_data(req.query.id)

            res.status(200).send({
                is_success: true,
                result: qr.rows[0],
                message: 'You have successfully QR data',
            });
        } catch (e) {
            res.status(200).send({
                is_success: false,
                message: e.message,
            });
        }
    });
};