// 리소스 테이블에 데이터 생성
const query = require("../query");
const storage = require("../utils/storage");
const logger = require("../utils/logger")("/create_resource.js");
const {
    v4: uuidv4
} = require("uuid");
const get_file_type = require('../utils/get_file_type');

module.exports = async ({
    blob,
    updator_id,
    time_updated,
    title,
    description,
    company_id,
    privacy_level,
    size,
    type,
    thumbnail_file,
}) => {
    try {
        type = get_file_type(type);
        const id = uuidv4();
        const file = storage.extractPathData(type, blob, id, null, true);
        await storage.uploadFile(file);

        let thumbnail_name = null;
        if (file.folder === 'model') {
            if (thumbnail_file !== null) {
                thumbnail_name = storage.extractPathData(
                    type,
                    thumbnail_file,
                    id,
                    null,
                    true
                ).fileName;
                await storage.uploadFile(File);
            }
        }


        const data = {
            uuid: file.uuid,
            file_name: file.fileName,
            thumbnail_name,
            updator_id,
            time_updated,
            title,
            description,
            company_id,
            privacy_level,
            size,
            type: type,
            folder: type,
        };
        return await query.create_resource(data);
    } catch (e) {
        logger.error(e.message)
    }
};