// guide, step, 또는 task 에 파일을 attach 할때 물리파일을 저장하고 정보를 db에 저장해주는 로직
const create_resource = require('./create_resource');
const query = require('../query');
const storage = require("../utils/storage");
const get_file_type = require('../utils/get_file_type');

module.exports = ({
    attaches_array,
    attach_type,
    id,
    guide_history_id
}) => {
    attaches_array.map(
        async ({
            company_id,
            description,
            guide_id,
            is_new_local_attach,
            privacy_level,
            resource_id,
            size,
            step_index,
            thumbnail_name,
            time_updated,
            title,
            type,
            updator_id,
            blob,
        }) => {
            if (is_new_local_attach) {
                type = get_file_type(type);
                const File = storage.extractPathData(
                    type,
                    blob,
                    id,
                    null,
                    true
                );
                await storage.uploadFile(File);

                const {
                    file_name,
                    folder,
                    uuid
                } = File;
                const data = {
                    updator_id,
                    time_updated,
                    type,
                    title,
                    description,
                    company_id,
                    privacy_level,
                    folder,
                    uuid,
                    file_name,
                    thumbnail_name,
                    size,
                    blob
                };
                const resource = await create_resource(data);

                // CREATE GUIDE ATTACH HISTORY
                if (attach_type === 'guide') {
                    await query.create_guide_attach_history(
                        guide_history_id,
                        resource.rows[0].id
                    );
                }

                // CREATE GUIDE OR WARNING ATTACH
                return await query[`create_${attach_type}_attach`](
                    id,
                    resource.rows[0].id,
                    title
                );
            } else {
                // CREATE STEP OR TASK ATTACH
                if (!resource_id) {
                    return await query[`create_${attach_type}_attach`](
                        id,
                        resource_id,
                        title,
                        guide_id,
                        step_index
                    );
                } else {
                    // CREATE GUIDE ATTACH HISTORY
                    if (attach_type === 'guide') {
                        await query.create_guide_attach_history(
                            guide_history_id,
                            resource_id
                        );
                    }

                    // CREATE GUIDE OR WARNING ATTACH
                    return await query[`create_${attach_type}_attach`](
                        id,
                        resource_id,
                        title
                    );
                }
            }
        }
    );
};