const query = require("../query");
const logger = require("../utils/logger")("user_group.js");
const { AUTHENTICATE } = require("../services/authentication");

module.exports = (app) => {
    app.get("/api/user_assign_groups_company", AUTHENTICATE, async (req, res) => {
        // user가 할당된 group의 목록을 조회
        try {
            const { user_id, company_id } = req.query;
            // 사용자가 소속된 회사의 그룹정보 가져오기
            const groupResult = await query.get_group_list(company_id);

            // 사용자에게 할당된 그룹정보 가져오기
            const userResult = await query.get_user_group_data_by_user(user_id);

            return res.status(201).send({
                is_success: true,
                result: {
                    company_groups: groupResult.rows,
                    user_groups: userResult.rows,
                },
                message: "",
            });
        } catch (error) {
            return res
                .status(200)
                .send({ 
                    is_success: false, 
                    message: error.message 
                });
        }
    });

    app.post("/api/user_assign_groups", AUTHENTICATE, async (req, res) => {
        //user를 n개의 group에 등록 (기존 목록을 삭제하고 새로운 목록으로 덮어씌움)
        try {
            const { user_id, group_ids } = req.body;

            //기존 그룹정보 삭제
            await query.remove_user_from_user_group_by_user_id(user_id);

            //새로운 그룹 정보 입력
            await query.assign_groups_to_user(user_id, group_ids);
            
            return res.status(200).send({ 
                is_success: true, 
                message: "" 
            });
        } catch (error) {
            return res
                .status(200)
                .send({ 
                    is_success: false, 
                    message: error.message 
                });
        }
    });

    app.delete("/api/user_assign_groups", AUTHENTICATE, async (req, res) => {
        //user에게 할당된 group중 원하는 내용을 삭제함
        try {
            const { user_id, group_ids } = req.body;

            //기존 그룹정보 삭제
            await query.remove_user_from_user_group_by_user_id(user_id, group_ids);

            return res.status(200).send({ 
                is_success: true, 
                message: "" 
            });
        } catch (error) {
            return res
                .status(200)
                .send({ 
                    is_success: false, 
                    message: error.message 
                });
        }
    });

    app.get("/api/group_assign_users", AUTHENTICATE, async (req, res) => {
        //group에 할당된 user의 목록을 조회
        try {
            const user_group = await query.get_user_by_group_id(
                req.query.group_id
            );

            return res
                .status(200)
                .send({
                    is_success: true,
                    result: {
                        users: user_group.rows,    
                    },
                    message: "",
            });
        } catch (error) {
            return res
                .status(200)
                .send({ 
                    is_success: false, 
                    message: error.message 
                });
        }
    });

    app.post("/api/group_assign_users", AUTHENTICATE, async (req, res) => {
        //group에 n개의 user를 등록
        try {
            const { group_id, user_ids } = req.body;

            await query.assign_users_to_group(user_ids, group_id);

            return res.status(201).send({ 
                is_success: true, 
                message: "" 
            });
        } catch (error) {
            return res
                .status(200)
                .send({ 
                    is_success: false, 
                    message: error.message 
                });
        }
    });

    app.delete("/api/group_assign_users", AUTHENTICATE, async (req, res) => {
        //group에 할당된 user중 원하는 내용을 삭제함
        try {
            const user_ids = req.body.user_ids;
            await query.remove_user_from_user_group_by_user_ids(user_ids);
            
            return res
                .status(200)
                .send({
                    is_success: true,
                    message: "",
                });
        } catch (error) {
            return res
                .status(200)
                .send({ 
                    is_success: false, 
                    message: error.message 
                });
        }
    });

    app.delete("/api/user_group", AUTHENTICATE, async (req, res) => {
        //user_group 테이블의 특정 row를 삭제
        try {
            const id = req.body.id;

            await query.remove_user_group_by_id(id);
            logger.info(`user group row removed: ${id}`);
            return res
                .status(200)
                .send({
                    is_success: true,
                    message: "",
                });
        } catch (err) {
            logger.error(`Error while removing user: ${err}`);
            return res
                .status(200)
                .send({ is_success: false, message: err.message });
        }
    });
};
