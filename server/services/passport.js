const serviceAccount = require(`../../${process.env.FIREBASE_CONFIG}`);

const passport = require('passport');
const LocalStrategy = require('passport-local');
const JwtStrategy = require('passport-jwt').Strategy;
const CustomStrategy = require('passport-custom').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const jwt = require('jsonwebtoken');

const bcrypt = require('bcryptjs');
const query = require('../query');
const storage = require("../utils/storage");
const logger = require('../utils/logger')('passport.js');

const TOKEN_EXPIRETAION = '6h';
const {
    encodeAES,
    decodeAES
} = require("../utils/crypto_rsa.js");

const jwtOptions = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    // algorithms: ['RS256'],
    secretOrKey: serviceAccount.private_key,
    passReqToCallback: true,
};

const createAccessToken = async(userInfo) => {
    try {
        const token = await jwt.sign({
            premiumAccount: true,
            email: userInfo.email,
            module_id: userInfo.module_id,
            device_token: userInfo.device_token
        },
        serviceAccount.private_key, {
            expiresIn: TOKEN_EXPIRETAION});
        
        return token;
    } catch (error) {
        logger.error(error.message);
        throw error;
    } 
}

passport.use(
    new JwtStrategy(jwtOptions, async (req, payload, done) => {
        try {
            // Find user by email from db and get user's company & role
            const user = await query.get_user_by_value('email', payload.email);

            // Send error if user is not found
            if (user.rowCount === 0) {
                const err = {
                    token: null,
                    iat: null,
                    message: "Provided email is not found",
                };
                return done(err);
            } else {
                // Set req.user to user_data. Any routes that use passport.authenticate('jwt') middleware can now have access to req.user object
                req.user = user.rows[0];
                req.user['module_id'] = payload.module_id;
                req.user['ip_address'] = payload.ip_address;
                req.user['mac_address'] = payload.mac_address;
                req.user['device_token'] = payload.device_token;

                // convert resource's url to real address
                req.user.profile_url = await storage.convertResourceAddress(
                    req.user.profile_url
                );

                let group_roles;

                if (req.user.is_system_admin) {
                    group_roles = await query.get_all_groups();
                } else {
                    group_roles = await query.get_all_groups_by_company_id(
                        req.user.company_id
                    );
                }
                const all_menus = await query.get_accessible_menu_list(req.user.id);
                const get_menu_by_level = (menu_type) =>
                    all_menus.rows.filter(({
                        type
                    }) => type === menu_type);
                const level_1_menus = get_menu_by_level("MENU_L1");
                const level_2_menus = get_menu_by_level("MENU_L2");
                const level_3_menus = get_menu_by_level("MENU_L3");
                const buttons = all_menus.rows.filter(({
                    type
                }) => type === "BUTTON");
                const user_data = {
                    ...req.user,
                    group_roles: group_roles.rows,
                    menu: {
                        level_1_menus,
                        level_2_menus,
                        level_3_menus,
                        buttons,
                    },
                };
                const {
                    password,
                    ...user_info
                } = user_data;
                return done(null, user_info);
            }
        } catch (err) {
            return done(err);
        }
    })
);

passport.use(
    new LocalStrategy({
            usernameField: "email",
        },
        async (email, password, done) => {
            try {
                // Find user by email from db
                const user = await query.get_user_by_value("email", email);

                // Send error if user is not found
                if (user.rowCount === 0) {
                    const err = {
                        message: "Email is incorrect",
                    };
                    return done(err);
                }

                // Compare hashed password from DB to password provided by user
                const match = await bcrypt.compare(password, user.rows[0].password);

                // If correct email & password is given, login user
                let authError = null;

                if (match) {
                    //get rid of password
                    const {
                        password,
                        ...basicUserInfo
                    } = user.rows[0];

                    //check email auth
                    if (!basicUserInfo.is_email_auth) {
                        authError = {message: 'Password is incorrect'};
                    }
                    //check ban status
                    if (basicUserInfo.is_banned) {
                        authError = {message: 'Account has been suspended'};
                    }
                    
                    if(authError == null) {
                        // create access token
                        const token = await createAccessToken(basicUserInfo);
                        
                        return done(null, {...basicUserInfo, token});
                    }
                } else {
                    authError = {message: 'Can not find matched email address'};
                }
                //handle auth error
                logger.debug(`${authError.message} : ${email}`);
                return done(authError);
                
            } catch (err) {
                return done(err);
            }
        }
    )
);

passport.use('qr', new CustomStrategy(
    async (req, done) => {
        try {
            const {
                email,
                password,
                module_id,
                ip_address,
                mac_address,
                device_token
            } = decodeAES(req.query.qr);

            // Find user by email from db
            const user = await query.get_user_by_value("email", email);

            // Send error if user is not found
            if (user.rowCount === 0) {
                const err = {
                    token: null,
                    iat: null,
                    message: "Email is incorrect",
                };
                return done(err);
            }

            // Compare hashed password from DB to password provided by user
            const match = password === user.rows[0].password ? true : false;

            // If correct email & password is given, login user
            if (match) {
                const {
                    password,
                    ...rest
                } = user.rows[0];
                return done(null, {
                    ...rest,
                    module_id: module_id,
                    ip_address: ip_address,
                    mac_address: mac_address,
                    device_token: device_token
                });
            }

            // Send error if password provided by user is incorrect
            const err = {
                token: null,
                iat: null,
                message: "Password is incorrect",
            };
            return done(err);
        } catch (err) {
            return done(err);
        }
    }
));