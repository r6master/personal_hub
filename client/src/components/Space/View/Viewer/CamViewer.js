import * as React from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import { isMobile } from 'react-device-detect';
import { notifyActivateContent, notifyCloseContent, notifyOpenContent } from '../../socket';
import { createBrowserHistory } from 'history';
import * as types from '../../type';
import {
    updateSpaceTempNote,
    setSpaceActivatedContent,
    setScreenLoadingStatus,
} from '../../../../actions';
import { captureUploader } from '../../../../utils/uploader';
import { findWindowContentIndex } from '../../../../utils/getWindowInfo';
import ScreenLoader from '../../../Common/ETC/ScreenLoader';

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
        targetWindow,
    } = props;
    const dispatch = useDispatch();
    const storeAgoraUser = useSelector(state => state.space.agora.users);
    const space = useSelector(state => state.space);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);

    const history = createBrowserHistory();
    const ref = React.useRef();
    const localWindoInfo = React.useRef();

    React.useEffect(async () => {
        return () => {
            const agora = storeAgoraUser[content.open_by.id];
            if (agora && agora.videoTrack) {
                onOpenShareVideoSteam(false);
                agora.videoTrack.stop();
                agora.videoTrack.close();
            }
        };
    }, []);

    React.useEffect(() => {
        localWindoInfo.current = windowInfo;
    }, [windowInfo]);

    React.useEffect(async () => {
        try {
            const remoteTrack = storeAgoraUser[content.open_by.id];
            if (remoteTrack && remoteTrack.videoTrack) {
                document
                    .getElementById(`${content.info.type}_${content.open_by.id}`)
                    .replaceChildren();
                remoteTrack.videoTrack.play(`${content.info.type}_${content.open_by.id}`, {
                    fit: 'revert',
                    mirror: false,
                });
                dispatch(setScreenLoadingStatus(false));
                if (content.open_by.id === currentUserID) {
                    remoteTrack.videoTrack.on('track-ended', () => {
                        const windowContentIndex = findWindowContentIndex(
                            localWindoInfo.current.contents,
                            content.info.id,
                        );

                        onOpenShareVideoSteam(false);

                        if (!isMobile) {
                            // const candidateActiveContents = space.contents.filter(content => {
                            //     return content.info.type !== 'screen_share';
                            // });

                            if (windowContentIndex === -1) {
                                notifyCloseContent(null, content.info.id);
                            } else {
                                notifyCloseContent(windowContentIndex, content.info.id);
                                notifyActivateContent(windowContentIndex, null);
                                dispatch(setSpaceActivatedContent(null, windowContentIndex));
                            }

                            // if(candidateActiveContents[candidateActiveContents.length-1]){
                            //     notifyActivateContent(candidateActiveContents[candidateActiveContents.length-1].target_window, candidateActiveContents[candidateActiveContents.length-1].space_content_id);
                            //     dispatch(setSpaceActivatedContent(candidateActiveContents[candidateActiveContents.length-1].info.id));
                            // }
                        }
                    });
                }
            }
        } catch (e) {
            console.log(e);
        }
    }, [storeAgoraUser]);

    React.useEffect(async () => {
        try {
            return history.listen(async location => {
                if (history.action === 'PUSH' || history.action === 'POP') {
                    const agora = storeAgoraUser[content.open_by.id];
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
                const agora = storeAgoraUser[content.open_by.id];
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
                            let originalTitle;
                            if (content.info.type === types.AR_CAM_TOOL) {
                                originalTitle = `${content.open_by.first_name} ${content.open_by.last_name}'s Cam`;
                            } else if (content.info.type === types.SCREEN_SHARE_TOOL) {
                                originalTitle = `${content.open_by.first_name} ${content.open_by.last_name}'s Screen`;
                            }

                            const info = {
                                companyID: space.info.company_id,
                                privacyLevel: space.info.privacy_level,
                                userId: currentUserID,
                                originalTitle,
                                spaceGroup: space.space_group,
                            };
                            const file = {
                                size: blob.size,
                                type: isQuickCapture ? 'quick_capture' : 'note',
                                blob,
                            };

                            const result = await captureUploader(info, file, {
                                data: notificationStatus,
                                set: setNotificationStatus,
                            });

                            if (result.success) {
                                if (isQuickCapture) {
                                    notifyOpenContent(targetWindow, result.contentId);
                                    setIsQuickCapture(false);
                                }

                                if (isNoteCapture) {
                                    dispatch(
                                        updateSpaceTempNote({
                                            contentId: content.info.id,
                                            imageContentId: result.imageContentId,
                                            url: result.url,
                                        }),
                                    );
                                }
                            } else {
                                let content = '';
                                if (isQuickCapture) content = 'Quick Capture';
                                if (isNoteCapture) content = 'Note';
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

    return (
        <>
            {space.status.is_screen_loading && <ScreenLoader />}
            <div
                className="CamViewer"
                id={`${content.info.type}_${content.open_by.id}`}
                ref={ref}
            ></div>
        </>
    );
};

export default CamViewer;
