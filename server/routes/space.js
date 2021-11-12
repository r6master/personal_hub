const passport = require('passport');
const fs = require('fs');
const query = require('../query');
const AUTHENTICATE = passport.authenticate('jwt', {
    session: false
});
const keys = require('../../config/keys');
const logger = require('../utils/logger')('company.js');
const {
    sendRoomMessage
} = require('../utils/soket_server');
const {
    v4: uuidv4
} = require('uuid');
const ip = require("ip");

module.exports = app => {
    app.get('/api/spaces', AUTHENTICATE, async (_req, res) => {
        try {
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.get('/api/space_detail', AUTHENTICATE, async (_req, res) => {
        try {
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_invite_user', AUTHENTICATE, async (_req, res) => {
        try {
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.post('/api/space', AUTHENTICATE, async (_req, res) => {
        try {
            const {
                id
            } = req.user;

            const {
                title,
                password,
                is_public,
                time_start
            } = req.body;

            bcrypt.hash(password, 8, async (err, hash) => {
                if (err) {
                    return res.status(400).send(err);
                }

                const address = uuidv4();
                const space = await query.create_space(title, address, hash, is_public, time_start);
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

    app.post('/api/space_content_add', AUTHENTICATE, async (_req, res) => {
        try {
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_join', AUTHENTICATE, async (_req, res) => {
        try {
            const {
                id
            } = req.user;

            const {
                address,
                password
            } = req.query;

            // 1. address에 해당하는 space 호출
            const space = await get_space_by_address(address);

            // 2. space password 비교
            const match = await bcrypt.compare(password, space.rows[0].password);

            // 3-1. space 화면 전환 요청
            if (match) {
                // 4. return된 유저가 없을때
                const user = await query.insert_user(space.rows[0].id, id, new Date().getTime(), false, false);

                if(user.rows.length > 0) {
                    logger.info(`Space join: ${address}`);
                    return res.status(200).send({
                        is_success: true,
                        title: space.rows[0].title
                    });
                }
                else{
                    return res.status(200).send({
                        is_success: false,
                        message: 'Could not enter'
                    });
                }  
            }
            else{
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

    app.put('/api/space_exit', AUTHENTICATE, async (_req, res) => {
        try {
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_content_remove', AUTHENTICATE, async (_req, res) => {
        try {
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_modify', AUTHENTICATE, async (_req, res) => {
        try {
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.delete('/api/space_delete', AUTHENTICATE, async (_req, res) => {
        try {
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_ban_user', AUTHENTICATE, async (_req, res) => {
        try {
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });

    app.put('/api/space_mute_user', AUTHENTICATE, async (_req, res) => {
        try {
            return res.status(200).send();
        } catch (err) {
            return res.status(400).send(err);
        }
    });
};