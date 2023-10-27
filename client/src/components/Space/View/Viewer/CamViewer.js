import * as React from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
// import { isMobile } from 'react-device-detect';
import {
    notifyActivateContent,
    notifyAddMarkup,
    notifyClearMarkups,
    notifyCloseContent,
    notifyOpenContent,
} from '../../socket';
import { createBrowserHistory } from 'history';
import * as types from '../../type';
import {
    updateSpaceTempNote,
    setSpaceActivatedContent,
    setScreenLoadingStatus,
    setIsCamera,
    setSpaceToolBar,
} from '../../../../actions';
import { captureUploader } from '../../../../utils/uploader';
import { findWindowContentIndex } from '../../../../utils/getWindowInfo';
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
    const storeAgoraUser = useSelector(state => state.space.agora.users);
    const space = useSelector(state => state.space);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const toolbar = useSelector(state => state.space.toolbar);
    const reArrangeStatus = useSelector(state => state.space.rearrange_status);

    const history = createBrowserHistory();
    const ref = React.useRef();
    const localWindowInfo = React.useRef();
    // const videoTrackRef = React.useRef();
    const localRatio = React.useRef();
    const canvasRef = React.useRef();
    const isControlRef = React.useRef();

    const [videoTrack, setVideoTrack] = React.useState(null);

    React.useEffect(() => {
        return () => {
            if (!storeAgoraUser) return;
            const agora = storeAgoraUser[content.open_by.id];
            if (agora && agora.videoTrack) {

                // presenter의 cam만 off
                if(isControlRef.current){
                    dispatch(setIsCamera(false));
                }
          
                agora.videoTrack.stop();
                agora.videoTrack.close();
            }
            removeEvents();
            canvasRef.current = null;
        };
    }, []);

    React.useEffect(() => {
        isControlRef.current = isControl;
    }, [isControl]);

    React.useEffect(() => {
        localWindowInfo.current = windowInfo;
    }, [windowInfo]);

    // React.useEffect(() => {
    //     if (!canvasRef.current) return;
    //     if (isControl) {
    //         setToolEvent({ type: types.SHAPE_TOOL }, canvasRef.current);
    //     } else {
    //         removeEvents();
    //     }

    //     return () => {
    //         removeEvents();
    //     };
    // }, [isControl, canvasRef.current]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
        if (!canvasRef.current || !toolbar.type) return;
        setToolEvent(toolbar, canvasRef);
        return () => {
            removeEvents();
        };
    }, [toolbar]);

    // window size 변경이 일어났을떄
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
            // fixme: 사이즈 변경이 없어도 active될때 resize가 된다.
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
    }, [videoTrack?._videoWidth, ref.current?.clientWidth, reArrangeStatus]);
    // }, [videoTrack?._videoWidth, ref.current?.clientWidth]);

    const handleResize = () => {
        if(ref.current?.clientWidth === 0)return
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
            const remoteTrack = storeAgoraUser[content.open_by.id];
            if (remoteTrack && remoteTrack.videoTrack) {
                setVideoTrack(remoteTrack.videoTrack);

                // document
                //     .getElementById(`${content.info.type}_${content.open_by.id}`)
                //     .replaceChildren();
                remoteTrack.videoTrack.play(`${content.info.type}_${content.open_by.id}`, {
                    fit: 'revert',
                    // mirror: true,
                });
                dispatch(setScreenLoadingStatus('completed'));
                if (content.open_by.id === currentUserID) {
                    remoteTrack.videoTrack.on('track-ended', () => {
                        console.log('cam detected track-ended');

                        // 현재 윈도우 상에 content가 존재하는지 있다면 몇번 윈도우인지 확인
                        const windowContentIndex = findWindowContentIndex(
                            localWindowInfo.current.contents,
                            content.info.id,
                        );

                        dispatch(setIsCamera(false));

                        // if (!isMobile) {

                        // content가 CL에 있지만 윈도우에 없다면 
                            if (windowContentIndex === -1) {
                                notifyCloseContent(null, content.info.id);
                            } else {
                                
                                notifyCloseContent(windowContentIndex, content.info.id);

                                // content가 있는 window와 active window가 다를 때
                                if (windowInfo.active_window !== windowContentIndex) {
                                    notifyActivateContent(windowContentIndex, null);
                                    dispatch(setSpaceActivatedContent(null, windowContentIndex));
                                }
                            }
                        // }
                    });
                }
            }
        } catch (e) {
            console.log(e);
        }
    }, [storeAgoraUser]);

    React.useEffect(() => {
        try {
            return history.listen(location => {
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

                    video = document.getElementById('video_' + agora.videoTrack?._ID);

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
        // const agora = storeAgoraUser[content.open_by.id];
        // const video = document.getElementById('video_' + agora?.videoTrack?._ID);
                
        const newX = event.offsetX / (videoTrack._videoWidth * localRatio.current);
        const newY = event.offsetY / (videoTrack._videoHeight * localRatio.current);

        console.log(event);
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
