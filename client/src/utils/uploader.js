import { checkTokenExpire } from './auth';
import { convertResizeThumbnail } from './convertResizeThumbnail';
import { formatTimeYYMMDDHHmmss } from './formatTime';
import axios from 'axios';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

// 파일 upload 담당 함수
export async function captureUploader(info, file, notification) {
    try {
        let axiosConfig = await checkTokenExpire();
        let contentTitle;

        if (file.title) {
            contentTitle = file.title
        } else {
            //auto create title
            const date = new Date();
            const prefix = file.type == 'quick_capture' ? 'qc': 'note'
            contentTitle = `${prefix}-${info.originalTitle}-${formatTimeYYMMDDHHmmss(date)}`;
        }

        const DBrequest = await axios.post(
            "/api/resource",
            {
                company_id: info.companyID,
                privacy_level: info.privacyLevel,
                size: file.size,
                title: contentTitle,
                type: file.type,
                updator_id: info.userId,
            },
            await checkTokenExpire()
        );

        const { is_success, result } = DBrequest.data;
        if (!is_success) {
            console.log(result);
            notification.set({
                ...notification.data,
                open: true,
                text: 'Content could not be added',
                success: false,
            });
            return null;
        }

        let formData = new FormData();
        formData.append("file", file.blob);
        await convertResizeThumbnail(
            file.blob,
            THUMBNAIL_WIDTH,
            THUMBNAIL_HEIGHT
        ).then(async (data) => {
            formData.append("thumbnailFile", data.file);
        });
        formData.append("id", result);
        formData.append("type", file.type);

        if (axiosConfig) {
            let timestamp = null;
            axiosConfig.onUploadProgress = (progressEvent) => {
                timestamp = !timestamp ? Date.now() : timestamp;
                const timeElapsed = Date.now() - timestamp;
                const uploadSpeed = (
                    progressEvent.loaded /
                    (timeElapsed / 1000)
                ).toFixed(2);
                let value = Math.round(
                    (progressEvent.loaded * 100) / progressEvent.total
                );
                console.log(value);
                notification.set({
                    success: undefined,
                    open: true,
                    text: "Uploading",
                    progress: value,
                });
            };
        }

        const FileRequest = await axios.post(
            "/api/uploadfile",
            formData,
            axiosConfig
        );

        notification.set({
            open: true,
            success: true,
            successText: 'Upload completed!',
            progress: 100,
        });

        if(info.spaceGroup){
            await axios.post(
                '/api/resource_group_info',
                {
                    resource_id: result,
                    groups: info.spaceGroup,
                },
                await checkTokenExpire(),
            );
        }

        return {
            success: FileRequest.data.is_success,
            contentId: result,
            imageContentId: FileRequest.data.result.id,
            url: FileRequest.data.result.url,
        };
    } catch (error) {
        notification.set({
            ...notification.data,
            open: true,
            success: false,
            failText: `${error.message}`,
        });
        return null;
    }
}
