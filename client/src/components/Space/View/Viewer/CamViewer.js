import * as React from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
// import { isMobile } from 'react-device-detect';
import {
    notifyAddMarkup,
    notifyClearMarkups,
    notifyOpenContent,
} from '../../socket';
import { createBrowserHistory } from 'history';
import * as types from '../../type';
import {
    updateSpaceTempNote,
    setScreenLoadingStatus,
    setVideoSource,
} from '../../../../actions';
import { captureUploader } from '../../../../utils/uploader';
import PageLoading from '../../../Common/ETC/PageLoading';
import ToolBar from '../ToolBar/ToolBar';
import { v4 as uuid_v4 } from 'uuid';
const CamViewer = props => {
    const {
        content,
        isControl,
        isActivated,
        isQuickCapture,
        isNoteCapture,
        notificationStatus,
        setNotificationStatus,
        setIsQuickCapture,
        currentUserID,
        targetWindow,
    } = props;
    const dispatch = useDispatch();
    const webrtcSessions = useSelector(state => state.space.webrtc_sessions);
    const space = useSelector(state => state.space);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const toolbar = useSelector(state => state.space.toolbar);
    const reArrangeStatus = useSelector(state => state.space.rearrange_status);

    const ref = React.useRef();
    const localWindowInfo = React.useRef();
    const localRatio = React.useRef();
    const canvasRef = React.useRef();
    const isControlRef = React.useRef();

    React.useEffect(() => {
        return () => {
            if (!webrtcSessions) return;

            //로컬캠인 경우 비디오 트랙 제거
            if(content.open_by.id === currentUserID) {
                //local cam content closed set source null
                dispatch(setVideoSource(null));
            }
            
            removeEvents();
            canvasRef.current = null;
        };
    }, []);

    React.useEffect(() => {
        isControlRef.current = isControl;
    }, [isControl]);

    // 분할 중 window가 resize됐을때
    React.useEffect(() => {
        localWindowInfo.current = windowInfo;
    }, [windowInfo]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
        if (!canvasRef.current || !toolbar.type) return;
        setToolEvent(toolbar, canvasRef);
        return () => {
            removeEvents();
        };
    }, [toolbar]);

    
    React.useEffect(() => {
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [ref.current?.clientWidth]);

    React.useEffect(() => {
        // if(windowInfo.contents.length === 1)return
        handleResize();
    }, [windowInfo?.ratio]);


    React.useEffect(() => {
        if(reArrangeStatus === 'completed'){
            handleResize();
        }
    }, [reArrangeStatus]);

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

    // markup을 위한 캔버스 생성
    React.useEffect(() => {
        if (canvasRef.current) return;
        const videoTrack = getVideoTrack(webrtcSessions, content.open_by.id);
        if (
            videoTrack?._videoWidth &&
            ref.current?.clientWidth &&
            reArrangeStatus === 'completed'
        ) {
            localRatio.current = getRatio(
                videoTrack._videoWidth,
                videoTrack._videoHeight,
                ref.current.clientWidth,
                ref.current.clientHeight,
            );

            const canvas = document.createElement('canvas');
            canvas.width = videoTrack?._videoWidth * localRatio.current;
            canvas.height = videoTrack?._videoHeight * localRatio.current;
            canvas.className = 'cam-canvas';
       

            ref.current.appendChild(canvas);
            canvasRef.current = canvas;
        }
    }, [ref.current?.clientWidth, reArrangeStatus]);

    const getVideoTrack = (sessions, userID) => {
        let track = sessions[userID]?.video_track;
        if(track) {
            return track;
        } else {
            return null
        }
    }
    
    const handleResize = () => {
        if(ref.current?.clientWidth === 0)return
        const videoTrack = getVideoTrack(webrtcSessions, content.open_by.id);

        if (!canvasRef.current) return;
         localRatio.current = getRatio(
            videoTrack?._videoWidth,
            videoTrack?._videoHeight,
            ref.current?.clientWidth,
            ref.current?.clientHeight,
        );

        const renderingSize = {
            width: videoTrack?._videoWidth * localRatio.current,
            height: videoTrack?._videoHeight * localRatio.current,
        };

        canvasRef.current.width = renderingSize.width;
        canvasRef.current.height = renderingSize.height;
    };

    React.useEffect(() => {
        try {
            // 참가한 사용자중에서 비디오 트랙이 들어왔는데 아직 재생이 안된 유저 재생 처리
            const videoTrack = webrtcSessions[content.open_by.id]?.video_track;
            if(!videoTrack) return;

            console.log(`VIDEO TRACK : ${content.open_by.id}'s track prepare to play`);
            if(!videoTrack.isPlaying) {
                let isMirror = false;
                //반전 처리
                if(content.info.type !== 'screen_share' && content.open_by.id === currentUserID){
                    isMirror = true;
                }

                //비디오 트랙 재생
                videoTrack.play(`${content.info.type}_${content.open_by.id}`, {
                    fit: 'revert',
                    mirror: isMirror
                });


                if(space.status.is_screen_loading !== 'completed'){
                    dispatch(setScreenLoadingStatus('completed'));
                }

                console.log(`VIDEO TRACK : ${content.open_by.id}'s track start playing`);
            } else {
                console.log(`VIDEO TRACK : ${content.open_by.id}'s track already playing, skip`);
            }
       
            /*
            const userIDs = Object.keys(webrtcSessions);

            if(userIDs.length === 0) return;

            // 참가한 사용자중에서 비디오 트랙이 들어왔는데 아직 재생이 안된 유저 재생 처리
            for(let i=0; i<userIDs.length; i++){
                //비디오 트랙이 있는지와 재생중인지 검사
                let videoTrack = getVideoTrack(webrtcSessions, userIDs[i]);
            
                if(videoTrack) {
                    console.log(`VIDEO TRACK : ${content.open_by.id}'s track prepare to play`);
                    if(!videoTrack.isPlaying) {
                        let isMirror = false;
                        //반전 처리
                        if(content.info.type !== 'screen_share' && content.open_by.id === currentUserID){
                            isMirror = true;
                        }
    
                        //비디오 트랙 재생
                        videoTrack.play(`${content.info.type}_${content.open_by.id}`, {
                            fit: 'revert',
                            mirror: isMirror
                        });


                        if(space.status.is_screen_loading !== 'completed'){
                            dispatch(setScreenLoadingStatus('completed'));
                        }

                        console.log(`VIDEO TRACK : ${content.open_by.id}'s track start playing`);
                    } else {
                        console.log(`VIDEO TRACK : ${content.open_by.id}'s track already playing, skip`);
                    }
                }
            }
            */
        } catch (e) {
            console.log(e);
        }
    }, [webrtcSessions]);

    React.useEffect(() => {
        try {
            if (isActivated && (isQuickCapture || isNoteCapture)) {
                const videoTrack = webrtcSessions[content.open_by.id]?.agora?.video_track;
                if (
                    content &&
                    content.info.id === space.active_content &&
                    (isQuickCapture || isNoteCapture)
                ) {
                    let video = null;

                    video = document.getElementById('video_' + videoTrack?._ID);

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

                            try {
                                if (isQuickCapture) {
                                    const result = await captureUploader(info, file, {
                                        data: notificationStatus,
                                        set: setNotificationStatus,
                                    });
                                    if (result.success) {
                                        notifyOpenContent(targetWindow, result.contentId);
                                        setIsQuickCapture(false);
                                    }
                                }

                                if (isNoteCapture) {
                                    dispatch(
                                        updateSpaceTempNote({
                                            contentId: content.info.id,
                                            file: blob,
                                        }),
                                    );
                                }
                            } catch (error) {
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

    const removeEvents = () => {
        if (!canvasRef.current) return;
        canvasRef.current.removeEventListener('click', handleAddShape);
    };

    const setToolEvent = (tool, canvas) => {
        try {
            if (!isControl) return;
            canvasRef.current.removeEventListener('click', handleAddShape);

            if (tool.type === types.SHAPE_TOOL) {
                canvasRef.current.addEventListener('click', handleAddShape);
            }
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const handleAddShape = event => {
        if(!isControl)return

        const videoTrack = getVideoTrack(webrtcSessions, content.open_by.id);

        const newX = event.offsetX / (videoTrack._videoWidth * localRatio.current);
        const newY = event.offsetY / (videoTrack._videoHeight * localRatio.current);

        if (!newX || !newY) return;
        if (toolbar.type !== types.SHAPE_TOOL) return;

        let markup_data = {
            space_content_id: content.info.id,
            id: uuid_v4(),
            type: types.SHAPE_TOOL,
            attribute: {
                shape: toolbar.option.shape,
            },
            data: {
                x: newX,
                y: newY,
                page: null,
            },
        };
        notifyAddMarkup(markup_data);
    };

    const handleReset = () => {
        notifyClearMarkups({
            space_content_id: content.info.id,
            id: null,
            type: types.CLEAN_TOOL,
            attribute: null,
            data: null,
        });
    };

    return (
        <>
            {space.status.is_screen_loading === 'loading' && <PageLoading />}
            <div className="CamViewer" id={`${content.info.type}_${content.open_by.id}`} ref={ref} >
                {Object.keys(toolbar).length !== 0 &&
                    isActivated &&
                    !isNoteCapture &&
                    !isQuickCapture &&
                    isControl && (
                        <div className="BottomFrame" >
                            <ToolBar
                                toolType={content.info.type}
                                content={content}
                                onReset={handleReset}
                                // isArOn={true}
                                isArOn={content?.option?.is_ar_on ? content?.option?.is_ar_on : false}
                            />
                        </div>
                    )}

            </div>
        </>
    );
};

export default CamViewer;
