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
    notifyPointer,
} from '../../socket';
import { createBrowserHistory } from 'history';
import * as types from '../../type';
import {
    updateSpaceTempNote,
    setSpaceActivatedContent,
    setScreenLoadingStatus,
    setIsCamera,
} from '../../../../actions';
import { captureUploader } from '../../../../utils/uploader';
import { findWindowContentIndex } from '../../../../utils/getWindowInfo';
import PageLoading from '../../../Common/ETC/PageLoading';
import ToolBar from '../ToolBar/ToolBar';
import { v4 as uuid_v4 } from 'uuid';
import { updateCanvasTranslate } from '../../../../utils/coord_sync';
import { fabric } from 'fabric';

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
    const currentUser = useSelector(state => state.current_user);
    const history = createBrowserHistory();
    const ref = React.useRef();
    const localWindowInfo = React.useRef();
    const localRatio = React.useRef();
    const fabricCanvasRef = React.useRef(null);
    const isControlRef = React.useRef();
    const videoSizeRef = React.useRef(null)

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
            fabricCanvasRef.current = null;
        };
    }, []);
    React.useEffect(() => {
        isControlRef.current = isControl;
    }, [isControl]);
    // 분할 중 window가 resize됐을때
    React.useEffect(() => {
        localWindowInfo.current = windowInfo;
    }, [windowInfo]);
    // React.useEffect(() => {
    //     if(canvasRef.current){
    //         canvasRef.current.addEventListener('mousemove', handlePointer);
    //     }
    // }, [canvasRef.current]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
        if (!fabricCanvasRef.current || !toolbar.type) return;
        setToolEvent(toolbar, fabricCanvasRef);
        return () => {
            removeEvents();
        };
    }, [toolbar, fabricCanvasRef.current]);
    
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
        if (fabricCanvasRef.current) return;
        if (
            videoTrack?._videoWidth &&
            ref.current?.clientWidth &&
            reArrangeStatus === 'completed' 
        ) {
            videoSizeRef.current = {
                height:  videoTrack?._videoHeight,
                width:videoTrack?._videoWidth
            }

            localRatio.current = getRatio(
                videoTrack?._videoWidth,
                videoTrack?._videoHeight,
                ref.current.clientWidth,
                ref.current.clientHeight,
            );


            let fabricContainer = document.createElement('div');
            fabricContainer.className = `camera-canvas`;
            fabricContainer.id = 'camera-' + content.info.id;
            fabricContainer.style.position = 'absolute';
            ref.current.appendChild(fabricContainer);


            const originCanvas = document.createElement('canvas');
            originCanvas.id = 'camera-' + content.info.id + '-canvas';
            // originCanvas.width = videoTrack?._videoWidth * localRatio.current;
            // originCanvas.height = videoTrack?._videoHeight * localRatio.current;
            // originCanvas.className = 'cam-canvas';
            // originCanvas.id = `${content.info.type}-${content.info.id}`
            // originCanvas.style.left = '50%';
            // originCanvas.style.marginLeft = `-${(videoTrack?._videoWidth * localRatio.current) / 2}px`;
            // originCanvas.style.top = '50%';
            // originCanvas.style.marginTop = `-${(videoTrack?._videoHeight * localRatio.current) / 2}px`;

            // 영상 중앙정렬을 위한 코드
            fabricContainer.style.left = '50%';
            fabricContainer.style.marginLeft = `-${(videoTrack?._videoWidth * localRatio.current) / 2}px`;
            
            fabricContainer.appendChild(originCanvas)

            const fabricCanvas = new fabric.Canvas(originCanvas.id, {
                width: videoTrack?._videoWidth * localRatio.current,
                height: videoTrack?._videoHeight * localRatio.current,
            });

            fabricCanvas.enableRetinaScaling = false;
            fabricCanvas.selection = false;
            fabricCanvas.on('mouse:move',handlePointer)
            fabricCanvasRef.current = fabricCanvas
        }

    }, [videoTrack, videoTrack?._videoWidth, ref.current?.clientWidth, reArrangeStatus]);
    // }, [videoTrack?._videoWidth, ref.current?.clientWidth]);
    const handleResize = () => {
        if(ref.current?.clientWidth === 0)return
        if (!fabricCanvasRef.current) return;
        let screenSize;
        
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

        const windowIndex = findWindowContentIndex(windowInfo.contents, content.info.id);
        if (windowIndex < 0) return;
        const renderingViewer = document.querySelector(`.RenderingViewer`);
        const widthAdjustment = windowIndex === 0 ? 0 : 30;
        screenSize = {
            width: renderingViewer.clientWidth * windowInfo.ratio[windowIndex] - widthAdjustment,
            height: renderingViewer.clientHeight - 44,
        };

        updateCanvasTranslate(fabricCanvasRef.current, renderingSize, screenSize, null, true);
    };

    React.useEffect(() => {
        try {
            // 영상 stream 재생
            if(!storeAgoraUser[content.open_by.id]) return;
            const remoteTrack = storeAgoraUser[content.open_by.id];
            let isMirror;
            if (remoteTrack && remoteTrack.videoTrack) {
                // setVideoTrack(remoteTrack.videoTrack);
                if(content.info.type !== 'screen_share' && content.open_by.id === currentUserID){
                    isMirror = true;
                }
                remoteTrack.videoTrack.play(`${content.info.type}_${content.open_by.id}`, {
                    fit: 'revert',
                    mirror: isMirror
                });
                if(space.status.is_screen_loading !== 'completed'){
                    dispatch(setScreenLoadingStatus('completed'));

                    //비동기적으로 들어오는 videoWidth, videoHeight정보를 받아오기위한 delay 
                    setTimeout(()=>{
                        setVideoTrack(remoteTrack.videoTrack);
                    },2000)

                }
                if (content.open_by.id === currentUserID) {
                    remoteTrack.videoTrack.on('track-ended', () => {
                        console.log('cam detected track-ended');
                        // 현재 윈도우 상에 content가 존재하는지 있다면 몇번 윈도우인지 확인
                        const windowContentIndex = findWindowContentIndex(
                            localWindowInfo.current.contents,
                            content.info.id,
                        );
                        dispatch(setIsCamera(false));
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
                    });
                }
            }
        } catch (e) {
            console.log(e);
        }
    }, [storeAgoraUser, videoTrack?._videoWidth]);
    React.useEffect(() => {
        try {
            console.log(`HISTORY camviewer, ${history.action}`);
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
        if (!fabricCanvasRef.current) return;
        fabricCanvasRef.current.off('mouse:down');
        fabricCanvasRef.current.off('mousemove');
    };

    const setToolEvent = (tool, canvas) => {
        try {
            if (!isControl) return;
            fabricCanvasRef.current.off('mouse:down');

            if (tool.type === types.SHAPE_TOOL) {
                fabricCanvasRef.current.on('mouse:down', handleAddShape);
            }

            if (tool.type === types.PEN_TOOL) {
                fabricCanvasRef.current.isDrawingMode = true;
                fabricCanvasRef.current.freeDrawingBrush = new fabric.PencilBrush(fabricCanvasRef.current);
                let brush = fabricCanvasRef.current.freeDrawingBrush;
                brush.color = tool.option.color.colorCode;
                brush.width = tool.option.weight * 4 + 5;
            }

        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };
    const handleAddShape = event => {
        if(!isControl)return
        const newX = event.absolutePointer.x / (videoTrack._videoWidth * localRatio.current);
        const newY = event.absolutePointer.y / (videoTrack._videoHeight * localRatio.current);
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
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        if (!videoTrack?._videoWidth || !videoTrack?._videoHeight) return;
        let x = event.absolutePointer.x / ((videoTrack._videoWidth * localRatio.current));
        let y = event.absolutePointer.y / (videoTrack._videoHeight * localRatio.current);
        const space_content_id = content.info.id;
        if(x < 0)x = 0
        if(y < 0)y = 0
        const pointerInfo = {
            user_id: currentUser.data.id,
            first_name: currentUser.data.first_name,
            last_name: currentUser.data.last_name,
            color: '#0000FF',
            coordinates: [x, y],
        };
        //포인터 위치 전송
        notifyPointer({ space_content_id, pointer: pointerInfo });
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
                                isArOn={true}
                                // isArOn={content?.option?.is_ar_on ? content?.option?.is_ar_on : false}
                            />
                        </div>
                    )}
            </div>
        </>
    );
};
export default CamViewer;