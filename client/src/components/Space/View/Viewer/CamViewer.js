import * as React from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import { isMobile } from 'react-device-detect';
import { notifyActivateContent, notifyCloseContent, notifyOpenContent } from '../../socket';
import { createBrowserHistory } from 'history';
import * as types from '../../type';
import { formatTimeYYMMDDHHmmss } from '../../../../utils/formatTime';
import { updateSpaceTempNote, removeSpaceSplitScreen, setSpaceActivatedContent } from '../../../../actions';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import { convertResizeThumbnail } from '../../../../utils/convertResizeThumbnail';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const CamViewer = props => {
    const {
        content,
        isActivated,
        onOpenShareVideoSteam,
        isQuickCapture,
        isNoteCapture,
        notificationStatus,
        setNotificationStatus,
        setIsQuickCapture,
        currentUserID,
    } = props;
    const dispatch = useDispatch();
    const agoraUser = useSelector(state => state.space.agora.users);
    const attendees = useSelector(state => state.space.attendees);
    const space = useSelector(state => state.space);
    const history = createBrowserHistory();
    const ref = React.useRef();

    React.useEffect(async () => {
        return(()=>{
            const agora = agoraUser[content.open_by.id];
            if (agora && agora.videoTrack) {
                onOpenShareVideoSteam(false);
                agora.videoTrack.stop();
                agora.videoTrack.close();
            }
        })
    }, []);

    React.useEffect(async () => {
        try {
            const agora = agoraUser[content.open_by.id];
            if (agora && agora.videoTrack) {
                document.getElementById(`${content.info.type}_${content.open_by.id}`).replaceChildren()
                agora.videoTrack.play(`${content.info.type}_${content.open_by.id}`, {
                    fit: 'revert',
                    mirror: false,
                });
                if (content.open_by.id === currentUserID) {
                    agora.videoTrack.on('track-ended', () => {
                        onOpenShareVideoSteam(false);
                        
                        if (!isMobile) {
                            const candidateActiveContents = space.contents.filter(content => {
                                return content.info.type !== 'screen_share';
                            });
                    

                            notifyCloseContent(content.info.id);
                            
                            if(candidateActiveContents[candidateActiveContents.length-1]){
                                notifyActivateContent(candidateActiveContents[candidateActiveContents.length-1].space_content_id);
                                dispatch(setSpaceActivatedContent(candidateActiveContents[candidateActiveContents.length-1]));
                            }
                          
                        }
                    });
                }
            }
        } catch (e) {
            console.log(e);
        }
    }, [agoraUser]);

    React.useEffect(async () => {
        try {
            return history.listen(async location => {
                if (history.action === 'PUSH' || history.action === 'POP') {
                    const agora = agoraUser[content.open_by.id];
                    if (agora && agora.videoTrack) {
                        agora.videoTrack.close();
                        agora.videoTrack.stop();
                    }
                }
            });
        } catch (e) {
            console.log(e);
        }
    }, [history]);

    React.useEffect(() => {
        try {
            if (isActivated && (isQuickCapture || isNoteCapture)) {
                const agora = agoraUser[content.open_by.id];
                if (
                    content &&
                    content.info.id === space.active_content &&
                    (isQuickCapture || isNoteCapture)
                ) {
                    let video = null;

                    video = document.getElementById('video_' + agora.videoTrack._ID);

                    if (
                        content &&
                        content.info.id === space.active_content &&
                        (isQuickCapture || isNoteCapture)
                    ) {
                        const ratio = getRatio(
                            video.videoWidth,
                            video.videoHeight,
                            ref.current.clientWidth,
                            ref.current.clientHeight,
                        );
                        const canvas = document.createElement('canvas');
                        canvas.width = video.videoWidth * ratio;
                        canvas.height = video.videoHeight * ratio;
                        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
                        canvas.toBlob(async function (blob) {
                            const date = new Date();
                            let title = '';
                            if (content.info.type === types.AR_CAM_TOOL) {
                                title = `${content.open_by.first_name} ${content.open_by.last_name}'s Cam`;
                            } else if (content.info.type === types.SCREEN_SHARE_TOOL) {
                                title = `${content.open_by.first_name} ${content.open_by.last_name}'s Screen`;
                            }

                            const result = await handleUploadContent({
                                title: `qc-${title}-${formatTimeYYMMDDHHmmss(date)}`,
                                size: blob.size,
                                blob: blob,
                            });
                            if (result.success) {
                                if (isQuickCapture) {
                                    notifyOpenContent(result.contentId);
                                    setIsQuickCapture(false);
                                    setNotificationStatus({
                                        ...notificationStatus,
                                        open: true,
                                        success: true,
                                        successText: 'Capture completed!',
                                        progress: 100,
                                    });
                                }

                                if (isNoteCapture) {
                                    dispatch(
                                        updateSpaceTempNote({
                                            contentId: content.info.id,
                                            imageContentId: result.imageContentId,
                                            url: result.url,
                                        }),
                                    );
                                    setNotificationStatus({
                                        ...notificationStatus,
                                        open: true,
                                        success: true,
                                        successText: 'Uploaded!',
                                        progress: 100,
                                    });
                                }
                            } else {
                                let content = '';
                                if (isQuickCapture) content = 'Quick Capture';
                                if (isNoteCapture) content = 'Note';
                                setNotificationStatus({
                                    ...notificationStatus,
                                    open: true,
                                    text: `${content} could not be added`,
                                    success: false,
                                });
                            }
                        });
                    }
                }
            }
        } catch (e) {
            console.log(e.message);
        }
    }, [isQuickCapture, isNoteCapture]);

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

    const handleUploadContent = async values => {
        try {
            let axiosConfig = await checkTokenExpire();

            const DBrequest = await axios.post(
                '/api/resource',
                {
                    company_id: space.info.company_id,
                    privacy_level: space.info.privacy_level,
                    size: values.size,
                    title: values.title,
                    type: types.QUICK_CAPTURE_TOOL,
                    updator_id: currentUserID,
                },
                await checkTokenExpire(),
            );

            const { is_success, result } = DBrequest.data;
            if (!is_success) {
                setNotificationStatus({
                    ...notificationStatus,
                    open: true,
                    text: 'Content could not be added',
                    success: false,
                });
                return;
            }

            let formData = new FormData();
            formData.append('file', values.blob);
            await convertResizeThumbnail(values.blob, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(
                async data => {
                    formData.append('thumbnailFile', data.file);
                },
            );
            formData.append('id', result);
            formData.append('type', types.QUICK_CAPTURE_TOOL);

            if (axiosConfig) {
                let timestamp = null;
                axiosConfig.onUploadProgress = progressEvent => {
                    timestamp = !timestamp ? Date.now() : timestamp;
                    const timeElapsed = Date.now() - timestamp;
                    const uploadSpeed = (progressEvent.loaded / (timeElapsed / 1000)).toFixed(2);
                    let value = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    console.log(value)
                    setNotificationStatus({
                        success: undefined,
                        open: true,
                        text: 'Uploading',
                        progress: value,
                    });
                };
            }

            const FileRequest = await axios.post('/api/uploadfile', formData, axiosConfig);

            return {
                success: FileRequest.data.is_success,
                contentId: result,
                imageContentId: FileRequest.data.result.id,
                url: FileRequest.data.result.url,
            };
        } catch (e) {
            setNotificationStatus({
                ...notificationStatus,
                open: true,
                success: false,
                failText: `${e.message}`,
            });
        }
    };

    return (
        <div
            className="CamViewer"
            id={`${content.info.type}_${content.open_by.id}`}
            ref={ref}
        ></div>
    );
};

export default CamViewer;
