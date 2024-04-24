const fs = require("fs");
const config = require("../../config/keys");
const storage = require("./storage");
const query = require("../query");
const apiFilter = require("./api_filter");
const logger = require('./logger')('content_helper.js');

const uploadFile = async (blob, info) => {
    const fileInfo = storage.extractPathData(
        info.type,
        blob,
        info.uuid,
        info.originalName,
        info.isThumbnail,
        info.isBlob,
        info.company_id,
    );

    const path = `${fileInfo.folder}/${fileInfo.uuid}/${fileInfo.fileName}`;
    
    await storage.uploadFile(fileInfo);

    return {...fileInfo, path};
};

const uploadFileWithMeta = async (file, thumbnail_file, {company_id, creator_id, type, title, description, size, privacy_level, groups}) => {
    let contentID, uploadedPath;
    try {
        let type_name, type_id;

        if(!apiFilter.checkUUID(type)) {
            // 텍스트로 표현된 privacy_level에 맞는 uuid로 변환
            const result = await query.get_content_type_id(type);
            type_id = result.rows[0].id;
            type_name = type;
        } else {
            const result = await query.get_content_type_name(type);
            type_name = result.rows[0].name;
            type_id = type;
        }

        let folder;

        if (config.storage_type === "CLOUD") {
            folder = company_id ? company_id + '/' + type_name : type_name;
        } else {
            folder = `resource/${company_id ? company_id : ''}/${type_name}`;
        }

        //메타 정보
        const fileMeta = {
            updator_id: creator_id,
            type: type_id,
            title,
            description,
            company_id,
            privacy_level,
            file_name: null,
            size: size,
            folder,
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

        //경로 추출 및 스토리지 업로드
        const uploadedFileInfo = await uploadFile(file, {type: type_name, uuid: contentID, originalName: null, isThumbnail: false, isBlob: true, company_id});

        uploadedPath = uploadedFileInfo.path;
        fileName = uploadedFileInfo.fileName

        //스토리지 썸네일 파일 저장
        if (thumbnail_file) {
            const uploadedThumbnailInfo = await uploadFile(thumbnail_file, {type: type_name, uuid: contentID, originalName: null, isThumbnail: true, isBlob: true, company_id});
            thumbnailName = uploadedThumbnailInfo.fileName;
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
        
        if(uploadedPath) {
            //파일 삭제
            await storage.deleteFile(uploadedPath);
        }
    }

    //임시파일 제거
    if(file) {
        fs.unlinkSync(file.filepath);
    }
    if(thumbnail_file) {
        fs.unlinkSync(thumbnail_file.filepath);
    }

    return {contentID, url: uploadedPath};
}

module.exports = {
    uploadFileWithMeta,
    uploadFile
};
