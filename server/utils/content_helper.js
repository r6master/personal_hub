const fs = require("fs");
const storage = require("./storage");
const query = require("../query");
const logger = require('./logger')('content_helper.js');


const uploadFileWithMeta = async (file, thumbnail_file, {company_id, creator_id, type, title, description, size, privacy_level, groups}) => {
    let contentID, url;
    try { 
        //메타 정보
        const fileMeta = {
            updator_id: creator_id,
            type,
            title,
            description,
            company_id,
            privacy_level,
            file_name: null,
            size: size,
            folder: company_id ? company_id+'/'+type : type,
            thumbnail_name: null,
        };

        // 리소스 메타 데이터 저장
        const resource = await query.create_resource(fileMeta);
        contentID = resource.rows[0].id;

        // 그룹정보 저장
        if(groups) {
            await query.create_resource_groups(contentID, groups);
        }

        //스토리지 파일 저장
        let fileName, thumbnailName;

        const extractedFile = storage.extractPathData(
            type,
            file,
            contentID,
            null,
            false,
            true,
            company_id
        );
        fileName = extractedFile.fileName; 
        await storage.uploadFile(extractedFile);

        url = await storage.convertResourceAddress(
            `${company_id ?? ''}${extractedFile.folder}/${extractedFile.uuid}/${extractedFile.fileName}`
        );

        //스토리지 썸네일 파일 저장
        if (thumbnail_file) {
            const extractedThumbnailFile = storage.extractPathData(
                type,
                thumbnail_file,
                contentID,
                null,
                true,
                true,
                company_id
            );
            await storage.uploadFile(extractedThumbnailFile);
            thumbnailName = extractedThumbnailFile.fileName;
        }


        //DB 파일명 정보 업데이트
        await query.update_resource_fileupload(contentID, fileName, thumbnailName);
    } catch (error) {
        logger.error(error.message);

        if(contentID) {
            // 리소스 삭제
            await query.delete_resource(contentID);
        }

        if(groups) {
            // 그룹 삭제
            await query.delete_resource_group(contentID);
        }
        
        if(url) {
            //파일 삭제
            await storage.deleteFile(url);
        }
    }

    //임시파일 제거
    if(file) {
        fs.unlinkSync(file.filepath);
    }
    if(thumbnail_file) {
        fs.unlinkSync(thumbnail_file.filepath);
    }

    return {contentID, url};
}

module.exports = {
    uploadFileWithMeta,
};
