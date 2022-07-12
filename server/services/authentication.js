const serviceAccount = require(`../../${process.env.FIREBASE_CONFIG}`);

const passport = require('passport');
const LocalStrategy = require('passport-local');
const JwtStrategy = require('passport-jwt').Strategy;
const CustomStrategy = require('passport-custom').Strategy;
const ExtractJwt = require('passport-jwt').ExtractJwt;
const jwt = require('jsonwebtoken');
const jwtDecode = require('jwt-decode');

const bcrypt = require('bcryptjs');
const query = require('../query');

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

const createAccessToken = async(email) => {
    try {
        const token = await jwt.sign({
            email
        },
        serviceAccount.private_key, {
            expiresIn: TOKEN_EXPIRETAION});
        
        return token;
    } catch (error) {
        logger.error(error.message);
        throw error;
    } 
}

const createRefreshToken = async(id) => {
    try {
        const token = await jwt.sign({
            id
        },
        serviceAccount.private_key);
        
        return token;
    } catch (error) {
        logger.error(error.message);
        throw error;
    } 
}

const renewToken = async(email, compareToken) => {
    try {
        // Find user by email from db and get user's company & role
        const result = await query.get_user_by_value('email', email);

        if (result.rowCount == 0) {
            const error = new Error(`Can't find matched refresh token`);
            throw error;
        }

        if (result.rows[0].refresh_token == compareToken) {
            const token = await createAccessToken(email);

            return token;
        } else {
            const error = new Error(`Refresh token is not matched`);
            throw error;
        }
    } catch (error) {
        logger.error(error.message);
        throw error;
    } 
}

const checkTokenExpire = (expirationTime) => {
    try { 
        const currentTime = new Date() / 1000;

        if (currentTime > expirationTime) {
            const message = 'Token is expired, Please login again';
            logger.debug(message);
            const error = new Error(message);

            throw error;
        }
    } catch (error) {
        logger.error(error.message);
        throw error;
    } 
}

const decodeToken = (token) => {
    return jwtDecode(token);
}

passport.use(
    new JwtStrategy(jwtOptions, async (req, payload, done) => {
        try {
            //check token expire
            checkTokenExpire(payload.exp);

            // Find user by email from db and get user's company & role
            const user = await query.get_user_by_value('email', payload.email);

            // Send error if user is not found
            if (user.rowCount === 0) {
                const err = {
                    token: null,
                    iat: null,
                    message: "Invalid user information",
                };
                return done(err);
            }

            //FIXME: ADD MENU ACCESSIBLITITY HERE IF NEEDED

            const {
                password,
                ...user_info
            } = user.rows[0];
            return done(null, user_info);
            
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
                        const token = await createAccessToken(basicUserInfo.email);
                        const refreshToken = await createRefreshToken(basicUserInfo.id);
                        
                        return done(null, {...basicUserInfo, token, refresh_token: refreshToken});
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

module.exports = {
    renewToken,
    decodeToken
}