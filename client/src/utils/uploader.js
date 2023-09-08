import { checkTokenExpire } from './auth';
import { convertResizeThumbnail } from './convertResizeThumbnail';
import { formatTimeYYMMDDHHmmss } from './formatTime';
import axios from 'axios';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

// 파일 upload 담당 함수
export async function captureUploader(info, file, notification) {
    try {
        //토큰 만료 검사 및 request 헤더 구성
        let requestHeader = await checkTokenExpire();
        let contentTitle;

        if (file.title) {
            contentTitle = file.title
        } else {
            //auto create title
            const date = new Date();
            const prefix = file.type == 'quick_capture' ? 'qc': 'note'
            contentTitle = `${prefix}-${info.originalTitle}-${formatTimeYYMMDDHHmmss(date)}`;
        }

        // 폼데이터 구성
        let formData = new FormData();

        //파일 파트
        formData.append('file', file.blob);
        await convertResizeThumbnail(
            file.blob,
            THUMBNAIL_WIDTH,
            THUMBNAIL_HEIGHT
        ).then(async (thumbnailData) => {
            formData.append("thumbnailFile", thumbnailData.file);
        });
        

        //필드 파트
        formData.append('type', file.type);
        formData.append('size', file.size);
        formData.append('title', contentTitle);
        formData.append('privacy_level', info.privacyLevel);
        if(info.spaceGroup){
            
            formData.append('groups', info.spaceGroup);
        }
        
        //업로드 요청
        const apiResult = await axios.post('/api/resource', formData, requestHeader);
        const {is_success, message, result} = apiResult.data;


        if (is_success) {
            notification.set({
                open: true,
                success: true,
                successText: 'Upload completed!',
                progress: 100,
            });

            return {
                success: is_success,
                contentId: result.id,
                imageContentId: result.id,
                url: result.url,
            };
        } else {
            notification.set({
                ...notification.data,
                open: true,
                text: 'Content could not be added',
                success: false,
            });
            return null;
        }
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
