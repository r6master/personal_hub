import { makePrivacyLevelItems } from '../../../utils/filter';
import { pdfjs } from 'react-pdf';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

export function createDummyContent (availablePrivacyLevels, creator, type) {
    //privacy level 콤보 데이터 생성
    const { defaultLevel } = makePrivacyLevelItems(availablePrivacyLevels);

    //더미 데이터 생성
    const dummy = {
        id: null,
        type: type ?? '',
        title: '',
        description: '',
        privacy_level: defaultLevel,
        groups: [],
        creator_id: creator.id,
        first_name: creator.first_name,
        last_name: creator.last_name,
        thumbnail_url: creator.thumbnail_url,
        size: null,
        thumbnail: null,
        file: null, 
        file_name: null,
    };

    return dummy;
};

export function createDummyBundle (availablePrivacyLevels, creator, type) {
    //privacy level 콤보 데이터 생성
    const { defaultLevel } = makePrivacyLevelItems(availablePrivacyLevels);

    //더미 데이터 생성
    const dummy = {
        id: null,
        type: 'bundle',
        title: '',
        description: '',
        privacy_level: defaultLevel,
        groups: [],
        creator_id: creator.id,
        first_name: creator.first_name,
        last_name: creator.last_name,
        thumbnail_url: creator.thumbnail_url,
        sub_resource: [
            // UUID: {id, title, thumbnail_url, type, size, thumbnail, file, file_name, privacy_level, groups, creator_id, first_name, last_name}
        ],
    };

    return dummy;
};

export function contentValidation (content) {
    let isVaild = true;
    let validMessage = '';
    try {
        
        if(content.title.length === 0) {
            isVaild = false;
            validMessage = '* Title is required';
        } else if(!content.privacy_level) {
            isVaild = false;
            validMessage = '* Privacy level required';
        } else if(content.privacy_level?.toUpperCase() === 'GROUP' && content.groups.length === 0) {
            isVaild = false;
            validMessage = '* Please assign at least one group';
        } else 
        
        //업데이트 모드인경우 파일검사는 생략
        if(!content.id && (!content.file || !content.file_name)) {
            isVaild = false;
            validMessage = '* Please select a file';
        }
    } catch (error) {
        console.log(error.message);
        isVaild = false;
        validMessage = error.message;
    }

    return {
        isVaild,
        validMessage
    }
};

export function bundleValidation (content) {
    let isVaild = true;
    let validMessage = '';

    try {
        if(content.title.length === 0) {
            isVaild = false;
            validMessage = '* Title is required';
        } else if(!content.privacy_level) {
            isVaild = false;
            validMessage = '* Privacy level required';
        } else if(content.privacy_level?.toUpperCase() === 'GROUP' && content.groups.length === 0) {
            isVaild = false;
            validMessage = '* Please assign at least one group';
        } else if(content.sub_resource.length === 0) {
            isVaild = false;
            validMessage = '* Please select a sub-content';
        }
    } catch (error) {
        console.log(error.message);
        isVaild = false;
        validMessage = error.message;
    }

    return {
        isVaild,
        validMessage
    }
};

const getRatio = (width, height, viewWidth, viewHeight) => {
    let ratio = 1;

    let widthRatio = viewWidth / width;
    if (height * ratio > viewHeight) {
        widthRatio = viewHeight / height;
    }

    let heightRatio = viewHeight / height;
    if (width * ratio > viewWidth) {
        heightRatio = viewWidth / width;
    }

    ratio = widthRatio < heightRatio ? widthRatio : heightRatio;

    return ratio;
};


export const createThumbnailFromImage = async (file) => {
    if (!file) {
        return null;
    }

    try {
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.src = url;
    
        await image.decode(); // 이미지가 로드될 때까지 기다립니다.
    
        const originalWidth = image.width;
        const originalHeight = image.height;
    
        // 썸네일 크기 계산
        const ratio = getRatio(
            originalWidth,
            originalHeight,
            THUMBNAIL_WIDTH,
            THUMBNAIL_HEIGHT,
        );

        const canvas = document.createElement('canvas');
        canvas.width = originalWidth * ratio;
        canvas.height = originalHeight * ratio;
        const context = canvas.getContext('2d');
    
        // 이미지 리사이징
        context.drawImage(image, 0, 0, originalWidth * ratio, originalHeight * ratio);
    
        // 캔버스를 이미지 데이터 URL로 변환
        const thumbnail = canvas.toDataURL('image/jpeg');
    
        // 썸네일 Blob 생성
        const thumbnailBlob = await fetch(thumbnail).then(response => response.blob());
    
        // 썸네일 이미지 객체 리턴
        return thumbnailBlob;
    } catch (error) {
        console.error('createThumbnailFromImage error', error);
        return null;
    }
};

export const createThumbnailFromPdf = async file => {
    if (!file) {
        return null;
    }

    try {
        const pdfUrl = URL.createObjectURL(file);
        const pdf = await pdfjs.getDocument(pdfUrl).promise;
        const page = await pdf.getPage(1);
        const originViewport = page.getViewport({ scale: 1 });
        const ratio = getRatio(
            originViewport.width,
            originViewport.height,
            THUMBNAIL_WIDTH,
            THUMBNAIL_HEIGHT,
        );
    
        const viewport = page.getViewport({ scale: ratio });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: context, viewport }).promise;
        const thumbnail = canvas.toDataURL('image/png');
        const thumbnailBlob = await fetch(thumbnail).then(response => response.blob());
    
        return thumbnailBlob;
    } catch (error) {
        console.error('createThumbnailFromPdf error', error);
        return null;
    }
};

export const createThumbnailFromVideo = async (file, baseTime) => {
    if (!file) {
        return null;
    }

    try {
        const url = URL.createObjectURL(file);
        const canvas = document.createElement('canvas');
        canvas.width = THUMBNAIL_WIDTH;
        canvas.height = THUMBNAIL_HEIGHT;
        const context = canvas.getContext('2d');
    
        const video = document.createElement('video');
        video.src = url;
    
        await video.load();
        video.currentTime = baseTime ?? 1; // 썸네일 생성 지점으로 이동
        await video.seeked; // onseeked 이벤트가 발생할 때까지 기다림
    
        // 비디오의 현재 프레임을 캔버스에 그림
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
        // 캔버스를 이미지 데이터 URL로 변환
        const thumbnail = canvas.toDataURL('image/jpeg');
    
        // 썸네일 이미지 Blob 생성
        const thumbnailBlob = await fetch(thumbnail).then(response => response.blob());
    
        return thumbnailBlob;
    } catch (error) {
        console.error('createThumbnailFromVideo error', error);
        return null;
    }
};
