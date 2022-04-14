const passport = require("passport");
const query = require("../query");
const AUTHENTICATE = passport.authenticate("jwt", {
    session: false,
});
const apiFilter = require("../utils/api_filter");
const logger = require("../utils/logger")("space.js");
const {
    editRoom,
    closeRoom,
    muteUser,
    banUser,
    transferControlUser,
    takeControlUser,
    openContents,
    activateContents,
    closeContents,
    requestOpenContents,
    joinConfirm
} = require("../utils/soket_server");
const bcrypt = require("bcryptjs");
const {
    randomString,
    randomColor
} = require("../utils/random_string");
const notification = require("../utils/notification");
const storage = require("../utils/storage");
const {
    encodeAES,
    decodeAES
} = require("../utils/crypto_rsa.js");
const keys = require("../../config/keys");
const url = require("url");
const getExtension = require("../utils/get_extension");

module.exports = (app) => {
    app.get("/api/spaces", AUTHENTICATE, async (req, res) => {
        try {
            const {
                id
            } = req.user;
            let {
                content_type,
                keyword,
                creator_name,
                is_public,
                is_invited,
                duration,
                sort_key,
                sort_order,
                page,
                limit,
            } = req.query;

            let total_count;
            let space_list;

            // validate filters
            content_type = apiFilter.validateTypeFilter(content_type);
            is_public = apiFilter.validateBoolFilter(is_public);
            is_invited = apiFilter.validateBoolFilter(is_invited);
            duration = apiFilter.validateFilter(duration);
            creator_name = apiFilter.validateFilter(creator_name, false);
            keyword = apiFilter.validateFilter(keyword, false);
            sort_order = apiFilter.validateSortOrder(sort_order);
            sort_key = apiFilter.validateSortKey("content", sort_key);

            //1. get space list
            total_count = await query.get_space_count({
                user_id: id,
                content_type,
                keyword,
                creator_name,
                is_public,
                is_invited,
                duration,
            });

            space_list = await query.get_space_list({
                user_id: id,
                content_type,
                keyword,
                creator_name,
                is_public,
                is_invited,
                duration,
                sort_key,
                sort_order,
                page,
                limit,
            });

            //2. map space other info
            for (let i = 0; i < space_list.rows.length; i++) {
                let space = space_list.rows[i];
                if (space.thumbnail_url !== null) {
                    space.thumbnail_url = await storage.convertResourceAddress(
                        space.thumbnail_url
                    );
                }

                let users = await query.get_space_user(space.id);
                await Promise.all(
                    users.rows.map(async (element) => {
                        if (element.profile_url !== null) {
                            element.profile_url = await storage.convertResourceAddress(
                                element.profile_url
                            );
                        } else {
                            element["profile_color"] = randomColor(
                                element.first_name + element.last_name
                            );
                        }
                    })
                );
                space["users"] = users.rows;

                let inviteResult = await query.check_user_is_invited(space.id, id);
                space["is_invited"] = inviteResult.rows[0].is_invited;
            }

            //3 get new invited space count
            const newInvitedCountResult = await query.get_new_invited_count(id);
            const newInvitedCount = newInvitedCountResult.rows[0].new_invited_spaces;

            return res.status(200).send({
                is_success: true,
                result: {
                    page,
                    limit,
                    invite_count: newInvitedCount,
                    spaces: space_list.rows,
                    total_count: parseInt(total_count.rows[0].total_count),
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
                id,
                company_id
            } = req.user;

            //2. 생성할 방 정보
            let {
                title,
                description,
                password,
                is_public,
                time_start,
                thumbnail_url,
            } = req.body;
            let hash = null;

            title = apiFilter.validateFilter(title);
            password = apiFilter.validateFilter(password);
            time_start = apiFilter.validateFilter(time_start);
            thumbnail_url = apiFilter.validateFilter(thumbnail_url);
            is_public = apiFilter.validateBoolFilter(is_public, false);

            if (title == null) {
                title = `${first_name}'s space`;
            }

            // 3. 비밀번호 암호화
            if (password) {
                hash = bcrypt.hashSync(password, 8);
            }

            // 4. 방 주소 생성
            const address = randomString();

            // 5. space 생성 정보 저장
            const space = await query.create_space(
                title,
                address,
                hash,
                is_public,
                description,
                company_id,
                thumbnail_url,
                time_start
            );

            // 6. space 생성 user 정보 저장
            await query.insert_user_space(space.rows[0].id, id, null, true, true);

            /*
                              //FIXME : 현재 와이어 프레임은 썸네일 목록에서 선택하는 구조이므로 업로드가 필요없음
                              // 7. upload thumbnail
                              let thumbnail_url = null;
                              if (thumbnail_file) {
                                  const extractedThumbnailFile = storage.extractPathData(
                                      "image",
                                      thumbnail_file,
                                      space.rows[0].id,
                                      null,
                                      true
                                  );
                                  await storage.uploadFile(extractedThumbnailFile);
                                  thumbnail_url = `${extractedThumbnailFile.folder}/${extractedThumbnailFile.uuid}/${extractedThumbnailFile.fileName}`;
                              }

                              // thumbnail url 저장
                              if (thumbnail_url !== null)
                                  await query.DELETE_update_space_thumbnail(space.rows[0].id, thumbnail_url);
                              */
            logger.info(`Space created: ${address}`);
            return res.status(201).send({
                is_success: true,
                address: address,
                message: "Space successfully created",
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
            const {
                first_name
            } = req.user;

            let {
                space_id,
                title,
                description,
                password,
                is_public,
                time_start,
                thumbnail_url,
            } = req.body;
            let hash = null;

            title = apiFilter.validateFilter(title);
            description = apiFilter.validateFilter(description);
            password = apiFilter.validateFilter(password);
            is_public = apiFilter.validateBoolFilter(is_public, false);
            time_start = apiFilter.validateFilter(time_start);
            thumbnail_url = apiFilter.validateFilter(thumbnail_url);

            if (title == null) {
                title = `${first_name}'s space`;
            }

            // 1. 비밀번호 암호화
            if (password) {
                hash = bcrypt.hashSync(password, 8);
            }

            // 2. space 정보 DB 저장
            const space = await query.update_space(
                space_id,
                title,
                password !== null ? hash : null,
                description,
                is_public,
                thumbnail_url,
                time_start
            );
            editRoom(space_id, space.rows[0]);
            return res.status(201).send({
                is_success: true,
                message: "Space successfully updated",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/space_quit", AUTHENTICATE, async (req, res) => {
        try {
            //space 정보
            let {
                space_id
            } = req.body;

            //1. space 정보 DB 제거
            const space = await query.quit_space(space_id);

            /*
                              //2-1. space thumbnail 파일 제거
                              if (space.rows[0].thumbnail_url !== null)
                                  await storage.deleteFile(space.rows[0].thumbnail_url);
                              */

            //2. space content 종료
            await query.force_end_content_history(space_id);

            //3. space 제거
            closeRoom(space.rows[0].address);

            return res.status(201).send({
                is_success: true,
                message: "Space successfully deleted",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/space_content_open", AUTHENTICATE, async (req, res) => {
        try {
            // 1. 추가할 contents 정보
            const {
                id
            } = req.user;

            const {
                space_id,
                resource_id,
                option
            } = req.body;

            // 1. address에 해당하는 space 호출
            const space = await query.get_space_by_space_id(space_id);

            // 2. DB 데이터 저장
            const space_content = await query.add_space_content(
                space.rows[0].id,
                id,
                resource_id,
                option
            );

            const space_content_markups = await query.get_space_content_markups(
                space_content.rows[0].id
            );

            await Promise.all(
                space_content.rows.map(async (element) => {
                    if (element.url !== null) {
                        element.extension = getExtension(element.url);
                        element.url = await storage.convertResourceAddress(element.url);
                    }

                    element.markups = space_content_markups.rows;
                })
            );

            // 3. 화면 동기화
            openContents(space.rows[0].address, space_content.rows[0], id);

            // 4. contents open history 저장
            await query.upsert_content_history(
                space_content.rows[0].id,
                new Date().toUTCString(),
                null
            );

            return res.status(201).send({
                is_success: true,
                content: space_content.rows[0],
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/space_ar_camera_open", AUTHENTICATE, async (req, res) => {
        try {
            // 1. 추가할 contents 정보
            const {
                id,
                module_id
            } = req.user;

            const {
                space_id
            } = req.body;

            // 1. address에 해당하는 space 호출
            const space = await query.get_space_by_space_id(space_id);

            // 2. DB 데이터 저장
            const content = await query.add_space_ar_camera(space_id, id, "camera");

            // 3. module 이름 가져오기
            const modules = await query.get_modules();
            const module = modules.rows.find(
                (element) => element.id === module_id
            ).name;

            // 3. 화면 동기화
            openContents(
                space.rows[0].address, {
                    ...content.rows[0],
                    module_name: module
                },
                id
            );

            // 4. ar camera open history 저장
            await query.upsert_content_history(
                content.rows[0].id,
                new Date().toUTCString(),
                null
            );

            return res.status(201).send({
                is_success: true,
                content: content.rows[0],
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/space_content_activate", AUTHENTICATE, async (req, res) => {
        try {
            const user_id = req.user.id;
            const {
                space_id,
                id
            } = req.body;

            // 1. address에 해당하는 space 호출
            const space = await query.get_space_by_space_id(space_id);

            const space_content_markups = await query.get_space_content_markups(id);

            //2. 화면 동기화
            activateContents(
                space.rows[0].address,
                user_id,
                id,
                space_content_markups.rows
            );

            //3. 마지막 사용시간 저장
            await query.update_last_use_content(id);

            return res.status(201).send({
                is_success: true,
                id: id,
                message: "",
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
            const {
                space_id,
                id
            } = req.body;

            // 1. address에 해당하는 space 호출
            const space = await query.get_space_by_space_id(space_id);

            //2. contents 제거 시간 저장
            const content = await query.upsert_content_history(
                id,
                null,
                new Date().toUTCString()
            );

            //3. 화면 동기화
            closeContents(space.rows[0].address, content.rows[0].id);

            //3. 마지막 사용시간 저장
            await query.update_last_use_content(content.rows[0].id);

            return res.status(201).send({
                is_success: true,
                id: content.rows[0].space_content_id,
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
            const {
                id
            } = req.user;

            let {
                users,
                space_id,
                address,
                password
            } = req.body;

            //get space id if null
            if (!space_id && address) {
                let result = await query.get_space_id_by_address(address);

                space_id = result.rowCount > 0 ? result.rows[0].id : null;
            }

            if (!space_id) {
                return res.status(200).send({
                    is_success: false,
                    message: "Can not find an active space matchig the requested information",
                });
            }

            //2-1. send inviation
            let success_count = 0;

            for (let i = 0; i < users.length; i++) {
                let user = users[i];

                await notification
                    .sendSpaceInvitation(id, user.id, address, password)
                    .then(() => {
                        success_count++;
                    });

                //2-9. save history
                await query.invite_user_space(space_id, user.id);
            }

            return res.status(201).send({
                is_success: true,
                message: `sent invitation to ${success_count} user`,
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
                module_id
            } = req.user;

            let {
                space_id,
                address,
                password
            } = req.body;

            space_id = apiFilter.validateFilter(space_id);
            address = apiFilter.validateFilter(address);
            password = apiFilter.validateFilter(password);

            // 1. space password 확인
            const passwordResult = await query.get_space_password(space_id, address);

            // 2. space password 비교
            if (
                passwordResult.rows[0].password !== "" &&
                passwordResult.rows[0].password !== null &&
                passwordResult.rows[0].password !== undefined
            ) {
                let match = null;

                if (password != null) {
                    match = await bcrypt.compare(
                        password,
                        passwordResult.rows[0].password
                    );
                }
                if (!match) {
                    return res.status(200).send({
                        is_success: false,
                        message: "Password is incorrect",
                    });
                }
            }

            if(joinConfirm(passwordResult.rows[0].id, id)){
                // return res.status(200).send({
                //     is_success: false,
                //     message: "User is already joined",
                // });
                console.log(passwordResult.rows[0].id);
                console.log(id)
            }

            // 3. 유저 입장정보 저장
            const spaceId = passwordResult.rows[0].id;

            await query.insert_user_space(
                spaceId,
                id,
                new Date(Date.now()).toUTCString(),
                false,
                false,
                apiFilter.validateFilter(module_id)
            );

            return res.status(201).send({
                is_success: true,
                space_id: passwordResult.rows[0].id,
                message: "",
            });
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
            const user = await query.exit_user_space(space_id, id);

            // 3. space에 사용자가 있는지 확인
            const user_count = await query.get_space_remain_user_count(space_id);

            // 3-1. space에 사용자가 없다면 space 종료
            if (user_count.rows[0].user_count <= 0) {
                await query.quit_space(space_id);
                /*
                                        //3-2. space thumbnail 삭제
                                        if (space.rows[0].thumbnail_url !== null)
                                            await storage.deleteFile(space.rows[0].thumbnail_url);
                                        */

                //content history 종료처리
                await query.force_end_content_history(space_id);
            }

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
                await query.exit_user_space(space_id, user_id);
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

    app.put("/api/space_take_control", AUTHENTICATE, async (req, res) => {
        try {
            //1. space_user 정보
            const {
                id
            } = req.user;

            const {
                space_id
            } = req.body;

            //3. space user DB update
            let giver = await query.get_has_control_user_by_space_id(space_id);

            if (giver.rows.length > 0)
                giver = await query.update_space_user_by_has_control_user_id(
                    false,
                    giver.rows[0].user_id
                );

            const receiver = await query.update_space_user_by_has_control_user_id(
                true,
                id
            );

            // 4. space 주소가져오기
            const space = await query.get_space_by_space_id(space_id);
            takeControlUser(space.rows[0].address, giver.rows[0], receiver.rows[0]);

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

    app.put("/api/space_request_content", AUTHENTICATE, async (req, res) => {
        try {
            const {
                id
            } = req.user;

            const {
                resource_id,
                target_user_id
            } = req.body;

            //1. check tartget user has auth to open resource
            const auth_result = await query.check_content_auth(
                resource_id,
                target_user_id
            );
            if (auth_result.rowCount == 0 || auth_result.rows[0].has_auth != true) {
                logger.info(`Target user dosen't have authority to open content`);
                return res.status(200).send({
                    is_success: false,
                    message: `Target user dosen't have authority to open content`,
                });
            }

            //2. hand over request
            requestOpenContents(resource_id, target_user_id);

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

    app.get("/api/space_sample_thumbnail", AUTHENTICATE, async (req, res) => {
        try {
            const result = await query.get_space_sample_thumbnail();

            await Promise.all(
                result.rows.map(async (element) => {
                    element.path = element.url;
                    element.url = await storage.convertResourceAddress(element.url);
                })
            );

            return res.status(201).send({
                is_success: true,
                thumbnails: result.rows,
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/space_qr", AUTHENTICATE, async (req, res) => {
        try {
            const {
                id
            } = req.user;
            const qr = await query.get_space_qr_data(req.query.id);
            const encrypted = encodeAES({
                ...qr.rows[0],
                user_id: id,
            });

            logger.info("Space QR data");
            console.log(
                `${keys.server_address}/api/space_join_qr?qr=${encodeURIComponent(
          encrypted
        )}`
            );
            res.status(200).send({
                is_success: true,
                result: `${
          keys.server_address
        }/api/space_join_qr?qr=${encodeURIComponent(encrypted)}`,
                message: "You have successfully Space QR data",
            });
        } catch (e) {
            res.status(200).send({
                is_success: false,
                message: e.message,
            });
        }
    });

    app.get("/api/space_join_qr", async (req, res) => {
        try {
            let {
                id,
                address,
                password,
                user_id
            } = decodeAES(req.query.qr);

            let module_name = req.query.module_name;

            space_id = apiFilter.validateFilter(id);
            address = apiFilter.validateFilter(address);
            password = apiFilter.validateFilter(password);
            user_id = apiFilter.validateFilter(user_id);

            // 1. space password 확인
            const passwordResult = await query.get_space_password(space_id, address);

            // 2. space password 비교
            if (
                passwordResult.rows[0].password !== "" &&
                passwordResult.rows[0].password !== null &&
                passwordResult.rows[0].password !== undefined
            ) {
                let match = null;

                if (password != null) {
                    match = await bcrypt.compare(
                        password,
                        passwordResult.rows[0].password
                    );
                }
                if (!match) {
                    return res.status(200).send({
                        is_success: false,
                        message: "Password is incorrect",
                    });
                }
            }

            // 3. 유저 입장정보 저장
            const spaceId = passwordResult.rows[0].id;

            const module_id_result = await query.get_module_id(module_name);

            if (module_id_result.rowCount == 0) {
                logger.info(`Can not find module: ${module_name}`);
                return res.status(200).send({
                    is_success: false,
                    message: `Can not find module: ${module_name}`,
                });
            }
            let module_id = module_id_result.rows[0].id;

            await query.insert_user_space(
                spaceId,
                user_id,
                new Date(Date.now()).toUTCString(),
                false,
                false,
                apiFilter.validateFilter(module_id)
            );

            if (module_name === "zinnoHUB") {
                return res.redirect(
                    url.format({
                        pathname: `/space/view/address=${address}`,
                    })
                );
            }

            return res.status(200).send({
                is_success: true,
                space_id: passwordResult.rows[0].id,
                message: "",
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