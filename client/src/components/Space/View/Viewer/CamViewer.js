import * as React from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import {
    notifyAddMarkup,
    notifyClearMarkups,
    notifyOpenContent,
    notifyPointer,
} from '../../socket';
import * as types from '../../type';
import {
    updateSpaceTempNote,
    setScreenLoadingStatus,
    setVideoSource,
    updateSpaceContentMarkup,
    addContentMarkUps,
    resetSpaceToolBar,
    setIsMirrorMode,
} from '../../../../actions';
import { captureUploader } from '../../../../utils/uploader';
import PageLoading from '../../../Common/ETC/PageLoading';
import ToolBar from '../ToolBar/ToolBar';
import { v4 as uuid_v4 } from 'uuid';
import { updateCanvasTranslate, updateFabricSize } from '../../../../utils/coord_sync';
import { fabric } from 'fabric';
import { findWindowContentIndex } from '../../../../utils/getWindowInfo';
import { colorCodeToColor, pathToCoordinateRatio } from '../../../../utils/convertDrawValue';
import { debounce } from 'lodash';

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
    const spaceStatus = useSelector(state => state.space.status);
    const spaceInfo = useSelector(state => state.space.info);
    const spaceActiveContent = useSelector(state => state.space.active_content);
    const spaceGroup = useSelector(state => state.space.space_group);
    const spaceAttendees = useSelector(state => state.space.attendees);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const toolbar = useSelector(state => state.space.toolbar);
    const reArrangeStatus = useSelector(state => state.space.rearrange_status);
    const currentUser = useSelector(state => state.current_user);
    const isMirrorMode = useSelector(state => state.space.local_device?.is_mirror_mode)
    const capturedContentId = useSelector(state => state.space.captured_content)

    // const videoSource = useSelector(state => state.space.local_device.video_source);
    // const history = createBrowserHistory();
    const ref = React.useRef();
    const localWindowInfo = React.useRef();
    const localRatio = React.useRef();
    const fabricCanvasRef = React.useRef(null);
    const isControlRef = React.useRef();
    const videoSizeRef = React.useRef(null);
    const videoElementRef = React.useRef(null)

    const [videoTrackSize, setVideoTrackSize] = React.useState(null);
    React.useEffect(() => {
        return () => {
            if (!webrtcSessions) return;
            dispatch(resetSpaceToolBar());

            //로컬캠인 경우 비디오 트랙 제거
            if (content.open_by.id === currentUserID) {
                // local cam content closed set source null
                dispatch(setVideoSource(null));
            }
            removeEvents();
            fabricCanvasRef.current = null;
        };
    }, []);

    React.useEffect(() => {
        try {
            if (!webrtcSessions) return;
            // getVideoTrack(webrtcSessions, content.open_by.id);
            // 참가한 사용자중에서 비디오 트랙이 들어왔는데 아직 재생이 안된 유저 재생 처리
            const videoTrack = webrtcSessions[content.open_by.id]?.video_track;

            //비동기적으로 들어오는 videoWidth, videoHeight정보를 받아오기위한 delay
            setTimeout(() => {
                if (videoTrack) {
                    setVideoTrackSize({
                        videoWidth: videoTrack._videoWidth,
                        videoHeight: videoTrack._videoHeight,
                    });
                }
            }, 2000);
            if (!videoTrack) return;

            console.log(
                `VIDEO TRACK(${content.info.type}) : ${content.open_by.id}'s track prepare to play`,
            );
            if (!videoTrack.isPlaying) {
                let isMirror = false;
                //반전 처리
                if (content.info.type !== 'screen_share' && content.open_by.id === currentUserID) {
                    isMirror = true;
                    dispatch(setIsMirrorMode(true))
                }

                //비디오 트랙 재생
                videoTrack.play(`${content.info.type}_${content.open_by.id}`, {
                    fit: 'revert',
                    mirror: isMirror,
                });

                if (spaceStatus.is_screen_loading !== 'completed') {
                    dispatch(setScreenLoadingStatus('completed'));
                }

                console.log(`VIDEO TRACK : ${content.open_by.id}'s track start playing`);
            } else {
                console.log(
                    `VIDEO TRACK (${content.info.type}) : ${content.open_by.id}'s track already playing, skip`,
                );
            }
        } catch (e) {
            console.log(e);
        }
    }, [webrtcSessions]);

    React.useEffect(()=> {
        
        if(webrtcSessions){
            const videoTrack = webrtcSessions[content.open_by.id]?.video_track
            videoElementRef.current = document.getElementById('video_' + videoTrack?._ID);
        }
    },[content.open_by.id, webrtcSessions])

    React.useEffect(()=> {
        //미러 모드 적용 로직
        if(videoElementRef.current && content.info.type === 'camera' && content.open_by.id === currentUserID){

            if(isMirrorMode === false){
                videoElementRef.current.style.transform =  ''
            } 
            if(isMirrorMode){
                videoElementRef.current.style.transform = 'rotateY(180deg)'
            }
        }
    },[ videoElementRef.current && videoElementRef.current?.style.transform, isMirrorMode])

    React.useEffect(() => {
        isControlRef.current = isControl;
    }, [isControl]);
    // 분할 중 window가 resize됐을때
    React.useEffect(() => {
        localWindowInfo.current = windowInfo;
    }, [windowInfo]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
        if (!fabricCanvasRef.current || !toolbar.type) return;
        setToolEvent(toolbar);
        // return () => {
        //     removeEvents();
        // };
    }, [toolbar, fabricCanvasRef.current]);

    React.useEffect(() => {
        window.addEventListener('resize', debouncedHandleResize);
        return () => {
            window.removeEventListener('resize', debouncedHandleResize);
        };
    }, [ref.current?.clientWidth]);

    React.useEffect(() => {
        // if(windowInfo.contents.length === 1)return
        handleResize();
    }, [windowInfo?.ratio]);

    React.useEffect(() => {
        if (reArrangeStatus === 'completed') {
            handleResize();
        }
    }, [reArrangeStatus]);

    const debouncedHandleResize = debounce(() => {
        console.log('debounced');
        handleResize();
    }, 300);

    const getRatio = (width, height, viewWidth, viewHeight) => {
        let ratio = 1;
        let widthRatio = viewWidth / width;
        // if (height * ratio > viewHeight) {
        //     widthRatio = viewHeight / height;
        // }
        let heightRatio = viewHeight / height;
        // if (width * ratio > viewWidth) {
        //     heightRatio = viewWidth / width;
        // }
        ratio = widthRatio < heightRatio ? widthRatio : heightRatio;
        return ratio;
    };

    // markup을 위한 캔버스 생성
    React.useEffect(() => {
        if (fabricCanvasRef.current) return;
        // getVideoTrack(webrtcSessions, content.open_by.id);
        if (!videoTrackSize) return;
        const { videoWidth, videoHeight } = videoTrackSize;

        if (
            // videoTrack?._videoWidth &&
            ref.current?.clientWidth &&
            reArrangeStatus === 'completed'
        ) {
            videoSizeRef.current = {
                height: videoHeight,
                width: videoWidth,
            };

            localRatio.current = getRatio(
                videoWidth,
                videoHeight,
                ref.current.clientWidth,
                ref.current.clientHeight,
            );

            let fabricContainer = document.createElement('div');
            fabricContainer.className = `${content.info.type}-canvas`;
            fabricContainer.id = `${content.info.type}-${content.info.id}`;
            fabricContainer.style.position = 'absolute';
            ref.current.appendChild(fabricContainer);

            const originCanvas = document.createElement('canvas');
            originCanvas.id = `${content.info.type}-${content.info.id}-canvas`;

            // 영상 중앙정렬을 위한 코드
            // fabricContainer.style.left = '50%';
            // fabricContainer.style.marginLeft = `-${(videoWidth * localRatio.current) / 2}px`;
            // fabricContainer.style.top = '50%';
            // fabricContainer.style.marginTop = `-${(videoHeight * localRatio.current)/2}px`
            fabricContainer.appendChild(originCanvas);

            const renderingSize = {
                width: videoWidth * localRatio.current,
                height: videoHeight * localRatio.current,
            };

            const fabricCanvas = new fabric.Canvas(originCanvas.id, {
                width: renderingSize.width,
                height: renderingSize.height,
            });
            fabricCanvasRef.current = fabricCanvas;

            fabricCanvasRef.current.enableRetinaScaling = false;
            fabricCanvasRef.current.selection = false;
            fabricCanvasRef.current.on('mouse:move', handlePointer);

            const screenSize = getScreenSize();

            updateCanvasTranslate(fabricContainer, renderingSize, screenSize, null, true);
            updateFabricSize(fabricCanvasRef.current, renderingSize, localRatio.current);
        }
    }, [videoTrackSize, ref.current?.clientWidth, reArrangeStatus]);
    // }, [ videoTrackSize?.videoWidth, ref.current?.clientWidth, reArrangeStatus]);

    // const getVideoTrack = (sessions, userID) => {
    //     let track =sessions[userID]?.video_track;
    //            //비동기적으로 들어오는 videoWidth, videoHeight정보를 받아오기위한 delay
    //            setTimeout(()=>{
    //             if(sessions[userID]?.video_track?._videoWidth){
    //                 setVideoTrackSize({
    //                     videoWidth: sessions[userID]?.video_track._videoWidth,
    //                     videoHeight: sessions[userID]?.video_track._videoHeight
    //                 })
    //             }

    //         },2000)

    //     if(track) {
    //         return track;
    //     } else {
    //         return null
    //     }
    // }

    const handleResize = () => {
        if (ref.current?.clientWidth === 0) return;
        if (!fabricCanvasRef.current) return;
        // let screenSize;
        let canvasDOM = document.getElementById(`${content.info.type}-${content.info.id}`);
        // const videoTrack = getVideoTrack(webrtcSessions, content.open_by.id);

        localRatio.current = getRatio(
            videoSizeRef.current.width,
            videoSizeRef.current.height,
            ref.current?.clientWidth,
            ref.current?.clientHeight,
        );
        const renderingSize = {
            width: videoSizeRef.current.width * localRatio.current,
            height: videoSizeRef.current.height * localRatio.current,
        };

        const screenSize = getScreenSize();

        updateCanvasTranslate(canvasDOM, renderingSize, screenSize, null, true);
        updateFabricSize(fabricCanvasRef.current, renderingSize, localRatio.current);
    };

    React.useEffect(() => {
        // 퀵캡쳐 & 노트 캡쳐 로직
        try {
            if (capturedContentId === content.info.id && (isQuickCapture || isNoteCapture)) {
                const videoTrack = webrtcSessions[content.open_by.id]?.video_track;

                const viewer = document.getElementById(`${content.info.type}_${content.info.id}`)
                if(isNoteCapture){
                    viewer.style.display = 'flex';
                    viewer.style.position = 'absolute';
                    viewer.style.zIndex = '-9999';
                    viewer.style.height = '100%';
                    viewer.style.width = '100%';
                }
    
                if (
                    content &&
                    // content.info.id === spaceActiveContent &&
                    (isQuickCapture || isNoteCapture)
                ) {
                    let video = null;

                    video = document.getElementById('video_' + videoTrack?._ID);

                    if (
                        content &&
                        // content.info.id === spaceActiveContent &&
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
                                companyID: spaceInfo.company_id,
                                privacyLevel: spaceInfo.privacy_level,
                                userId: currentUserID,
                                originalTitle,
                                spaceGroup: spaceGroup,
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

                                viewer.style.display = '';
                                viewer.style.position = '';
                                viewer.style.zIndex = '';
                                viewer.style.height = '';
                                viewer.style.width = '';
                            } catch (error) {
                                let content = '';
                                if (isQuickCapture) content = 'Quick Capture';
                                if (isNoteCapture) content = 'Note';

                                viewer.style.display = '';
                                viewer.style.position = '';
                                viewer.style.zIndex = '';
                                viewer.style.height = '';
                                viewer.style.width = '';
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
        if (!fabricCanvasRef.current) return;
        fabricCanvasRef.current.off('mouse:down');
        fabricCanvasRef.current.off('mousemove');
        fabricCanvasRef.current.off('mouse:up');
        fabricCanvasRef.current.off('object:added');

        fabricCanvasRef.current.isDrawingMode = false;
    };

    const setToolEvent = tool => {
        try {
            if (!isControl) return;
            // fabricCanvasRef.current.off('mouse:down');
            removeEvents();
            if (tool.type === types.SHAPE_TOOL) {
                fabricCanvasRef.current.on('mouse:down', handleAddShape);
            }

            if (tool.type === types.PEN_TOOL) {
                fabricCanvasRef.current.isDrawingMode = true;
                fabricCanvasRef.current.freeDrawingBrush = new fabric.PencilBrush(
                    fabricCanvasRef.current,
                );
                let brush = fabricCanvasRef.current.freeDrawingBrush;
                brush.color = tool.option.color.colorCode;
                brush.width = tool.option.weight * 4 + 5;
                fabricCanvasRef.current.on('mouse:up', e =>
                    fabricCanvasRef.current.remove(e.currentTarget),
                );
                fabricCanvasRef.current.on('object:added', handleFreeDraw);
            }
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const handleAddShape = event => {
        if (!isControl || !videoTrackSize) return;

        const { videoWidth, videoHeight } = videoTrackSize;
        // const videoTrack = getVideoTrack(webrtcSessions, content.open_by.id);

        const newX = event.absolutePointer.x / (videoWidth);
        const newY = event.absolutePointer.y / (videoHeight);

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
    const handlePointer = event => {
        // FIXME : 화면공유 사이즈 변경 문제 해결 될때 까지는 화면 공유에서는 포인터 사용x
        if (content.info.type === 'screen_share') return;

        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        if (!videoTrackSize || !isControlRef.current) return;
        const pointerColor = spaceAttendees[currentUserID].info.border_color;
        const { videoWidth, videoHeight } = videoTrackSize;
        // if (!videoTrack?._videoWidth || !videoTrack?._videoHeight) return;
        let x = event.absolutePointer.x / videoWidth;
        let y = event.absolutePointer.y / videoHeight;

        const space_content_id = content.info.id;
        if (x < 0) x = 0;
        if (y < 0) y = 0;

        if(content.info.type === 'camera' && content.open_by.id === currentUserID && isMirrorMode ){
            //내가 오픈한 cam이 미러모드 일때 반전 신호를 보냄
            x = 1 - x
        }

        const pointerInfo = {
            user_id: currentUser.data.id,
            first_name: currentUser.data.first_name,
            last_name: currentUser.data.last_name,
            color: `${pointerColor}`,
            coordinates: [x, y],
        };
        //포인터 위치 전송
        notifyPointer({ space_content_id, pointer: pointerInfo });
    };

    const handleFreeDraw = e => {
        let markup_data = eventConvertData(e);
        dispatch(updateSpaceContentMarkup(markup_data));
        notifyAddMarkup(markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    const eventConvertData = e => {
        if (!colorCodeToColor(e.target.stroke) || !colorCodeToColor(e.target.stroke).type) return;

        if (!videoTrackSize) return;
        const { videoWidth, videoHeight } = videoTrackSize;
        let result = null;

        result = {
            space_content_id: content.info.id,
            id: uuid_v4(),
            type: toolbar.type,
            attribute: {
                weight: (e.target.strokeWidth - 5) / 4,
                color: colorCodeToColor(e.target.stroke).type,
            },
            data: {
                points: pathToCoordinateRatio(e.target.path, videoWidth, videoHeight),
            },
        };

        return result;
    };

    const getScreenSize = () => {
        const windowIndex = findWindowContentIndex(windowInfo.contents, content.info.id);
        if (windowIndex < 0) return;
        const renderingViewer = document.querySelector(`.RenderingViewer`);
        const widthAdjustment = windowIndex === 0 ? 0 : 30;
        return {
            width: renderingViewer.clientWidth * windowInfo.ratio[windowIndex] - widthAdjustment,
            height: renderingViewer.clientHeight - 44,
        };
    };

    return (
        <>
            {spaceStatus.is_screen_loading === 'loading' && <PageLoading />}
            <div className="CamViewer" id={`${content.info.type}_${content.open_by.id}`} ref={ref}>
                {Object.keys(toolbar).length !== 0 &&
                    isActivated &&
                    !isNoteCapture &&
                    !isQuickCapture &&
                    content.info.type === 'camera' &&
                    isControl && (
                        <div className="BottomFrame">
                            <ToolBar
                                toolType={content.info.type}
                                content={content}
                                onReset={handleReset}
                                // isArOn={true}
                                isArOn={
                                    content?.option?.is_ar_on ? content?.option?.is_ar_on : false
                                }
                            />
                        </div>
                    )}
            </div>
        </>
    );
};
export default CamViewer;
