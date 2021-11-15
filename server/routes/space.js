const passport = require('passport');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', {
    session: false
});
const keys = require('../../config/keys');
const logger = require('../utils/logger')('company.js');
const {
    closeRoom,
    banUser
} = require('../utils/soket_server');
const {
    v4: uuidv4
} = require('uuid');
const bcrypt = require('bcryptjs');

module.exports = app => {
    app.get('/api/spaces', AUTHENTICATE, async (req, res) => {
        try {
            // 1. user 접속 정보
            const {
                id
            } = req.user;

            // 2. space list 조회get_space_by_id
            const spaces = await query.get_spaces_by_user_id(id);
            return res.status(200).send(spaces.rows);
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.get('/api/space', AUTHENTICATE, async (req, res) => {
        try {
            // 1. 파라미터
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
                space: space.rows[0],
                users: users.rows,
                contents: contents.rows
            });
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_invite_user', AUTHENTICATE, async (req, res) => {
        try {
            // 1. 초대보낼 user list
            const {
                users
            } = req.body;


            //2. user 초대
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.post('/api/space', AUTHENTICATE, async (req, res) => {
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

            // 3. 비밀번호 암호화
            bcrypt.hash(password, 8, async (err, hash) => {
                if (err) {
                    return res.status(400).send(err);
                }

                // 4. 방 주소 생성
                const address = uuidv4();

                // 5. space 생성 정보 저장
                const space = await query.create_space(title, address, hash, is_public, time_start);

                // 6. space 생성 user 정보 저장
                await query.insert_user(space.rows[0].id, id, null, true, true);

                logger.info(`Space created: ${address}`);
                return res.status(200).send({
                    is_success: true,
                    address: address
                });
            });

        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.post('/api/space_content_add', AUTHENTICATE, async (req, res) => {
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
            const space_content = await query.add_space_content(space_id, id, resource_id)
            return res.status(200).send({
                is_success: true,
                space_content: space_content.rows
            });
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_join', AUTHENTICATE, async (req, res) => {
        try {
            const {
                id
            } = req.user;

            const {
                address,
                password
            } = req.body;

            // 1. address에 해당하는 space 호출
            const space = await query.get_space_by_address(address);

            // 2. space password 비교
            const match = await bcrypt.compare(password, space.rows[0].password);

            // 3-1. space 화면 전환 요청
            if (match) {
                // 4. return된 유저가 없을때
                const user = await query.insert_user(space.rows[0].id, id, new Date(Date.now()).toISOString(), false, false);

                if (user.rows.length > 0) {
                    logger.info(`Space join: ${address}`);
                    return res.status(200).send({
                        is_success: true,
                        title: space.rows[0].title
                    });
                } else {
                    return res.status(200).send({
                        is_success: false,
                        message: 'Could not enter'
                    });
                }
            } else {
                // 3-2. 비밀번호 확인
                return res.status(200).send({
                    is_success: false,
                    message: 'Password is incorrect'
                });
            }
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_exit', AUTHENTICATE, async (req, res) => {
        try {
            // 1. space 나가기 시간
            const {
                id
            } = req.user;
            const {
                space_id
            } = req.body;

            // 2. 종료 시간 DB 데이터 저장
            const user = await query.exit_user(space_id, id)
            return res.status(200).send({
                is_success: true,
                message: user.rows[0].time_exit
            });
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_content_remove', AUTHENTICATE, async (req, res) => {
        try {
            //1. 화면에서 제거할 content 정보 확인
            const {
                space_content_id
            } = req.body;

            //2. 화면 동기화
            //3. contents 제거 시간 저장
            const content = await query.remove_space_content(space_content_id);
            return res.status(200).send({
                is_success: true,
                message: content.rows[0].time_finish
            });
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_modify', AUTHENTICATE, async (req, res) => {
        try {
            //1. space 수정 정보 확인
            const {
                space_id,
                title,
                password
            } = req.body;

            // 2. 비밀번호 암호화
            bcrypt.hash(password, 8, async (err, hash) => {
                if (err) {
                    return res.status(400).send(err);
                }
                // 3. space 정보 DB 저장
                await query.update_space(space_id, title, hash)
                return res.status(200).send({
                    is_success: true
                });
            });

        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.delete('/api/space_delete', AUTHENTICATE, async (req, res) => {
        try {
            //1. space 정보
            const {
                space_id,
                address
            } = req.query;
            //2. space 제거
            closeRoom(address);
            //3. space 정보 DB 제거
            await query.delete_space(space_id);

            return res.status(200).send({
                is_success: true
            });
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_ban_user', AUTHENTICATE, async (req, res) => {
        try {
            //1. space_user 정보
            const {
                space_id,
                user_id
            } = req.query;

            //2. space user ban
            banUser(space_id, user_id);

            //3. space user DB update
            await query.exit_user(space_id, user_id);

            return res.status(200).send({
                is_success: true
            });
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_mute_user', AUTHENTICATE, async (req, res) => {
        try {
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });
};