const passport = require("passport");
const query = require("../query");
const AUTHENTICATE = passport.authenticate("jwt", {
    session: false,
});
const keys = require("../../config/keys");
const logger = require("../utils/logger")("space.js");
const {
    editRoom,
    closeRoom,
    muteUser,
    banUser,
    transferControlUser,
    syncRoom,
} = require("../utils/soket_server");
const {
    v4: uuidv4
} = require("uuid");
const bcrypt = require("bcryptjs");
const {
    randomString
} = require("../utils/random_string");
const transporter = require("../utils/email_transporter");
const config = require("../../config/keys");

module.exports = (app) => {
    app.get("/api/spaces", AUTHENTICATE, async (req, res) => {
        try {
            // 1. user 접속 정보
            const {
                id,
                company_id,
                is_company_admin,
                is_system_admin
            } = req.user;

            // 2. 검색조건
            const {
                is_paging,
                view_count,
                current_page,
                keywords
            } = req.query;

            // 3. space list 조회get_space_by_id
            const spaces = await query.get_spaces(
                id,
                is_company_admin,
                is_system_admin,
                company_id,
                is_paging,
                view_count,
                current_page,
                keywords
            );
            const spaces_count = await query.get_spaces_count(
                id,
                is_company_admin,
                is_system_admin,
                company_id,
                is_paging,
                view_count,
                current_page,
                keywords
            );

            let result_spaces = [];
            for (let i = 0; i < spaces.rowCount; i++) {
                // 4. space entry user list 조회
                const users = await query.get_space_entry_users_by_space_id(
                    spaces.rows[i].id
                );
                // 5. content_types
                const contents = await query.get_space_add_contents_by_space_id(
                    spaces.rows[i].id
                );
                result_spaces.push({
                    ...spaces.rows[i],
                    space_entry_users: users.rows,
                    contents: contents.rows,
                    is_delete: (is_company_admin && company_id == spaces.rows[i].company_id) ||
                        is_system_admin ||
                        spaces.rows[i].user_id == id,
                });
            }

            return res.status(200).send({
                is_success: true,
                spaces: {
                    spaces: result_spaces,
                    total_count: spaces_count.rows[0].total_count,
                    current_page: current_page,
                    view_count: view_count
                },
                message: ""
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/space", AUTHENTICATE, async (req, res) => {
        try {
            // 1. 파라미터
            const {
                id,
                is_company_admin,
                is_system_admin,
                company_id
            } = req.user;

            const {
                space_id
            } = req.query;

            // 2. space 상세정보 조회
            const space = await query.get_space_by_space_id(space_id);

            // 3. space entry user list 조회
            const users = await query.get_space_entry_users_by_space_id(space_id);

            // 4. space add contents list 조회
            const contents = await query.get_space_add_contents_by_space_id(space_id);

            return res.status(200).send({
                is_success: true,
                space: {
                    ...space.rows[0],
                    space_entry_users: users.rows,
                    contents: contents.rows,
                    is_delete: (is_company_admin && company_id == space.rows[0].company_id) ||
                        is_system_admin ||
                        space.rows[0].user_id == id
                },
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/space", AUTHENTICATE, async (req, res) => {
        try {
            // 1. user 접속 정보
            const {
                id
            } = req.user;

            //2. 생성할 방 정보
            const {
                title,
                password,
                is_public,
                time_start
            } = req.body;

            let hashPassword = '';

            if (password) {
                // 3. 비밀번호 암호화
                bcrypt.hash(password, 8, async (err, hash) => {
                    if (err) {
                        return res.status(200).send({
                            is_success: false,
                            message: err.message,
                        });
                    }

                    hashPassword = hash;
                });
            }

            // 4. 방 주소 생성
            const address = randomString();

            // 5. space 생성 정보 저장
            const space = await query.create_space(
                title,
                address,
                hashPassword,
                is_public,
                new Date().toUTCString(),
                time_start
            );

            // 6. space 생성 user 정보 저장
            await query.insert_user(space.rows[0].id, id, null, true, true);

            logger.info(`Space created: ${address}`);
            return res.status(201).send({
                is_success: true,
                address: address,
                message: "",
            });

        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/space", AUTHENTICATE, async (req, res) => {
        try {
            //1. space 수정 정보 확인
            const {
                space_id,
                title,
                description,
                password
            } = req.body;

            // 2. 비밀번호 암호화
            bcrypt.hash(password, 8, async (err, hash) => {
                if (err) {
                    return res.status(200).send({
                        is_success: false,
                        message: err.message,
                    });
                }
                // 3. space 정보 DB 저장
                const space = await query.update_space(
                    space_id,
                    title,
                    hash,
                    description
                );
                editRoom(space.rows[0].address, space.rows[0]);
                return res.status(201).send({
                    is_success: true,
                    message: "",
                });
            });
        } catch (err) {
            return res.status(200).send({
                is_success: true,
                message: err.message,
            });
        }
    });

    app.delete("/api/space", AUTHENTICATE, async (req, res) => {
        try {
            //1. space 정보
            const {
                space_id,
                address
            } = req.query;
            //2. space 제거
            closeRoom(address);
            //3. space 정보 DB 제거
            await query.finish_space(space_id);

            return res.status(201).send({
                is_success: true,
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/space_content_add", AUTHENTICATE, async (req, res) => {
        try {
            // 1. 추가할 contents 정보
            const {
                id
            } = req.user;

            const {
                space_id,
                resource_id
            } = req.body;

            // 2. 화면 동기화

            // 3. DB 데이터 저장
            const space_content = await query.add_space_content(
                space_id,
                id,
                resource_id
            );
            return res.status(201).send({
                is_success: true,
                space_contents: space_content.rows,
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/space_invite_user", AUTHENTICATE, async (req, res) => {
        try {
            // 1. 초대보낼 user list
            const {
                email
            } = req.user;

            const {
                users,
                address
            } = req.body;

            //2-1. email 초대
            users.forEach(async (element) => {
                const mail_options = {
                    from: "noreply@zinnotech.com",
                    to: element.email,
                    subject: "zEMV Space invitation",
                    html: `
                    <p>We invite you to that space.</p>
                    <p>Press this button to move to that space.</p>
                    <button style='padding: 1em; background-color: #1890ff; border-radius: 0.5em; border: none'>
                      <a href='${config.server_address}/api/space_join?address=${address}' style='text-decoration: none; color: white'>Invite User</a>
                    </button>
                    <p>Thank you,</p>
                    <p>FROM ${email}</p>
                  `,
                };
                await transporter.sendMail(mail_options);
                logger.info(`Verification email sent: ${element.email}`);
            });

            //2-2. in-app 초대
            //2-3. push 초대
            return res.status(201).send({
                is_success: true,
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/space_join", AUTHENTICATE, async (req, res) => {
        try {
            const {
                id,
                company_id,
                is_company_admin,
                is_system_admin
            } = req.user;

            const {
                address,
                password
            } = req.body;

            // 1. address에 해당하는 space 호출
            const space = await query.get_space_by_address(address);

            // 2. space password 비교
            if(space.rows[0].password !== '' && space.rows[0].password !== null && space.rows[0].password !== undefined){
                const match = await bcrypt.compare(password, space.rows[0].password);
                if (!match) {
                    return res.status(200).send({
                        is_success: false,
                        message: "Password is incorrect",
                    });
                }
            }
            // 4. return된 유저가 없을때
            const user = await query.insert_user(
                space.rows[0].id,
                id,
                new Date(Date.now()).toUTCString(),
                false,
                false
            );

            const users = await query.get_space_entry_users_by_space_id(
                space.rows[0].id
            );
            const contents = await query.get_space_add_contents_by_space_id(
                space.rows[0].id
            );

            if (user.rows.length > 0) {
                logger.info(`Space join: ${address}`);
                return res.status(201).send({
                    is_success: true,
                    space: {
                        id: space.rows[0].id,
                        title: space.rows[0].title,
                        address: space.rows[0].address,
                        email: space.rows[0].email,
                        description: space.rows[0].description,
                        is_password: space.rows[0].is_password,
                        is_public: space.rows[0].is_public,
                        time_start: space.rows[0].time_start,
                        space_entry_users: users.rows,
                        contents: contents.rows,
                        is_delete: (is_company_admin && company_id == space.rows[0].company_id) ||
                            is_system_admin ||
                            space.rows[0].user_id == id
                    },
                    message: "",
                });
            } else {
                return res.status(200).send({
                    is_success: false,
                    message: "Could not enter",
                });
            }

        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/space_exit", AUTHENTICATE, async (req, res) => {
        try {
            // 1. space 나가기 시간
            const {
                id
            } = req.user;
            const {
                space_id
            } = req.body;

            // 2. 나가기 시간 DB 데이터 저장
            const user = await query.exit_user(space_id, id);

            // 3. space에 사용자가 있는지 확인
            const user_count = await query.get_users_count_by_space_id(space_id);

            // 3-1. space에 사용자가 없다면 space 종료
            if (user_count.rows[0].user_count <= 0)
                await query.finish_space(space_id);

            return res.status(201).send({
                is_success: true,
                message: user.rows[0].time_exit,
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/space_content_remove", AUTHENTICATE, async (req, res) => {
        try {
            //1. 화면에서 제거할 content 정보 확인
            const {
                space_content_id
            } = req.body;

            //2. 화면 동기화
            //3. contents 제거 시간 저장
            const content = await query.remove_space_content(space_content_id);
            return res.status(201).send({
                is_success: true,
                message: content.rows[0].time_finish,
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/space_ban_user", AUTHENTICATE, async (req, res) => {
        try {
            //1. space_user 정보
            const {
                id
            } = req.user;
            const {
                space_id,
                user_id
            } = req.body;

            //2-1. 권한확인
            const user = await query.get_space_user_by_space_id_user_id(space_id, id);

            //2-2. space user ban
            if (user.rows[0].has_control) {
                const space = await query.get_space_by_space_id(space_id);
                banUser(space.rows[0].address, user_id);

                //3. space user DB update
                await query.exit_user(space_id, user_id);
                return res.status(201).send({
                    is_success: true,
                    message: "",
                });
            } else {
                return res.status(200).send({
                    is_success: false,
                    message: "You do not have control.",
                });
            }
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/space_mute_user", AUTHENTICATE, async (req, res) => {
        try {
            // 1. 파라미터
            const {
                id
            } = req.user;
            const {
                space_id,
                user_id,
                is_mute
            } = req.body;

            //2-1. 권한확인
            const user = await query.get_space_user_by_space_id_user_id(space_id, id);

            //2-2. space user mute 권한확인
            if (user.rows[0].has_control || id == user_id) {
                const space = await query.get_space_by_space_id(space_id);
                muteUser(space.rows[0].address, user_id, is_mute);
                return res.status(201).send({
                    is_success: true,
                    message: "",
                });
            } else {
                return res.status(200).send({
                    is_success: false,
                    message: "You do not have control.",
                });
            }
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/space_transfer_control", AUTHENTICATE, async (req, res) => {
        try {
            //1. space_user 정보
            const {
                id
            } = req.user;
            const {
                space_id,
                user_id
            } = req.body;

            //2-1. 권한확인
            const user = await query.get_space_user_by_space_id_user_id(space_id, id);

            //2-2. space user ban
            if (user.rows[0].has_control) {
                //3. space user DB update
                const giver = await query.update_space_user_by_has_control_user_id(
                    false,
                    id
                );
                const receiver = await query.update_space_user_by_has_control_user_id(
                    true,
                    user_id
                );

                // 4. space 주소가져오기
                const space = await query.get_space_by_space_id(space_id);
                transferControlUser(
                    space.rows[0].address,
                    giver.rows[0],
                    receiver.rows[0]
                );

                return res.status(201).send({
                    is_success: true,
                    message: "",
                });
            } else {
                return res.status(200).send({
                    is_success: false,
                    message: "You do not have control.",
                });
            }
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });
};