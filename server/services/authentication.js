const {
    getAccessiblePrivacyLevel,
    getAccessibleFeature,
} = require("./authorization");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const JwtStrategy = require("passport-jwt").Strategy;
const CustomStrategy = require("passport-custom").Strategy;
const ExtractJwt = require("passport-jwt").ExtractJwt;
const jwt = require("jsonwebtoken");
const jwtDecode = require("jwt-decode");

const bcrypt = require("bcryptjs");
const query = require("../query");
const storage = require("../utils/storage");
const logger = require("../utils/logger")("authentication.js");

const TOKEN_EXPIRETAION = "6h";

const { encodeAES, decodeAES } = require("../utils/cipher.js");

const jwtOptions = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.TOKEN_KEY,
    passReqToCallback: true,
};

const createAccessToken = async (email, moduleID) => {
    try {
        const token = await jwt.sign(
            {
                email,
                module_id: moduleID,
            },
            process.env.TOKEN_KEY,
            {
                expiresIn: TOKEN_EXPIRETAION,
            }
        );

        return token;
    } catch (error) {
        logger.error(error.message);
        throw error;
    }
};

const createRefreshToken = async (email, moduleID) => {
    try {
        const token = await jwt.sign(
            {
                email: email,
                module_id: moduleID,
            },
            process.env.TOKEN_KEY
        );

        return token;
    } catch (error) {
        logger.error(error.message);
        throw error;
    }
};

const renewToken = async (email, moduleID, compareToken) => {
    try {
        // Find user by email from db and get user's company & role
        const result = await query.get_user_by_value("email", email);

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
};

const checkTokenExpire = (expirationTime) => {
    try {
        const currentTime = new Date() / 1000;

        if (currentTime > expirationTime) {
            const message = "Token is expired, Please login again";
            logger.debug(message);
            const error = new Error(message);

            throw error;
        }
    } catch (error) {
        logger.error(error.message);
        throw error;
    }
};

const hashPassword = (password, callback) => {
    bcrypt.hash(password, 8, async (error, hash) => {
        if (error) {
            logger.debug(error.message);
            throw error;
        }

        callback(hash);
    });
};

const decodeToken = (token) => {
    return jwtDecode(token);
};

const getUserInformation = async (email, moduleID) => {
    try {
        // Find user by email from db and get user's company & role
        const user = await query.get_user_by_value("email", email);

        if (user.rowCount == 0) {
            throw new Error("user is not registered");
        }

        const isAdmin =
            user.rows[0].is_system_admin || user.rows[0].is_company_admin
                ? true
                : false;

        const {
            assigned_groups,
            space_privacy_levels,
            content_privacy_levels,
        } = await getAccessiblePrivacyLevel(
            user.rows[0].company_id,
            user.rows[0].id,
            isAdmin
        );

        let featureList = null;
        if (moduleID) {
            featureList = await getAccessibleFeature(moduleID, user.rows[0].id);
        }

        let digital_expert = { is_available: false };
        //DE 권한 체크
        if(featureList.map(feature=>feature.type === 'DIGITAL_EXPERT').length >0) {
            const digitalExpertResult = await query.get_digital_expert_info(user.rows[0].company_id);

            if(digitalExpertResult.rowCount > 0) {
                digital_expert = {
                    is_available: true,
                    address: digitalExpertResult.rows[0].address,
                    key: encodeAES(digitalExpertResult.rows[0].key),
                }
            }
        }

        if (user.rows.length > 0 && user.rows[0].profile_url !== null) {
            await Promise.all(
                (user.rows[0].profile_url =
                    await storage.convertResourceAddress(
                        user.rows[0].profile_url
                    ))
            );
        }

        // Send error if user is not found
        if (user.rowCount === 0) {
            const error = new Error("Invalid user information");

            logger.error(error.message);
            throw error;
        }

        return {
            ...user.rows[0],
            assigned_groups,
            space_privacy_levels,
            content_privacy_levels,
            feature_list: featureList,
        };
    } catch (error) {
        logger.error(error.message);
        throw error;
    }
};

const checkUserAuth = async (basicUserInfo, passwordCheck) => {
    try {
        // If correct email & password is given, login user
        let authError = null;

        //password match
        if (!passwordCheck) {
            authError = new Error("Password is incorrect");
        }

        //check email auth
        if (!basicUserInfo.is_email_auth) {
            authError = new Error("email is not authrized");
        }
        //check ban status
        if (basicUserInfo.is_banned) {
            authError = new Error("Account has been suspended");
        }

        if (authError != null) {
            logger.error(authError.message);
            throw authError;
        }
    } catch (error) {
        logger.error(error.message);
        throw error;
    }
};

const createTokenSet = async (userID, email, moduleID) => {
    try {
        // create access token
        const token = await createAccessToken(email, moduleID);
        const refreshToken = await createRefreshToken(email, moduleID);

        return {
            token,
            refreshToken,
        };
    } catch (error) {
        logger.error(error.message);
        throw error;
    }
};

function AUTHENTICATE(request, response, next) {
    passport.authenticate(
        "jwt",
        {
            session: false,
            failureRedirect: "/",
        },
        async (error, user, info) => {
            if (error) {
                logger.error(error.message);
                return next({
                    statusCode: 200,
                    message: error.message,
                });
            }
            if (!user) {
                logger.info(`user accecced ${info.message} ${request.path}`);
                return next({
                    statusCode: 200,
                    message: info.message,
                });
            }

            request.user = user;

            try {
                //사용자 액티비티 로그 기록
                const path = `${request.method ?? ''} ${request.path ?? ''}`;
                query.log_user_activity(user.id, path);
            } catch (error) {
                logger.error(error.message);
            }
            
            return next();
        }
    )(request, response, next);
}

const AUTHENTICATE_LOCAL = passport.authenticate("local", {
    session: false,
});

const AUTHENTICATE_QR = passport.authenticate("qr", {
    session: false,
});

passport.use(
    new JwtStrategy(jwtOptions, async (req, payload, done) => {
        try {
            //get user info
            const user = await getUserInformation(
                payload.email,
                payload.module_id
            );

            // remove password
            const { password, ...basicUserInfo } = user;

            return done(null, {
                ...basicUserInfo,
                module_id: payload.module_id,
            });
        } catch (err) {
            logger.error(err.message);
            return done(err);
        }
    })
);

passport.use(
    new LocalStrategy(
        {
            usernameField: "email",
            passwordField: "password",
        },
        async (inputEmail, inputPassword, done) => {
            try {
                //get user info
                const user = await getUserInformation(inputEmail);

                //get rid of password
                const { password, ...basicUserInfo } = user;

                //check auth
                await checkUserAuth(
                    basicUserInfo,
                    await bcrypt.compare(inputPassword, password)
                );

                return done(null, basicUserInfo);
            } catch (err) {
                logger.error(err.message);
                return done(err);
            }
        }
    )
);

passport.use(
    "qr",
    new CustomStrategy(async (req, done) => {
        try {
            const { email, password } = decodeAES(req.query.qr);

            const module_id_result = await query.get_module_id(
                req.query.module_name
            );

            //get user info
            const user = await getUserInformation(
                email,
                module_id_result.rows[0].id
            );

            //check auth
            await checkUserAuth(
                user,
                password === user.password ? true : false
            );

            return done(null, user);
        } catch (err) {
            logger.error(err.message);
            return done(err);
        }
    })
);

module.exports = {
    renewToken,
    decodeToken,
    createRefreshToken,
    hashPassword,
    AUTHENTICATE,
    AUTHENTICATE_LOCAL,
    AUTHENTICATE_QR,
    createTokenSet,
};
