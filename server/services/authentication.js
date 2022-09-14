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

const createAccessToken = async (email, moduleID) => {
    try {
        const token = await jwt.sign({
                email,
                module_id: moduleID
            },
            serviceAccount.private_key, {
                expiresIn: TOKEN_EXPIRETAION
            });

        return token;
    } catch (error) {
        logger.error(error.message);
        throw error;
    }
}

const createRefreshToken = async (id) => {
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

const renewToken = async (email, moduleID, compareToken) => {
    try {
        // Find user by email from db and get user's company & role
        const result = await query.get_user_by_value('email', email);

        if (result.rowCount == 0) {
            const error = new Error(`Can't find matched refresh token`);
            throw error;
        }

        if (result.rows[0].refresh_token == compareToken) {
            const token = await createAccessToken(email, moduleID);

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

const hashPassword = (password, callback) => {
    bcrypt.hash(password, 8, async (error, hash) => {
        if (error) {
            logger.debug(error.message);
            throw error;
        }

        callback(hash);
    });
}

const decodeToken = (token) => {
    return jwtDecode(token);
}

const getUserInformation = async (email) => {
    try {
        // Find user by email from db and get user's company & role
        const user = await query.get_user_by_value('email', email);

        if (user.rows.length > 0 && user.rows[0].profile_url !== null) {
            await Promise.all(
                user.rows[0].profile_url = await storage.convertResourceAddress(
                    user.rows[0].profile_url
                )
            )
        }

        // Send error if user is not found
        if (user.rowCount === 0) {
            const error = new Error('Invalid user information');

            logger.error(error.message);
            throw error;
        }

        return user.rows[0];
    } catch (error) {
        logger.error(error.message);
        throw error;
    }

}

const checkUserAuth = async (basicUserInfo, passwordCheck) => {
    try {
        // If correct email & password is given, login user
        let authError = null;

        //password match
        if (!passwordCheck) {
            authError = new Error('Password is incorrect');
        }

        //check email auth
        if (!basicUserInfo.is_email_auth) {
            authError = new Error('email is not authrized');
        }
        //check ban status
        if (basicUserInfo.is_banned) {
            authError = new Error('Account has been suspended');
        }

        if (authError != null) {
            logger.error(authError.message);
            throw authError;
        }
    } catch (error) {
        logger.error(error.message);
        throw error;
    }
}

const createTokenSet = async (userID, email, moduleID) => {
    try {
        // create access token
        const token = await createAccessToken(email, moduleID);
        const refreshToken = await createRefreshToken(userID);

        return {
            token,
            refreshToken
        }
    } catch (error) {
        logger.error(error.message);
        throw error;
    }
}

function AUTHENTICATE(request, response, next) {
    passport.authenticate('jwt', {
        session: false,
        failureRedirect: '/'
    }, async (error, user, info) => {
        if (error || !user) {
            logger.debug(error ? error.message : info.message);
            next({
                statusCode: 200,
                message: error ? error.message : info.message
            });
        }
        request.user = user;
        next();
    })(request, response, next);
}

const AUTHENTICATE_LOCAL = passport.authenticate("local", {
    session: false
});

const AUTHENTICATE_QR = passport.authenticate('qr', {
    session: false
});

passport.use(
    new JwtStrategy(jwtOptions, async (req, payload, done) => {
        try {
            //get user info
            const user = await getUserInformation(payload.email);

            // remove password
            const {
                password,
                ...basicUserInfo
            } = user;

            return done(null, {
                ...basicUserInfo,
                module_id: payload.module_id
            });

        } catch (err) {
            return done(err);
        }
    })
);

passport.use(
    new LocalStrategy({
            usernameField: 'email',
            passwordField: 'password'
        },
        async (inputEmail, inputPassword, done) => {
            try {
                //get user info
                const user = await getUserInformation(inputEmail);

                //get rid of password
                const {
                    password,
                    ...basicUserInfo
                } = user;

                //check auth
                await checkUserAuth(basicUserInfo, await bcrypt.compare(inputPassword, password));

                // // create access token
                // const token = await createAccessToken(basicUserInfo.email);
                // const refreshToken = await createRefreshToken(basicUserInfo.id);

                return done(null, basicUserInfo);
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
            } = decodeAES(req.query.qr);

            //get user info
            const user = await getUserInformation(email);

            //check auth
            await checkUserAuth(user, (password === user.password ? true : false));

            // create access token
            // const token = await createAccessToken(basicUserInfo.email);
            // const refreshToken = await createRefreshToken(basicUserInfo.id);

            return done(null, user);
        } catch (err) {
            return done(err);
        }
    }
));

module.exports = {
    renewToken,
    decodeToken,
    createRefreshToken,
    hashPassword,
    AUTHENTICATE,
    AUTHENTICATE_LOCAL,
    AUTHENTICATE_QR,
    createTokenSet
}