import * as React from 'react';
import '../../Style/Spaces.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import ToolBar from '../ToolBar/ToolBar';
import { v4 as uuid_v4 } from 'uuid';
import {
    notifyAddMarkup,
    notifyRemoveMarkup,
    notifyClearMarkups,
    notifyUpdateNavigation,
    notifyPointer,
} from '../../socket';
import {
    addContentMarkUps,
    updateContentMarkUps,
    resetContentMarkUps,
    removeContentMarkUps,
    setSpaceToolBar,
    updateSpaceContentMarkup,
    removeSpaceContentMarkup,
    cleanSpaceContentMarkup,
    setSpaceContentControlPan,
} from '../../../../actions';
import { ActionCreators } from 'redux-undo';
import {
    coordinateToPathRatio,
    pathToCoordinateRatio,
    colorCodeToColor,
    colorTypeToColor,
} from '../../../../utils/convertDrawValue';
import PageLoading from '../../../Common/ETC/PageLoading';
import FailedOpenContent from '../../../Common/ETC/FailedOpenContent';
import { isMobile } from 'react-device-detect';
import {
    calculatePresenterCoordSync,
    calculateAudienceCoordSync,
    getTargetScreenSize,
    updateCanvasTranslate,
    updateFabricSize,
    calculateScrollArea,
    setScrollPosition,
    calculateAreaOfInterestAdjustment,
    checkDeviceScreenLimit,
    calculateFitRatio,
} from '../../../../utils/coord_sync';
import { findWindowContentIndex } from '../../../../utils/getWindowInfo';
import { debounce } from 'lodash';
import { useCaptureContent } from '../../../../utils/CustomHooks/useCaptureContent';

const CONTENT_TAB_HEIGHT = 44;
const RESIZE_PANEL_WIDTH = 16;

