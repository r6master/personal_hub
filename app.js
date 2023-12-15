const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const cors = require("cors");
const morgan = require("morgan");

// env secret key management
const dotenv = require("dotenv");
const PORT = process.env.PORT || 5000;
const app = express();
const path = require("path");
const keys = require("./config/keys");
const logger = require("./server/utils/logger")("app.js");
const bodyParser = require("body-parser");

//get environment from .env
dotenv.config({
    path: path.resolve(
        process.cwd(),
        process.env.NODE_ENV === "development"
            ? ".env.development"
            : ".env.production"
    ),
    path: path.resolve(
        process.cwd(),
        process.env.NODE_ENV === "development"
            ? ".env.development"
            : ".env.production"
    ),
});

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 Minutes
    max: 100, // 100 login attempts
});

require("./server/services/authentication");

app.use(cors());
app.use(helmet());
app.use(bodyParser.json({ limit: "1tb" }));
app.use(
    bodyParser.urlencoded({
        extended: true,
    })
);
app.use(express.static(keys.path_resource));
app.use((req, res, next) => {
    res.header(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, user-email"
    );
    next();
});

// //사용자 액티비티 관리용 미들웨어
// app.use((req, res, next) => {
//     console.log(`클라이언트가 ${req.method} 요청했습니다. 경로: ${req.path}`);
  
//     next(); // 다음 미들웨어로 이동
//   });
  
  
app.use("/api/login", apiLimiter);
app.use(
    morgan(":method :url STATUS: :status", {
        stream: {
            write: (message) =>
                !message.includes("/api/") ? null : logger.info(message),
        },
    })
);

// Import api routes
require("./server/routes/ai_reports")(app);
require("./server/routes/assign_guide")(app);
require("./server/routes/auth")(app);
require("./server/routes/company")(app);
require("./server/routes/company_invitation")(app);
require("./server/routes/company_module")(app);
require("./server/routes/company_role")(app);
require("./server/routes/discourse_sso")(app);
require("./server/routes/email_verification")(app);
require("./server/routes/files")(app);
require("./server/routes/groups")(app);
require("./server/routes/products")(app);
require("./server/routes/product_group")(app);
require("./server/routes/content")(app);
require("./server/routes/guide")(app);
require("./server/routes/guide_group")(app);
require("./server/routes/job")(app);
require("./server/routes/module")(app);
require("./server/routes/my")(app);
require("./server/routes/permission")(app);
require("./server/routes/privacy_level")(app);
require("./server/routes/profile")(app);
require("./server/routes/favorite")(app);
require("./server/routes/remote")(app);
require("./server/routes/report")(app);
require("./server/routes/resource")(app);
require("./server/routes/resource_group")(app);
require("./server/routes/reset_password")(app);
require("./server/routes/role_permission")(app);
require("./server/routes/step")(app);
require("./server/routes/tools")(app);
require("./server/routes/update_password")(app);
require("./server/routes/usage")(app);
require("./server/routes/user")(app);
require("./server/routes/user_group")(app);
require("./server/routes/user_role")(app);
require("./server/routes/assign_user")(app);
require("./server/routes/space")(app);
require("./server/routes/space_attributed")(app);
require("./server/routes/inapp_notification")(app);
require("./server/routes/plan")(app);
require("./server/routes/note")(app);
require("./server/routes/test")(app);
require("./server/routes/digital_expert")(app);
require("./server/gateway/socket/socket_gateway");

app.use((err, _req, res, _next) => {
    // If error code was not provided, default to status code 500
    if (!err.statusCode) {
        err.statusCode = 200;
    }
    res.status(err.statusCode).send({
        is_success: false,
        message: err.message,
    });
});

// Production 배포시 line 80과 85를 삭제 혹은 코멘트 처리하시오
if (process.env.NODE_ENV === "production") {
    app.use(express.static("client/build"));
    app.get("*", (_req, res) =>
        res.sendFile(path.resolve("client", "build", "index.html"))
    );
}


app.listen(PORT, () => {
    logger.info(`Storeage mode is set to : ${keys.storage_type}`);
    logger.info(`Server listening on port: ${PORT}`);
});
