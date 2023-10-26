import React from 'react';
import ContentUpdateModal from '../../Content/List/ContentUpdateModal';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import { resetContent } from '../../../actions';
import { notifyOpenContent } from '../socket';

function SpaceUpload({
    isContentUploadModal,
    onCloseModal,
    setNotificationStatus
}) {
    const dispatch = useDispatch();
    const privacyLevel = useSelector(state => state.privacy_level.privacy_level);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);

    const [privacyLevelItemList, setPrivacyLevelItemList] = React.useState([]);
    const [isUploading, setIsUploading] = React.useState(false);

    React.useEffect(() => {
        const tempObject = privacyLevel.map(element => {
           return {
                type: element.id,
                name: element.level.toLowerCase(),
                description: element.description,
            };
        });
        setPrivacyLevelItemList(tempObject);
    }, [privacyLevel]);


    const uploadComplete = async (uploadValue) => {
        let value = uploadValue;
        return new Promise((resolve) => {
            const intervalID = setInterval(() => {
                setNotificationStatus({
                    success: undefined,
                    open: true,
                    text: 'Uploading',
                    progress: value + 1,
                });
                value = value + 1;
                if (value === 100) {
                    clearInterval(intervalID);
                    resolve(value);
                }
            }, 50);
        })
    }

    const onUploadContent = async values => {
        try {
            setIsUploading(true);
            //토큰 만료 검사 및 request 헤더 구성
            let requestHeader = await checkTokenExpire();

            let uploadValue, timer;

            // 업로드 프로그래스 구성
            if(requestHeader) {
                let timestamp = null;
                requestHeader.onUploadProgress = progressEvent => {
                    timestamp = !timestamp ? Date.now() : timestamp;
                    const timeElapsed = Date.now() - timestamp;
                    const uploadSpeed = Number((progressEvent.loaded / (timeElapsed / 1000)).toFixed(2));
  
                    let processValue = Math.round((progressEvent.loaded / progressEvent.total) * 100);
                    setNotificationStatus({
                        success: undefined,
                        open: true,
                        text: 'Processing',
                        progress: processValue,
                    });

                    // api 서버로 formData 전송 완료한 이후 storage 에 업로드하는 동안 progress bar 표시
                    progressEvent.currentTarget.onloadend = (e) => {
                       
                        // 파일 사이즈가 100MB 이하인 경우엔 바로 99% 출력
                        if (progressEvent.total <= 1024 * 1024 * 100) {
                            uploadValue = 99;
                            setNotificationStatus({
                                success: undefined,
                                open: true,
                                text: 'Uploading',
                                progress: 99,
                            });
                        } else {
                            uploadValue = 1;
                            // 시간 간격 = 파일 사이즈 / 업로드 스피드(api 서버에 formData 전송하는 스피드라서 오차 존재 - uploadComplete 함수로 보정)
                            let range = Number((progressEvent.total / uploadSpeed).toFixed(2));
                            let interval = Math.ceil(range);
                            // 100% 를 interval 로 나누면 총 몇 구간 나오는지 알 수 있음
                            let count = range > 0 ? Math.round(100 / interval) : 0;
                            // 필요 시간 간격 = 총 구간 수 / 시간 간격 (default : 200 ms) 
                            let time = range > 1 ? (Math.ceil(count / interval)) * 1000 : 200;
                            // processing -> uploading 창 출력 변경
                            setNotificationStatus({
                                success: undefined,
                                open: true,
                                text: 'Uploading',
                                progress: 0,
                            });
                            // 기본적으론 위에서 구한 속도(time) 간격으로 반복하지만, 간격이 최대 3초를 넘어가지 않도록 함.
                            timer = setInterval(() => {
                                if (uploadValue < 99) {
                                    uploadValue = uploadValue + 1;
                                    setNotificationStatus({
                                        success: undefined,
                                        open: true,
                                        text: 'Uploading',
                                        progress: uploadValue,
                                    });
                                }
                            }, Math.min(time, interval * 1000, 3000));
                        }
                    }
                };
            }

            // 폼데이터 구성
            let formData = new FormData();

            //파일 파트
            formData.append('file', values.blob);
            formData.append('thumbnail_file', values.thumbnail_file);

            //필드 파트
            formData.append('title', values.title);
            formData.append('description', values.description);
            formData.append('size', values.size);
            formData.append('type', values.type);
            formData.append('chapters', values.chapters);
            formData.append('privacy_level', values.privacy_level);
            formData.append('groups', values.groups);
            
            //업로드 요청
            const response = await axios.post('/api/resource', formData, requestHeader);
            const {is_success, result ,message} = response.data;
            // 업로드 완료되었으므로 interval 삭제
            if (timer) {
                clearInterval(timer);
            }

            if (is_success) {
                // storage 업로드 progress 값을 api 서버로의 전송 속도 기준으로 계산하여 발생한 오차 보정 함수
                await uploadComplete(uploadValue).then(value => {
                    if (value === 100) {
                        setNotificationStatus({
                            // ...notificationStatus,
                            open: true,
                            success: true,
                            text: 'Uploaded!',
                            progress: 100,
                        });

                        notifyOpenContent(windowInfo.active_window, result.id);
                    }

                    setIsUploading(false)
                });
      
            } else {
                setNotificationStatus({
                    // ...notificationStatus,
                    open: true,
                    success: false,
                    text: message,
                });
            }
            
            //기타 처리

            onCloseModal();
            dispatch(resetContent());
     
        } catch (error) {
            setNotificationStatus({
                // ...notificationStatus,
                open: true,
                success: false,
                failText: `${error.message}`,
            });
            setIsUploading(false)
        }
    };

    return (
        <>         (
            <ContentUpdateModal
                isOpen={isContentUploadModal}
                onClose={onCloseModal}
                onConfirm={(values) => {onUploadContent(values);}}
                privacyLevelItemList={privacyLevelItemList}
                setNotificationStatus={setNotificationStatus}
                title="Upload Content"
                confirmButtonText="Upload"
                disableConfirmButton={isUploading}
            />
        ) 
        </>

    );
}

export default SpaceUpload;