const ImageViewer = props => {
    const {
        content,
        isControl,
        isQuickCapture,
        setIsQuickCapture,
        currentUserID,
        isNoteCapture,
        setNotificationStatus,
        notificationStatus,
        isActivated,
        isDisabledSplitContent,
        pointers,
        isResizing,
    } = props;
    const dispatch = useDispatch();

    const contentMarkups = useSelector(state => state.content_markups);
    const toolbar = useSelector(state => state.space.toolbar);
    const spaceAttendees = useSelector(state => state.space.attendees);
    const reArrangeStatus = useSelector(state => state.space.rearrange_status);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const currentUser = useSelector(state => state.current_user);

    const isEventControl = React.useRef(false);
    const imageRef = React.useRef();
    const fabricObject = React.useRef();
    const originImage = React.useRef();
    const isActivatedRef = React.useRef();

    const isScroll = React.useRef(true);
    const [isLoading, setIsLoading] = React.useState(false);
    const [isFailed, setIsFailed] = React.useState(false);
    const [textSubToolOption, setTextSubToolOption] = React.useState({
        isView: false,
        object: null,
    });
    const [activeFabricObject, setActiveFabricObject] = React.useState(null);
    const [isZoomPlusDisable, setIsZoomPlusDisable] = React.useState(false);
    let isDrag = false;
    let isRendering = React.useRef(false);
    const bufferSendRate = 500; //0.5sec
    const laserBuffer = React.useRef({});
    const laser = React.useRef([]);
    const lastPoint = React.useRef([]);
    const localZoom = React.useRef(1.0);
    const localPan = React.useRef({});
    const coordSyncRatio = React.useRef({});

    // stateRef to use in event handler
    const reArrangeStatusRef = React.useRef(reArrangeStatus);
    const windowInfoRef = React.useRef({});
    const contentRef = React.useRef({});

    const [zoomDisplay, setZoomDisplay] = React.useState(0);

    const [pointerPositions, setPointerPositions] = React.useState({});

    let pos = React.useRef({ top: 0, left: 0, x: 0, y: 0 });

    const getRenderingSize = React.useCallback(({imageSize,zoom}) => {
        if (!originImage.current) return;
        return {
            height:imageSize.height * zoom,
            width:imageSize.width * zoom,
        };
    }, [originImage.current]);



    const getScreenSize = React.useCallback((contentId) => {
        if (!originImage.current) return;

        let windowIndex = findWindowContentIndex(
            windowInfo.contents,
            contentId,
        );
        
        const windowRatio = windowInfo.ratio[windowIndex] ? windowInfo.ratio[windowIndex] : 1;
        const renderingViewer = document.querySelector(`.RenderingViewer`);
        const widthAdjustment = windowIndex === 0 ? 0 : RESIZE_PANEL_WIDTH;

        return {
            width: renderingViewer.clientWidth * windowRatio - widthAdjustment,
            height:renderingViewer.clientHeight - CONTENT_TAB_HEIGHT,
        };
    }, [originImage.current, windowInfo]);

    const debouncedCanvasTranslate = debounce(() => {
        if(isActivatedRef.current){
            sendPan();
            updateLayout();
        }
 
    }, 300);

    React.useEffect(() => {
        isActivatedRef.current = isActivated;
        if (originImage.current && isActivated) {
            updateLayout();
        }
    }, [isActivated, originImage.current]);

    React.useEffect(() => {
        windowInfoRef.current = windowInfo;
    }, [windowInfo]);

    React.useEffect(() => {
        contentRef.current = content;
    }, [content]);

    React.useEffect(() => {
        if (isResizing) {
            imageRef.current.style.overflow = 'hidden';
        } else {
            imageRef.current.style.overflow = 'auto';
        }
    }, [isResizing]);

    //image가 열렸을 때 initialize image
    React.useEffect(() => {
        //1.page scroll 생성 및 총 page 정보 가져오기
        initFabric();
        isEventControl.current = isControl;
        return () => {
            clearIntervals();
        };
    }, [content?.info.id]);

    React.useEffect(() => {
        window.addEventListener('resize', debouncedCanvasTranslate);

        return () => {
            window.removeEventListener('resize', debouncedCanvasTranslate);
        };
    }, []);

    // React.useEffect(() => {
    //     window.screen.orientation.onchange = handleResize

    //    return()=> {
    //     window.screen.orientation.onchange = null
    //    }
    // }, []);

    React.useEffect(() => {
        isEventControl.current = isControl;
        if (fabricObject && fabricObject.current) fabricObject.current.discardActiveObject();
        setTextSubToolOption({
            isView: false,
            object: null,
        });
        setActiveFabricObject(null);
        dispatch(resetContentMarkUps());
        for (let markup of content.markups) {
            dispatch(updateContentMarkUps(markup));
        }
        dispatch(ActionCreators.clearHistory());
    }, [isControl]);

    React.useEffect(() => {
        if (textSubToolOption === null || textSubToolOption.object === null || activeFabricObject)
            return;
        try {
            if (toolbar.type === types.TEXT_TOOL) {
                if (
                    textSubToolOption.object.fill !== toolbar.option.color.colorCode ||
                    textSubToolOption.object.textAlign !== toolbar.option.align
                ) {
                    textSubToolOption.object.set({
                        fill: toolbar.option.color.colorCode,
                        textAlign: toolbar.option.align,
                    });
                    fabricObject.current.renderAll();
                    handleObjectTransform({ target: textSubToolOption.object });
                }
            }
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [toolbar.option]);

    React.useEffect(() => {
        // if (!originImage.current || reArrangeStatus !== 'completed') return;
        // if(!windowInfo?.ratio) return

        // console.log(`applying window resize for content: ${content.info.title}->${JSON.stringify(windowInfo.ratio)}`);
        // /*윈도우의 비율이 변경됨
        //  -줌을 다시 맞춰야함
        //  -윈도우 사이즈가 바뀐다고 관심영역이 변경되는것은 아님 -> sync ratio는 변경 안됨
        // */

        // //현재 컨텐트에 해당되는 윈도우 사이즈 구하기
        // const windowIndex = findWindowContentIndex(windowInfo.contents, content.info.id);
        // if (windowIndex < 0) return;

        // const renderingViewer = document.querySelector(`.RenderingViewer`);

        // //  width는 screen2 일때 resize bar 너비 만큼 조절
        // // height top tab 높이 만큼 조절
        // const screenSize = {
        //     width: renderingViewer.clientWidth * windowInfo.ratio[windowIndex] - 30,
        //     height: renderingViewer.clientHeight - 44,
        // };

        //  //새로운 줌배율 계산
        //  let syncData = calculateAudienceCoordSync(
        //     screenSize,
        //     // screenSize,
        //     { width: originImage.current.width, height: originImage.current.height },
        //     content.control.sync_ratio,
        // );

        // //줌배율 반영
        // applyZoom(syncData.zoom);

        // // dom 핸들링으로 인한 임시 딜레이
        // setTimeout(() => {
        //     setScrollPosition(imageRef.current, syncData);
        // }, 10);
        handleResize();
    }, [windowInfo.ratio]);

    //control 동기화
    React.useEffect(() => {
        if (
            content.is_follow == false ||
            isControl ||
            !fabricObject.current ||
            !originImage.current
        )
            return;

        const width = originImage.current.width;
        const height = originImage.current.height;

        const tscreen = getTargetScreenSize(content.info.id);

        let syncData = calculateAudienceCoordSync(
            getTargetScreenSize(content.info.id),
            { width, height },
            content.control.sync_ratio,
        );

        //apply zoom
        handleZoom(syncData.zoom);

        //mobile device limit adjust logic
        if (isMobile && syncData.zoom != localZoom.current) {
            const data = calculatePresenterCoordSync(
                getTargetScreenSize(content.info.id),
                { width: width * localZoom.current, height: height * localZoom.current },
                { left: localPan.current.left, top: localPan.current.top },
            );
            let diffTop =
                imageRef.current.scrollTop * (data.height - content.control.sync_ratio.height);
            let diffLeft =
                imageRef.current.scrollLeft * (data.width - content.control.sync_ratio.width);
            syncData.top = syncData.top * (localZoom.current / syncData.zoom) - diffTop;
            syncData.left = syncData.left * (localZoom.current / syncData.zoom) - diffLeft;
        }

        // apply scroll related data
        applyScroll(syncData);
    }, [content.control.sync_ratio]);

    //image가 activate 되었을때
    React.useEffect(() => {
        reArrangeStatusRef.current = reArrangeStatus;
        if (isFailed) return;
        if (!fabricObject.current || !originImage.current || !toolbar.type) return;

        if (isActivated) {
            if (isControl) {
                //1. default toolbar 설정
                dispatch(
                    setSpaceToolBar({
                        type: types.WAND_TOOL,
                        option: null,
                    }),
                );
            }

            //re-adjust scroll, when pdf is initialized in background
            if (imageRef.current.clientTop != localPan.current.top) {
                setScrollPosition(imageRef.current, localPan.current);
            }

            dispatch(resetContentMarkUps());
            for (let markup of content.markups) {
                dispatch(updateContentMarkUps(markup));
            }
            dispatch(ActionCreators.clearHistory());

            if (isControl) {
                setToolEvent({ type: types.WAND_TOOL }, fabricObject.current);
            }
        } else {
            clearIntervals();
        }
    }, [reArrangeStatus, isActivated]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
        if (!fabricObject.current || !toolbar.type) return;
        //1.event handler
        setToolEvent(toolbar, fabricObject.current);
    }, [toolbar]);

    React.useEffect(() => {
        if (!fabricObject.current || !originImage.current) return;

        drawPointer(pointers);
    }, [pointers]);

    //markup 변경이 일어났을때
    React.useEffect(() => {
        if (isControl || !fabricObject.current || !content.markups || !originImage.current) return;
        fabricObject.current.off('object:added');
        fabricObject.current.off('object:removed');

        if (content.markups.length === 0) {
            cleanObject();
        } else {
            const markups = fabricObject.current
                .getObjects()
                .filter(element => element.temporary !== false);

            for (let markup of markups) {
                let data = content.markups.find(element => element.id === markup.id);
                if (!data) {
                    removeObject(markup.id);
                }
            }

            for (let markup of content.markups) {
                addObject(fabricObject.current, markup);
            }
        }

        fabricObject.current.on('object:added', handleAddedObject);
        fabricObject.current.on('object:removed', handleRemoveObject);
    }, [content.markups]);

    React.useEffect(() => {
        if (!fabricObject.current) return;
        if (isControl) {
            setToolEvent({ type: types.WAND_TOOL }, fabricObject.current);
            dispatch(
                setSpaceToolBar({
                    type: types.WAND_TOOL,
                    option: null,
                }),
            );
        } else {
            eventOff();
        }
    }, [isControl]);

    //laser 변경이 일어났을때
    React.useEffect(() => {
        if (isControl || !content.temp_data || !content.temp_data.laser) return;
        lastPoint.current = [];
        drawLaser(content.temp_data.laser.data);
    }, [content.temp_data && content.temp_data.laser]);

    useCaptureContent({
        content,
        isQuickCapture,
        isNoteCapture,
        contentElement: imageRef.current,
        notificationStatus,
        setNotificationStatus,
        setIsQuickCapture,
    });

    //     if (
    //         capturedContentId === content.info.id &&
    //         (isQuickCapture || isNoteCapture) &&
    //         originImage.current
    //     ) {
    //         html2canvas(imageRef.current, {
    //             onclone: function (clonedDoc) {
    //                 if (isQuickCapture) return;
    //                 const clonedViewer = clonedDoc.getElementById(
    //                     `${content.info.type}_${content.info.id}`,
    //                 );
    //                 clonedViewer.style.display = 'flex';
    //                 clonedViewer.style.position = 'absolute';
    //                 clonedViewer.style.zIndex = '-9999';
    //                 clonedViewer.style.height = '100%';
    //                 clonedViewer.style.width = '100%';
    //             },
    //         }).then(function (canvas) {
    //             canvas.toBlob(async function (blob) {
    //                 const info = {
    //                     companyID: spaceInfo.company_id,
    //                     privacyLevel: spaceInfo.privacy_level,
    //                     userId: currentUserID,
    //                     originalTitle: content.info.title,
    //                     spaceGroup: spaceInfo.space_group,
    //                 };
    //                 const file = {
    //                     size: blob.size,
    //                     type: isQuickCapture ? 'quick_capture' : 'note',
    //                     blob,
    //                 };

    //                 try {
    //                     if (isQuickCapture) {
    //                         const result = await captureUploader(info, file, {
    //                             data: notificationStatus,
    //                             set: setNotificationStatus,
    //                         });
    //                         if (result.success) {
    //                             notifyOpenContent(targetWindow, result.contentId);
    //                             setIsQuickCapture(false);
    //                         }
    //                     }

    //                     if (isNoteCapture) {
    //                         dispatch(
    //                             updateSpaceTempNote({
    //                                 contentId: content.info.id,
    //                                 file: blob,
    //                             }),
    //                         );
    //                     }
    //                 } catch (error) {
    //                     if (isQuickCapture) content = 'Quick Capture';
    //                     if (isNoteCapture) content = 'Note';
    //                 }
    //             });
    //         });
    //     }
    // }, [isQuickCapture, isNoteCapture]);

    // fabric canvas render
    const initFabric = async () => {
        if (!imageRef || !imageRef.current) return;
        setIsLoading(true);
        if (document.getElementById('image-' + content.info.id)) {
            document.getElementById('image-' + content.info.id).remove();
        }

        let scrollDiv = document.createElement('div');
        scrollDiv.className = `ScrollFrame`;
        scrollDiv.id = `scroll-${content.info.id}`;
        imageRef.current.appendChild(scrollDiv);

        let div = document.createElement('div');
        div.className = `image-canvas`;
        div.id = 'image-' + content.info.id;
        div.style.position = 'absolute';
        imageRef.current.appendChild(div);

        const originCanvas = document.createElement('canvas');
        originCanvas.id = 'image-' + content.info.id + '-canvas';
        div.appendChild(originCanvas);

        const canvas = new fabric.Canvas(originCanvas.id);
        //to prevent ipad white screen
        canvas.enableRetinaScaling = false;
        fabricObject.current = canvas;

        fabric.Image.fromURL(
            content.info.url,
            function (image, isError) {
                if (!isError) {
                    canvas.off('object:added');
                    image.set('selectable', false);
                    image.set('evented', false);
                    image.set('erasable', false);
                    image.set('temporary', false);

                    //element에 original size dataset 추가
                    div.dataset.originalWidth = image.width;
                    div.dataset.originalHeight = image.height;

                    //calcuate zoom ratio
                    let screenSize;
                    if (imageRef.current?.clientWidth && imageRef.current?.clientHeight) {
                        screenSize = {
                            width: imageRef.current.clientWidth,
                            height: imageRef.current.clientHeight,
                        };
                    } else {
                        screenSize = getTargetScreenSize(content.info.id);
                    }

                    //set zoom
                    localZoom.current = calculateFitRatio(types.FIT_SIZE, screenSize, {
                        width: image.width,
                        height: image.height,
                    });

                    setZoomDisplay(localZoom.current);

                    //set pan
                    localPan.current.top = 0;
                    localPan.current.left = 0;
                    localPan.current.right = 0;

                    //make scroll area
                    const scrollArea = calculateScrollArea(
                        image.width,
                        image.height,
                        localZoom.current,
                    );
                    scrollDiv.style.width = scrollArea.width;
                    scrollDiv.style.height = scrollArea.height;
                    scrollDiv.style.zIndex = 0;

                    originImage.current = {
                        width: image.width,
                        height: image.height,
                    };

                    // const renderingSize = {
                    //     width: image.width * localZoom.current,
                    //     height: image.height * localZoom.current,
                    // };
                    const renderingSize = getRenderingSize({imageSize:originImage.current,zoom:localZoom.current})

                    canvas.setWidth(renderingSize.width);
                    canvas.setHeight(renderingSize.height);
                    canvas.add(image);

                    // 순서대로 캔바스의 위치, 사이즈, 스크롤div의 레이아웃 조정
                    updateCanvasTranslate(div, renderingSize, screenSize, null, true);
                    updateFabricSize(fabricObject.current, renderingSize, localZoom.current);
                    updateScrollDiv(screenSize, renderingSize);
                    // updateLayout();

                    canvas.on('object:added', handleAddedObject);
                    canvas.on('object:removed', handleRemoveObject);
                    canvas.renderAll();

                    if (content.control.sync_ratio) {
                        const syncData = calculateAudienceCoordSync(
                            getTargetScreenSize(content.info.id),
                            { width: image.width, height: image.height },
                            content.control.sync_ratio,
                        );
                        applyZoom(syncData.zoom);
                        applyScroll(syncData);
                    } else {
                        // fabric canvas가 초기화 됐을때 contro.sync_ratio를 받아오기 위한 코드
                        if (isControl) {
                            sendPan();
                        }

                        applyZoom(localZoom.current);
                    }

                    syncMarkups(canvas);

                    if (isControl) {
                        dispatch(
                            setSpaceToolBar({
                                type: types.WAND_TOOL,
                                option: null,
                            }),
                        );
                        setToolEvent({ type: types.WAND_TOOL }, canvas);
                    }
                } else {
                    setIsFailed(true);
                }

                setIsLoading(false);
            },
            { crossOrigin: 'anonymous' },
        );
        canvas.renderAll();
    };

    const updateScrollDiv = (screenSize, renderingSize) => {
        const scrollDiv = document.getElementById(`scroll-${content.info.id}`);

        scrollDiv.style.width = renderingSize.width + 'px';
        scrollDiv.style.height = renderingSize.height + 'px';
        let transform = '';
        if (screenSize.width <= renderingSize.width) {
            scrollDiv.style.left = '0px';
            scrollDiv.style.marginLeft = '';
        } else {
            scrollDiv.style.left = '50%';
            scrollDiv.style.marginLeft = `-${renderingSize.width / 2}px`;
            // transform += 'translateX(-50%) ';
        }
        if (screenSize.height <= renderingSize.height) {
            scrollDiv.style.top = '0px';
            scrollDiv.style.marginTop = '';
        } else {
            scrollDiv.style.top = '50%';
            scrollDiv.style.marginTop = `-${renderingSize.height / 2}px`;
            // transform += 'translateY(-50%)';
        }

        scrollDiv.style.transform = transform;
    };

    const updateLayout = () => {
        try {
            if (!isActivatedRef.current || !originImage.current) return;
            console.log(`content resize: ${content.info.title}`);

            let canvasDOM = document.getElementById('image-' + content.info.id);
            const renderingSize = getRenderingSize({imageSize:originImage.current,zoom:localZoom.current})
            const screenSize = getScreenSize(content.info.id);
            // const windowIndex = findWindowContentIndex(
            //     windowInfoRef.current.contents,
            //     content.info.id,
            // );
            // //return if content is not in window
            // if (windowIndex < 0) return;

            // const renderingViewer = document.querySelector(`.RenderingViewer`);
            // const widthAdjustment = windowIndex === 0 ? 0 : RESIZE_PANEL_WIDTH;

            // const screenSize = {
            //     width:
            //         renderingViewer.clientWidth * windowInfoRef.current.ratio[windowIndex] -
            //         widthAdjustment,
            //     height: renderingViewer.clientHeight - CONTENT_TAB_HEIGHT,
            // };

            // const renderingSize = {
            //     height: originImage.current.height * localZoom.current,
            //     width: originImage.current.width * localZoom.current,
            // };
        
            updateScrollDiv(screenSize,renderingSize);
 
            //update fabric size and translate
            updateCanvasTranslate(canvasDOM, renderingSize, screenSize, null, true);
        } catch (error) {
            console.log(error.message);
        }
    };

    const handleResize = () => {
        if (!originImage.current || reArrangeStatusRef.current !== 'completed') return;
        if (!windowInfoRef.current?.ratio) return;

        console.log(
            `applying window resize for content: ${contentRef.current.info.title}->${JSON.stringify(
                windowInfoRef.current.ratio,
            )}`,
        );
        /*윈도우의 비율이 변경됨
     -줌을 다시 맞춰야함
     -윈도우 사이즈가 바뀐다고 관심영역이 변경되는것은 아님 -> sync ratio는 변경 안됨
    */

        //현재 컨텐트에 해당되는 윈도우 사이즈 구하기
        // const windowIndex = findWindowContentIndex(
        //     windowInfoRef.current.contents,
        //     contentRef.current.info.id,
        // );
        // if (windowIndex < 0) return;

        // const renderingViewer = document.querySelector(`.RenderingViewer`);
                const screenSize = getScreenSize(content.info.id);
        //  width는 screen2 일때 resize bar 너비 만큼 조절
        // height top tab 높이 만큼 조절
        // const screenSize = {
        //     width: renderingViewer.clientWidth * windowInfoRef.current.ratio[windowIndex] - RESIZE_PANEL_WIDTH,
        //     height: renderingViewer.clientHeight - CONTENT_TAB_HEIGHT,
        // };

        //새로운 줌배율 계산
        let syncData = calculateAudienceCoordSync(
            screenSize,
            // screenSize,
            { width: originImage.current.width, height: originImage.current.height },
            contentRef.current.control.sync_ratio,
        );

        //줌배율 반영
        applyZoom(syncData.zoom);

        // dom 핸들링으로 인한 임시 딜레이
        setTimeout(() => {
            setScrollPosition(imageRef.current, syncData);
        }, 10);
    };

    function clearIntervals() {
        if (laserBuffer.current.sendIntervalObject) {
            clearInterval(laserBuffer.current.sendIntervalObject);
            laserBuffer.current.sendIntervalObject = null;
        }
    }

    const syncMarkups = canvas => {
        canvas.off('object:added');
        canvas.off('object:removed');
        dispatch(resetContentMarkUps());
        if (content.markups && content.markups.length !== 0) {
            for (let element of content.markups) {
                dispatch(addContentMarkUps(element));
                addObject(canvas, element);
            }
        }
        dispatch(ActionCreators.clearHistory());
        canvas.on('object:added', handleAddedObject);
        canvas.on('object:removed', handleRemoveObject);
    };

    const setToolEvent = (tool, fCanvas) => {
        try {
            if (!isControl) return;
            if (tool.type !== types.TEXT_TOOL) {
                fCanvas.discardActiveObject();
                setTextSubToolOption({
                    ...textSubToolOption,
                    object: null,
                });
            }
            eventOff(fCanvas);

            document.getElementById(`scroll-${content.info.id}`).style.zIndex =
                tool.type === types.HAND_TOOL ? 2 : 0;

            //포인터
            fCanvas.on('mouse:move', handlePointer);

            if (tool.type === types.WAND_TOOL) {
                fCanvas.defaultCursor = 'crosshair';
                fCanvas.selection = false;
                fCanvas.on('mouse:up', handleLaserEnd);
                fCanvas.on('mouse:down', handleLaserStart);
                fCanvas.on('mouse:move', handleLaser);
            } else {
                fCanvas.on('object:added', handleAddedObject);
                fCanvas.on('object:removed', handleRemoveObject);
            }

            if (tool.type === types.HAND_TOOL) {
                fCanvas.discardActiveObject();
                document.getElementById(`scroll-${content.info.id}`).onmousedown = handleMouseDown;
                document.getElementById(`scroll-${content.info.id}`).ontouchstart = handleMouseDown;
            }

            if (tool.type === types.PEN_TOOL) {
                fCanvas.isDrawingMode = true;
                fCanvas.freeDrawingBrush = new fabric.PencilBrush(fCanvas);
                let brush = fCanvas.freeDrawingBrush;
                brush.color = tool.option.color.colorCode;
                brush.width = tool.option.weight * 4 + 5;
            }

            if (tool.type === types.HIGHLIGHT_TOOL) {
                fCanvas.isDrawingMode = true;
                fCanvas.freeDrawingBrush = new fabric.PencilBrush(fCanvas);
                let brush = fCanvas.freeDrawingBrush;
                brush.color = tool.option.color.colorACode;
                brush.width = tool.option.weight * 4 + 15;
            }

            if (tool.type === types.TEXT_TOOL) {
                fCanvas.off('object:added');
                fCanvas.off('object:removed');
                fCanvas.getObjects().forEach(function (o) {
                    if (o.type === types.TEXT_TOOL) {
                        o.set({
                            defaultCursor: 'move',
                            selectable: true,
                        });
                        fCanvas.renderAll(fCanvas);
                    }
                });

                fCanvas.on('mouse:up', handleAddText);
            }

            if (tool.type === types.ERASER_TOOL) {
                fCanvas.freeDrawingBrush = new fabric.EraserBrush(fCanvas);
                fCanvas.freeDrawingBrush.width = 5;
                fCanvas.isDrawingMode = true;
                fCanvas.freeDrawingBrush.globalCompositeOperation = 'destination-out';
                fCanvas.on('erasing:end', ({ targets, drawables }) => {
                    let removeMarkupIds = [];
                    for (const obj of targets) {
                        fCanvas.remove(obj);
                        removeMarkupIds.push(obj.id);
                    }
                    dispatch(removeContentMarkUps(removeMarkupIds));
                });
            }
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const renderingManager = object => {
        if (object.data && !isRendering.current) {
            drawLaser(object.data);
        } else {
            console.log('currently something is rendering, skipping it');
        }
    };

    const initLaserBuffer = (contentID, type) => {
        laserBuffer.current = {};

        //init
        laserBuffer.current.data = [];
        laserBuffer.current.lastPoint = null;

        //set additional info
        if (contentID && type) {
            laserBuffer.current.space_content_id = contentID;
            laserBuffer.current.type = type;
        }
    };

    const setLaserBufferData = data => {
        if (data) {
            if (!laserBuffer.current.data) {
                laserBuffer.current.data = [];
            }

            data.map(point => {
                laserBuffer.current.data.push(point);
            });
        } else {
            laserBuffer.current.data = [];
        }
    };

    const sendLaserBuffer = () => {
        if (laserBuffer.current.data.length > 1) {
            const { lastPoint, sendIntervalObject, ...sendData } = laserBuffer.current;

            console.log(`${sendData.data.length} points sent`);

            //send data
            notifyAddMarkup({ ...sendData, data: { points: sendData.data } });

            //clear sent window buffer
            setLaserBufferData();
        }
    };

    const startLaserBufferSender = (contentID, type) => {
        laserBuffer.current.sendIntervalObject = null;
        initLaserBuffer(contentID, type);

        //repeat interval init
        laserBuffer.current.sendIntervalObject = setInterval(() => {
            sendLaserBuffer();
        }, bufferSendRate);
    };

    const quitLaserBufferSender = () => {
        //send not sent data
        if (laserBuffer.current.sendIntervalObject && laserBuffer.current.data) {
            sendLaserBuffer();
        }
        clearInterval(laserBuffer.current.sendIntervalObject);
        laserBuffer.current.sendIntervalObject = null;

        initLaserBuffer();
        console.log('clear buffer');
    };

    const historyMarkups = () => {
        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());
        if (fabricObject.current !== null) fabricObject.current.discardActiveObject();
        delete window.laser;
        delete window.lastPoint;
    };

    //eventOff
    const eventOff = () => {
        if (!fabricObject.current) return;
        fabricObject.current.defaultCursor = 'default';
        fabricObject.current.off('mouse:up');
        fabricObject.current.off('mouse:down');
        fabricObject.current.off('mouse:move');
        fabricObject.current.off('erasing:end');
        fabricObject.current.off('object:added');
        fabricObject.current.off('object:removed');
        //fabricObject.current.off('touch:gesture')
        fabricObject.current.requestRenderAll();
        fabricObject.current.isDrawingMode = false;
        fabricObject.current.selection = false;
        fabricObject.current.getObjects().forEach(function (o) {
            o.set({
                defaultCursor: 'default',
                selectable: false,
            });
        });
    };

    //object 등록 event
    const handleAddedObject = e => {
        e.target.set({
            id: uuid_v4(),
            type: toolbar.type,
            selectable: false,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            absolutePositioned: true,
        });

        fabricObject.current.renderAll();

        let markup_data = eventConvertData(e);
        dispatch(updateSpaceContentMarkup(markup_data));
        if (toolbar.type === types.TEXT_TOOL) return;
        notifyAddMarkup(markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    const searchObject = id => {
        for (let o of fabricObject.current.getObjects()) {
            if (o.temporary !== false && o.id === id) {
                return o;
            }
        }
    };

    /**local object add function */
    const handleObjectTransform = e => {
        let target = e.target;
        if (!target.text) return;
        if (!searchObject(target.id)) return;

        let markup_data = {
            space_content_id: content.info.id,
            id: target.id,
            type: toolbar.type,
            attribute: {
                color: colorCodeToColor(target.fill).type,
                align: target.textAlign,
            },
            data: {
                x: target.left / originImage.current.width,
                y: target.top / originImage.current.height,
                text: target.text.split('\n'),
                pt: target.fontSize * target.scaleX,
            },
        };
        notifyAddMarkup({ ...markup_data, type: target.type });
        dispatch(updateContentMarkUps(markup_data));
        dispatch(updateSpaceContentMarkup(markup_data));
    };

    /** text transform control ui mapping */
    const renderObjectConrol = object => {
        object.controls.tr = new fabric.Control({
            x: object.controls.tr.x,
            y: object.controls.tr.y,
            mouseUpHandler: deleteObject,
            render: renderDeleteIcon,
            cornerSize: 32,
            cursorStyle: 'pointer',
            lockRotation: true,
        });

        object.controls.br = new fabric.Control({
            ...object.controls.br,
            border: '2px',
            render: renderScaleIcon,
            cornerSize: 32,
        });

        object.setControlsVisibility({
            tl: false, //top-left
            mt: false, // middle-top
            tr: true,
            ml: false, //middle-left
            mr: false, //middle-right
            bl: false, // bottom-left
            mb: false, //middle-bottom
            br: true, //bottom-right
            mtr: false,
        });
    };

    function renderScaleIcon(ctx, left, top, styleOverride, fabricObject) {
        let img = document.createElement('img');
        img.src = '/icon/Scale.png';
        let size = this.cornerSize;
        ctx.save();
        ctx.translate(left, top);
        ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.restore();
    }

    function renderDeleteIcon(ctx, left, top, styleOverride, fabricObject) {
        let img = document.createElement('img');
        img.src = '/icon/DeleteRound.png';
        let size = this.cornerSize;
        ctx.save();
        ctx.translate(left, top);
        ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.restore();
    }

    function deleteObject(eventData, transform) {
        const target = transform.target;
        target.off('mouseup');
        handleRemoveObject({ target: target });
        removeObject(target.id);
    }

    const handleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            space_content_id: content.info.id,
            id: e.target.id,
            type: types.ERASER_TOOL,
            attribute: null,
            data: null,
        };
        dispatch(removeSpaceContentMarkup({ space_content_id: content.info.id, id: e.target.id }));
        notifyRemoveMarkup(markup_data);
        if (e.target.type === 'text' && e.target.text) {
            setTextSubToolOption({
                ...textSubToolOption,
                object: null,
            });
        }
    };

    const eventConvertData = e => {
        if (!colorCodeToColor(e.target.stroke) || !colorCodeToColor(e.target.stroke).type) return;
        let result = null;
        if (e.target.type === types.PEN_TOOL) {
            result = {
                space_content_id: content.info.id,
                id: e.target.id,
                type: toolbar.type,
                attribute: {
                    weight: (e.target.strokeWidth - 5) / 4,
                    color: colorCodeToColor(e.target.stroke).type,
                },
                data: {
                    points: pathToCoordinateRatio(
                        e.target.path,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                },
            };
        }
        if (e.target.type === types.HIGHLIGHT_TOOL) {
            result = {
                space_content_id: content.info.id,
                id: e.target.id,
                type: toolbar.type,
                attribute: {
                    weight: (e.target.strokeWidth - 15) / 4,
                    color: colorCodeToColor(e.target.stroke).type,
                },
                data: {
                    points: pathToCoordinateRatio(
                        e.target.path,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                },
            };
        }
        return result;
    };

    const drawPointer = pointers => {
        // 커서 렌더링 로직
        for (let i = 0; i < Object.keys(pointers).length; i++) {
            const userID = Object.keys(pointers)[i];
            const pointer = pointers[userID];

            //포인터 위치 변동 감지
            if (!pointerPositions[userID]) {
                //신규 포인터 드로잉

                //포인터 위치 저장
                setPointerPositions({ [userID]: pointers });
            } else {
                const oldPosition = JSON.stringify(pointerPositions[userID].coordinates);
                const newPosition = JSON.stringify(pointer.coordinates);
                if (oldPosition !== newPosition) {
                    // 위치변동 -> 포인터 이동
                }
            }
        }

        // 커서를 렌더링하려면 캔버스를 다시 렌더링
        fabricObject.current.renderAll();
    };

    /**laser fade out 기능 개발중*/
    const drawLaserStart = (x, y) => {
        lastPoint.current = [];
        laser.current = [];
        laser.current.push(x);
        laser.current.push(y);
    };

    const drawLaser = pathArray => {
        try {
            if (!fabricObject.current) return;

            if (!laser.current) laser.current = [];
            laser.current = pathArray;

            if (laser.current.length >= 2) {
                isRendering.current = true;
                fabricObject.current.off('object:added');
                fabricObject.current.off('object:removed');
                let arrPoint = lastPoint.current.concat(laser.current);

                let path = null;

                path = new fabric.Path(
                    coordinateToPathRatio(
                        arrPoint,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                    {
                        id: uuid_v4(),
                        type: types.WAND_TOOL,
                        strokeWidth: 5,
                        stroke: 'red',
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        temporary: true,
                    },
                );
                fabricObject.current.add(path);
                path.animate('opacity', '0', {
                    duration: 200,
                    onChange: fabricObject.current.renderAll.bind(fabricObject.current),
                    onComplete: function () {
                        fabricObject.current.off('object:added');
                        fabricObject.current.off('object:removed');
                        if (path.temporary === true) fabricObject.current.remove(path);
                        fabricObject.current.on('object:added', handleAddedObject);
                        fabricObject.current.on('object:removed', handleRemoveObject);
                        isRendering.current = false;
                    },
                });
                fabricObject.current.renderAll();

                lastPoint.current = [
                    laser.current[laser.current.length - 2],
                    laser.current[laser.current.length - 1],
                ];

                laser.current = [];
                isRendering.current = false;
                fabricObject.current.on('object:added', handleAddedObject);
                fabricObject.current.on('object:removed', handleRemoveObject);
            }
        } catch (error) {
            isRendering.current = false;
            console.log(error.message);
        }
    };

    const drawLaserEnd = () => {
        lastPoint.current = [];
        laser.current = [];
    };

    const handleLaserStart = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        isDrag = true;

        const x = event.absolutePointer.x / originImage.current.width;
        const y = event.absolutePointer.y / originImage.current.height;

        drawLaserStart(x, y);

        startLaserBufferSender(content.info.id, types.POINTING_TOOL);
    };

    const handlePointer = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        if (!isActivatedRef.current) return;
        const x = event.absolutePointer.x / originImage.current.width;
        const y = event.absolutePointer.y / originImage.current.height;
        const space_content_id = content.info.id;
        const pointerColor = spaceAttendees[currentUserID].info.border_color;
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

    const handleLaser = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        if (!isDrag) return;

        const x = event.absolutePointer.x / originImage.current.width;
        const y = event.absolutePointer.y / originImage.current.height;

        renderingManager({ data: [x, y] });

        setLaserBufferData([x, y]);
    };

    const handleLaserEnd = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        isDrag = false;

        drawLaserEnd();

        quitLaserBufferSender();
    };
    /** end laser fade out 기능 개발중 */

    const handleTextTransform = event => {
        setTextSubToolOption({
            ...textSubToolOption,
            isView: true,
            object: event.target,
        });
    };

    const handleAddText = event => {
        if (event.target && event.target.type !== 'text') return;
        if (event.target !== null) {
            handleObjectTransform(event);
            handleTextTransform(event);
            return;
        }
        let target = new fabric.IText('', {
            id: uuid_v4(),
            type: toolbar.type,
            selectable: true,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            left: event.absolutePointer.x,
            top: event.absolutePointer.y,
            fill: toolbar.option.color.colorCode,
            borderColor: '#ffffff',
            textAlign: toolbar.option.align,
            editingBorderColor: '#ffffff',
            fontFamily: 'Noto Sans',
            lockScalingFlip: true,
            temporary: true,
            erasable: false,
            lockRotation: true,
        });

        renderObjectConrol(target);
        fabricObject.current.add(target);
        fabricObject.current.setActiveObject(target);
        target.enterEditing();
        setActiveFabricObject(fabricObject.current.getActiveObject());

        target.on('editing:exited', () => {
            if (target.text !== '' && target.text !== null) {
                let markup_data = {
                    space_content_id: content.info.id,
                    id: target.id,
                    type: toolbar.type,
                    attribute: {
                        color: colorCodeToColor(target.fill).type,
                        align: target.textAlign,
                    },
                    data: {
                        x: target.left / originImage.current.width,
                        y: target.top / originImage.current.height,
                        text: target.text.split('\n'),
                        pt: target.fontSize * target.scaleX,
                    },
                };

                if (isEventControl.current) {
                    notifyAddMarkup(markup_data);
                    dispatch(addContentMarkUps(markup_data));
                    dispatch(updateSpaceContentMarkup(markup_data));
                } else {
                    fabricObject.current.remove(target);
                }
            } else {
                fabricObject.current.remove(target);
            }
            fabricObject.current.renderAll();
            setActiveFabricObject(null);
        });
    };
    /**End local object add function */

    /** remote object control */
    const addObject = (canvas, markup) => {
        let object = null;
        canvas.getObjects().forEach(function (o) {
            if (o.id === markup.id) {
                canvas.remove(o);
            }
        });

        if (object === null) {
            if (markup.type === types.WAND_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(
                        markup.data.points,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                    {
                        id: markup.id,
                        type: markup.type,
                        strokeWidth: 5,
                        stroke: 'red',
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        selectable: false,
                        temporary: true,
                        lockRotation: true,
                    },
                );
                object.animate('opacity', '0', {
                    duration: 1000,
                    onChange: canvas.renderAll.bind(canvas),
                    onComplete: function () {
                        canvas.remove(object);
                    },
                });
            }

            if (markup.type === types.PEN_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(
                        markup.data.points,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                    {
                        id: markup.id,
                        type: markup.type,
                        strokeWidth: markup.attribute.weight * 4 + 5,
                        stroke: colorTypeToColor(markup.attribute.color).colorCode,
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        selectable: false,
                        temporary: true,
                        lockRotation: true,
                    },
                );
            }

            if (markup.type === types.HIGHLIGHT_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(
                        markup.data.points,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                    {
                        id: markup.id,
                        type: markup.type,
                        strokeWidth: markup.attribute.weight * 4 + 15,
                        stroke: colorTypeToColor(markup.attribute.color).colorACode,
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        selectable: false,
                        temporary: true,
                        lockRotation: true,
                    },
                );
            }

            if (markup.type === types.TEXT_TOOL) {
                object = new fabric.Text(markup.data.text.join('\n'), {
                    id: markup.id,
                    type: markup.type,
                    fill: colorTypeToColor(markup.attribute.color)?.colorCode,
                    top: markup.data.y * originImage.current.height,
                    left: markup.data.x * originImage.current.width,
                    borderColor: '#ffffff',
                    textAlign: markup.attribute.align,
                    lockScalingFlip: true,
                    selectable: isControl,
                    fontFamily: 'Noto Sans',
                    temporary: true,
                    erasable: false,
                    lockRotation: true,
                });
                renderObjectConrol(object);
            }
            canvas.add(object);
        }

        object.setCoords();

        object.set({
            scaleX: !markup.data.pt ? 1 : markup.data.pt / 40,
        });

        object.set({
            scaleY: !markup.data.pt ? 1 : markup.data.pt / 40,
        });

        if (isControl && toolbar.type === types.TEXT_TOOL) {
            if (markup.type !== types.TEXT_TOOL) return;
            object.set('selectable', true);
            renderObjectConrol(object);
            canvas.setActiveObject(object);
            canvas.renderAll();
        } else {
            canvas.renderAll();
        }
        canvas.discardActiveObject();
    };

    const removeObject = id => {
        fabricObject.current.getObjects().forEach(function (o) {
            if (o.temporary !== false && o.id === id) {
                fabricObject.current.remove(o);
                fabricObject.current.renderAll();
            }
        });
    };
    /** remote object control */

    /** undo, redo, clean */
    const cleanObject = () => {
        try {
            fabricObject.current.getObjects().forEach(function (o) {
                if (o.temporary === false) return;
                fabricObject.current.remove(o);
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const objectCompareProcess = (sourceArray, targetArray) => {
        fabricObject.current.off('object:added');
        fabricObject.current.off('object:removed');
        fabricObject.current.discardActiveObject();
        if (
            (sourceArray.length === 0 && sourceArray.length < targetArray.length) ||
            sourceArray.length < targetArray.length
        ) {
            const removeArray = targetArray.filter(x => !sourceArray.includes(x));
            for (let element of removeArray) {
                notifyAddMarkup(element);
                addObject(fabricObject.current, element);
                dispatch(updateSpaceContentMarkup(element));
            }
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            for (let element of removeArray) {
                notifyRemoveMarkup({
                    ...element,
                    type: types.ERASER_TOOL,
                });
                removeObject(element.id);
                dispatch(
                    removeSpaceContentMarkup({ space_content_id: content.info.id, id: element.id }),
                );
            }
        } else if (sourceArray.length === targetArray.length) {
            for (let element of targetArray) {
                let event = types.MARKUP_LINE;
                if (element.type === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                notifyAddMarkup(element);
                addObject(fabricObject.current, element);
                dispatch(updateSpaceContentMarkup(element));
            }
        }
        fabricObject.current.on('object:added', handleAddedObject);
        fabricObject.current.on('object:removed', handleRemoveObject);
        fabricObject.current.renderAll();
    };

    const handleUndo = () => {
        dispatch(ActionCreators.undo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const PastMarkups = contentMarkups.past[contentMarkups.past.length - 1].content_markups;
        objectCompareProcess(PresentMarkups, PastMarkups, types.UNDO_TOOL);
        fabricObject.current.discardActiveObject();
    };

    const handleRedo = () => {
        dispatch(ActionCreators.redo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const FutureMarkups = contentMarkups.future[0].content_markups;
        objectCompareProcess(PresentMarkups, FutureMarkups, types.REDO_TOOL);
    };

    const handleReset = () => {
        cleanObject();
        dispatch(cleanSpaceContentMarkup(content.info.id));
        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());
        notifyClearMarkups({
            space_content_id: content.info.id,
            id: null,
            type: types.CLEAN_TOOL,
            attribute: null,
            data: null,
        });
    };
    /** End undo, redo, clean */

    //zoom option 변경
    const handleZoom = (targetZoom, isFit) => {
        if (targetZoom === localZoom.current) return;
        if (targetZoom > 4 && isControl) targetZoom = 4;
        setIsZoomPlusDisable(false);

        let screenSize;
        if (imageRef.current.clientWidth && imageRef.current.clientHeight) {
            screenSize = {
                width: imageRef.current.clientWidth,
                height: imageRef.current.clientHeight,
            };
        } else {
            screenSize = getTargetScreenSize(content.info.id);
        }

        if (isFit) {
            targetZoom = calculateFitRatio(types.FIT_SIZE, screenSize, {
                width: originImage.current.width,
                height: originImage.current.height,
            });
        }

        if (!isScroll.current) {
            isScroll.current = true;
        }
        const renderingSize = getRenderingSize({imageSize:originImage.current,zoom:targetZoom})
        
        // const newRenderingSize = {
        //     width: originImage.current.width * targetZoom,
        //     height: originImage.current.height * targetZoom,
        // };

        // control이 있는 사용자만 최대줌 값을 400%로 제한한다.
        // 즉 control이 있는 사람의 줌값이 400%라 해도 다른 사용자들의 줌값은 400%가 넘을수도 있다
        if (checkDeviceScreenLimit(renderingSize) && isActivated && isControl) {
            setNotificationStatus({
                success: false,
                open: true,
                text: 'The maximum zoom size has been exceeded.',
            });
            setIsZoomPlusDisable(true);
            return;
        }

        //calculate original AOI center
        const panAdjustment = calculateAreaOfInterestAdjustment(
            screenSize,
            { top: imageRef.current.scrollTop, left: imageRef.current.scrollLeft },
            localZoom.current,
            targetZoom,
        );

        //prevent sending duplicated scroll data
        isScroll.current = false;
        applyZoom(targetZoom);

        //adjust scroll
        setScrollPosition(imageRef.current, panAdjustment);

        //update local pan data
        setLocalPan(panAdjustment);

        setNotificationStatus({
            ...notificationStatus,
            open: true,
            success: undefined,
            text: isFit ? 'Zoom to fit' : `${parseInt(targetZoom * 100)}%`,
            progress: null,
        });

        if (isControl) {
            sendPan();
        }
    };

    const applyZoom = targetZoom => {
        if (targetZoom === localZoom.current) return;
        // const renderingSize = {
        //     width: originImage.current.width * targetZoom,
        //     height: originImage.current.height * targetZoom,
        // };

        // if (checkDeviceScreenLimit(renderingSize) && isActivated) {
        //     setNotificationStatus({
        //         success: false,
        //         open: true,
        //         text: 'The maximum zoom size has been exceeded.',
        //     });
        //     return;
        // }

        try {
            //update local zoom value
            localZoom.current = targetZoom;
            setZoomDisplay(localZoom.current);

            // scroll area adjust
            updateContentSize();

            console.log(`zoom changed : ${content.info.title} ${localZoom.current}`);
        } catch (error) {
            console.log(error);
        }
    };

    const updateContentSize = () => {
        try {
            console.log(`content resize: ${content.info.title}`);
            let canvasDOM = document.getElementById('image-' + content.info.id);
            
            // const windowIndex = findWindowContentIndex(windowInfo.contents, content.info.id);
            // if (windowIndex < 0) return;

            // const renderingViewer = document.querySelector(`.RenderingViewer`);
            // const widthAdjustment = windowIndex === 0 ? 0 : RESIZE_PANEL_WIDTH;
            // const screenSize = {
            //     width:
            //         renderingViewer.clientWidth * windowInfo.ratio[windowIndex] - widthAdjustment,
            //     height: renderingViewer.clientHeight - CONTENT_TAB_HEIGHT,
            // };
            
            const screenSize =getScreenSize(content.info.id);
            const renderingSize = getRenderingSize({imageSize:originImage.current,zoom:localZoom.current})

            //update fabric size and translate
            updateCanvasTranslate(canvasDOM, renderingSize, screenSize, null, true);
            updateFabricSize(fabricObject.current, renderingSize, localZoom.current);
            updateScrollDiv(screenSize, renderingSize)
        } catch (error) {
            console.log(error.message);
        }
    };

    const handleMouseDown = function (e) {
        document.getElementById(`scroll-${content.info.id}`).style.cursor = 'grabbing';

        if (e.type === 'touchstart') {
            pos.current = {
                // The current scroll
                left: imageRef.current.scrollLeft,
                top: imageRef.current.scrollTop,
                // Get the current mouse position
                x: e.targetTouches[0].clientX,
                y: e.targetTouches[0].clientY,
            };
            document.addEventListener('touchmove', mouseMoveHandler, false);
            document.addEventListener('touchend', mouseUpHandler, false);
        } else {
            pos.current = {
                // The current scroll
                left: imageRef.current.scrollLeft,
                top: imageRef.current.scrollTop,
                // Get the current mouse position
                x: e.clientX,
                y: e.clientY,
            };
            document.addEventListener('mousemove', mouseMoveHandler);
            document.addEventListener('mouseup', mouseUpHandler);
        }
    };

    const mouseMoveHandler = function (e) {
        let dx = 0;
        let dy = 0;

        if (e.type === 'touchmove') {
            dx = e.targetTouches[0].clientX - pos.current.x;
            dy = e.targetTouches[0].clientY - pos.current.y;
        } else {
            dx = e.clientX - pos.current.x;
            dy = e.clientY - pos.current.y;
        }
        const pan = {
            top: pos.current.top - dy,
            left: pos.current.left - dx,
        };

        setScrollPosition(imageRef.current, pan);

        //update local pan data
        setLocalPan(pan);

        // Scroll the element
        sendPan();
    };

    const setLocalPan = pan => {
        try {
            localPan.current.top = pan.top;
            localPan.current.left = pan.left;
        } catch (error) {
            console.log(error.message);
        }
    };

    const sendPan = () => {
        const renderingHeight = originImage.current.height * localZoom.current;
        const renderingWidth = originImage.current.width * localZoom.current;

        //FIXME: DELETE those 2 params
        const scrollTopRatio = localPan.current.top / renderingHeight;
        const scrollLeftRatio = localPan.current.left / renderingWidth;

        // calculate sync ratio
        coordSyncRatio.current = calculatePresenterCoordSync(
            getTargetScreenSize(contentRef.current.info.id),
            { width: renderingWidth, height: renderingHeight },
            { left: localPan.current.left, top: localPan.current.top },
        );

        const control_data = {
            space_content_id: contentRef.current.info.id,
            type: types.PAN_TOOL,
            data: {
                point_ratio: {
                    x: scrollLeftRatio,
                    y: scrollTopRatio,
                },
                sync_ratio: coordSyncRatio.current,
            },
        };

        // console.log(`propagate data : ${JSON.stringify(control_data.data)}`);
        notifyUpdateNavigation(control_data);

        dispatch(
            setSpaceContentControlPan(
                control_data.space_content_id,
                control_data.data.point_ratio,
                control_data.data.sync_ratio,
            ),
        );
    };

    const mouseUpHandler = function () {
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);
        document.removeEventListener('touchmove', mouseMoveHandler);
        document.removeEventListener('touchend', mouseUpHandler);
    };

    const handleScroll = e => {
        if (!isScroll.current) {
            isScroll.current = true;
            return;
        }

        const top = imageRef.current.scrollTop;
        const left = imageRef.current.scrollLeft;

        // apply scroll related data
        applyScroll({ top, left });

        if (isControl) {
            sendPan();
        }
    };

    const applyScroll = syncData => {
        if (localPan.current.top != syncData.top || localPan.current.left != syncData.left) {
            setScrollPosition(imageRef.current, { top: syncData.top, left: syncData.left });
            //update local pan data
            setLocalPan(syncData);

            console.log(`pan changed : ${JSON.stringify(localPan.current)}`);
        }
    };

    return (
        <>
            {isFailed ? (
                <FailedOpenContent />
            ) : (
                <>
                    <div
                        className={`ImageViewer ${content.info.id}`}
                        id={`imageViewer_${content.info.id}`}
                        ref={imageRef}
                        onScroll={handleScroll}
                        style={isDisabledSplitContent ? { overflow: 'hidden' } : null}
                    >
                        {Object.keys(toolbar).length !== 0 &&
                            isActivated &&
                            !isNoteCapture &&
                            !isQuickCapture &&
                            isControl && (
                                <div className="BottomFrame">
                                    <ToolBar
                                        toolType={content.info.type}
                                        content={content}
                                        zoom={zoomDisplay}
                                        isZoomPlusDisable={isZoomPlusDisable}
                                        onZoom={handleZoom}
                                        onUndo={handleUndo}
                                        onRedo={handleRedo}
                                        onReset={handleReset}
                                        activeObject={activeFabricObject}
                                    />
                                </div>
                            )}
                        {/* <div id='my-pointer' className='PointerViewer' style={{ pointerEvents: 'none' }}>
                    <PointerViewer viewerElement={imageRef.current} contentId={content.info.id}/>
                </div> */}
                    </div>
                    {isLoading && <PageLoading />}
                </>
            )}
        </>
    );
};

export default ImageViewer;
