import * as React from 'react';
import '../../../Style/Space.css';
import { ActionCreators } from 'redux-undo';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import PreviousIcon from '../../../../Common/Icon/Previous';
import NextIcon from '../../../../Common/Icon/Next';
import ChapterViewer from './ChapterViewer';
import VideoSiderBar from '../../../../Common/ETC/VideoSiderBar';
import { fabric } from 'fabric';
import { v4 as uuid_v4 } from 'uuid';
import PageLoading from '../../../../Common/ETC/PageLoading';
import FailedOpenContent from '../../../../Common/ETC/FailedOpenContent';
import PauseIcon from '../../../../Common/Icon/Pause';
import {
    coordinateToPathRatio,
    pathToCoordinateRatio,
    colorCodeToColor,
    colorTypeToColor,
} from '../../../../../utils/convertDrawValue';
import {
    notifyAddMarkup,
    notifyRemoveMarkup,
    notifyClearMarkups,
    notifyUpdateNavigation,
    notifyOpenContent,
    notifyPointer,
} from '../../../socket';
import {
    addContentMarkUps,
    resetContentMarkUps,
    removeContentMarkUps,
    updateSpaceTempNote,
    setSpaceContentControlTimeline,
} from '../../../../../actions';
import Play from '../../../../Common/Icon/Play';
import Replay10Button from '../../../../Common/Button/Replay10';
import Forward10Button from '../../../../Common/Button/Forward10';
import { captureUploader } from '../../../../../utils/uploader';
import { findWindowContentIndex } from '../../../../../utils/getWindowInfo';
import usePointer from '../../../../../utils/CustomHooks/usePointer';

const VideoViewer = props => {
    const {
        content,
        isControl,
        isChapterOpen,
        onClickChapterButton,
        isQuickCapture,
        isActivated,
        setIsQuickCapture,
        currentUserID,
        isNoteCapture,
        notificationStatus,
        setNotificationStatus,
    } = props;

    const currentUser = useSelector(state => state.current_user);

    const dispatch = useDispatch();
    const ref = React.useRef(null);
    const videoViewerContainerRef = React.useRef(null);
    const videoViewerRef = React.useRef(null);
    const toolbar = useSelector(state => state.space.toolbar);
    const contentMarkups = useSelector(state => state.content_markups);
    const space = useSelector(state => state.space.info);
    const activeContent = useSelector(state => state.space.active_content);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const [timeLine, setTimeLine] = React.useState({
        currentTime: 0,
        totalTime: 0,
    });
    const [isPlay, setIsPlay] = React.useState(false);
    const fabricObject = React.useRef(null);
    const [isLoading, setIsLoading] = React.useState(false);
    const [isFailed, setIsFailed] = React.useState(false);
    const [isControlIcon, setIsControlIcon] = React.useState(false);
    const [screen, setScreen] = React.useState({
        width: 0,
        height: 0,
    });
    const [isTimeDisplay, setIsTimeDisplay] = React.useState(false);
    const [activeChapter, setActiveChapter] = React.useState(null);
    const [isZeroChapterDisplay, setIsZeroChapterDisplay] = React.useState(false);
    const localControl = React.useRef(0);

    React.useEffect(() => {
    
        setTimeLine({
            currentTime: 0,
            totalTime: null
        });
    }, []);

    React.useEffect(() => {
        if (activeChapter === null && content.sub_contents)
            setActiveChapter(content.sub_contents[0]);
    }, [content.sub_contents]);

    React.useEffect(() => {
        handleVideoPlay(false);
    }, [isControl]);

    // React.useEffect(() => {
    //     if (!fabricObject.current || !videoViewerContainerRef.current || !content.pointers) return;

  

 
    // }, [pointers, isControl]);

    usePointer({
        fabricCanvas: fabricObject.current,
        originSize: {
            width: 1000,
            height: 800,
            // width: videoViewerContainerRef.current.clientWidth,
            // height: videoViewerContainerRef.current.clientHeight,
        },
        pointers:content.pointers,
        zoom: 1,
        isControl
    })

    const handlePointer = event => {
        console.log('🚀 ~ file: ImageViewer.js:1029 ~ handlePointer ~ event:', event);

        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;

        // const x = event.absolutePointer.x / fabricObject.current.width;
        // const y = event.absolutePointer.y / fabricObject.current.height;
        const x = event.absolutePointer.x / videoViewerContainerRef.current.clientWidth;
        const y = event.absolutePointer.y / videoViewerContainerRef.current.clientHeight;
        const space_content_id = content.info.id;

        const pointerInfo = {
            user_id: currentUser.data.id,
            first_name: currentUser.data.first_name,
            last_name: currentUser.data.last_name,
            color: '#ED5565',
            coordinates: [x, y],
        };

        //포인터 위치 전송
        notifyPointer({ space_content_id, pointer: pointerInfo });
    };

    const handleTimeToIsoString = value => {
        let string = new Date(value * 1000).toISOString();
        let time = string.substring(11, 19).split(':');
        if (time[0] === '00') return string.substring(14, 19);
        if (1 <= Number(time[0]) < 10) return string.substring(12, 19);
        if (Number(time[0]) >= 10) return string.substring(11, 19);
    };

    const handleResize = () => {
        setScreen({
            width:
                document.getElementById('video-' + content.info.id) &&
                document.getElementById('video-' + content.info.id).clientWidth,
            height:
                document.getElementById('video-' + content.info.id) &&
                document.getElementById('video-' + content.info.id).clientHeight,
        });
    };

    const handleAddSource = () => {
        const element = document.getElementById('VideoViewer_' + content.info.id);
        if (!element || element.firstChild) return;

        var source = document.createElement('source');
        source.src = content.info.url;
        source.type = 'video/mp4';

        // 로딩 에러용 이벤트 핸들러
        source.addEventListener('error', () => {
            console.log('video open error');
            setIsFailed(true);
        })

        element.appendChild(source);
        element.load();

        element.pause();
        setIsPlay(false);
    };

    const handleRemoveSource = () => {
        const element = document.getElementById('VideoViewer_' + content.info.id);
        if (!element || !element.firstChild) return;

        let videoSrc = element.firstChild;
        element.removeChild(videoSrc);
        element.load();
    };

    const handleSourceManagement = () => {
        const element = document.getElementById('VideoViewer_' + content.info.id);
        if (!element) return;
        // Activate X
        if (activeContent !== content.info.id) {
            // Split Mode O
            if (Object.keys(windowInfo.contents).length >= 2) {
                // let splitIdx = splitContents.content.findIndex(el => el.space_content_id == content.info.id);
                const windowContentIndex = findWindowContentIndex(
                    windowInfo.contents,
                    content.info.id,
                );
                // Split Content X
                if (windowContentIndex == -1) {
                    handleRemoveSource();
                    // Split Content O
                } else {
                    handleAddSource();
                }
                // Split Mode X
            } else {
                handleRemoveSource();
            }
            // Activate O
        } else {
            handleAddSource();
        }
    };

    React.useEffect(() => {
        handleSourceManagement();
    }, [windowInfo.contents]);

    React.useEffect(() => {
        if(!isActivated) {
            //재생중인 영상 멈춤
            if(isPlay) {
                setIsPlay(false);
            }
        }
    }, [isActivated]);

    // initialize
    React.useEffect(() => {
        if(isFailed) return;

        handleSourceManagement();

        if (activeContent !== content.info.id) onClickChapterButton();
        if (!isControl) return;
        if (activeContent !== content.info.id) {
            setIsControlIcon(false);
            if (document.getElementById('video-' + content.info.id)) {
                fabricObject.current = null;
                document.getElementById('video-' + content.info.id).remove();
            }
            const element = document.getElementById('VideoViewer_' + content.info.id);
            let isPlaying =
                element.currentTime > 0 &&
                !element.paused &&
                !element.ended &&
                element.readyState > element.HAVE_CURRENT_DATA;

            if (isPlaying) {
                element.pause();
                setIsPlay(false);
            }
        } else {
            initVideo();
        }
    }, [activeContent]);

    //markup 변경이 일어났을때
    React.useEffect(() => {
        if (isControl || !fabricObject.current) return;
        fabricObject.current.off('object:added');
        fabricObject.current.off('object:removed');
        if (content.markups.length === 0) {
            cleanObject();
        } else {
            const markups = fabricObject.current
                .getObjects()
                .filter(element => element.temporary === true);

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
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [ref.current]);

    //control
    React.useEffect(() => {
        if (isControl) return;
        if (content.control.timeline !== timeLine.currentTime) {
            console.log(
                `sync time: ${content.control.timeline}, local time: ${timeLine.currentTime}`,
            );
            applyControl(content.control);
        }
    }, [content.control]);

    React.useEffect(() => {
        if (!isPlay) {
            const videoEl = document.getElementById('VideoViewer_' + content.info.id);
            videoEl.pause();
        } else {
            if (document.getElementById('video-' + content.info.id)) {
                document.getElementById('video-' + content.info.id).remove();
                handleReset();
            }
        }
    }, [isPlay]);

    React.useEffect(() => {
        if (content.info.id === activeContent && (isQuickCapture || isNoteCapture)) {
            handleVideoPlay(false);
            const ratio = getRatio(ref.current.videoWidth, ref.current.videoHeight);
            const canvas = document.createElement('canvas');
            canvas.width = ref.current.videoWidth * ratio;
            canvas.height = ref.current.videoHeight * ratio;
            canvas.getContext('2d').drawImage(ref.current, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(async function (blob) {
                const info = {
                    companyID: space.company_id,
                    privacyLevel: space.privacy_level,
                    userId: currentUserID,
                    originalTitle: content.info.title,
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
                                notifyOpenContent(windowInfo.active_window, result.contentId);
                                setIsQuickCapture(false);
                            }
                        }

                        if (isNoteCapture) {
                            dispatch(
                                updateSpaceTempNote({
                                    contentId: content.info.id,
                                    // imageContentId: result.imageContentId,
                                    // file: blob,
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
    }, [isQuickCapture, isNoteCapture]);

    //toolbar option이 변경되었을때 tool option 설정
    const setToolEventHandler = (tool, fCanvas) => {
        try {
            eventOff(fCanvas);
            fCanvas.on('object:added', handleAddedObject);
            fCanvas.on('object:removed', handleRemoveObject);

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

    const eventOff = () => {
        fabricObject.current.defaultCursor = 'default';
        fabricObject.current.off('mouse:up');
        fabricObject.current.off('mouse:down');
        fabricObject.current.off('mouse:move');
        fabricObject.current.off('erasing:end');
        fabricObject.current.off('object:added');
        fabricObject.current.off('object:removed');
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
        notifyAddMarkup(markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    const eventConvertData = e => {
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
                        fabricObject.current.getWidth(),
                        fabricObject.current.getHeight(),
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
                        fabricObject.current.getWidth(),
                        fabricObject.current.getHeight(),
                    ),
                },
            };
        }
        return result;
    };
    /** remote object control */

    const addObject = (canvas, markup) => {
        let object = null;
        canvas.getObjects().forEach(function (o) {
            if (o.id === markup.id) {
                canvas.remove(o);
            }
        });

        if (object === null) {
            if (markup.type === types.PEN_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(
                        markup.data.points,
                        canvas.getWidth(),
                        canvas.getHeight(),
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
                    },
                );
            }

            if (markup.type === types.HIGHLIGHT_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(
                        markup.data.points,
                        canvas.getWidth(),
                        canvas.getHeight(),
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
                    },
                );
            }

            canvas.add(object);
        }

        object.setCoords();

        object.set({
            scaleX: markup.data.pt === undefined ? 1 : markup.data.pt / 40,
        });

        object.set({
            scaleY: markup.data.pt === undefined ? 1 : markup.data.pt / 40,
        });

        canvas.renderAll();
    };

    const removeObject = id => {
        fabricObject.current.getObjects().forEach(function (o) {
            if (o.id === id) {
                fabricObject.current.remove(o);
                fabricObject.current.renderAll();
            }
        });
    };
    /** remote object control */

    const getRatio = (width, height) => {
        let ratio = 1;

        let widthRatio = ref.current.clientWidth / width;
        if (height * ratio > ref.current.clientHeight) {
            widthRatio = ref.current.clientHeight / height;
        }

        let heightRatio = ref.current.clientHeight / height;
        if (width * ratio > ref.current.clientWidth) {
            heightRatio = ref.current.clientWidth / width;
        }

        ratio = widthRatio < heightRatio ? widthRatio : heightRatio;

        return ratio;
    };

    const initFabric = () => {
        if (ref.current.videoWidth === 0 || ref.current.videoHeight === 0) return;
        const ratio = getRatio(ref.current.videoWidth, ref.current.videoHeight);

        if (document.getElementById('video-' + content.info.id)) {
            document.getElementById('video-' + content.info.id).remove();
        }

        // let div = document.createElement('div');
        // div.className = `video-canvas`;
        // div.id = 'video-' + content.info.id;
        // div.width = ref.current.videoWidth * ratio + 'px';
        // div.height = ref.current.videoHeight * ratio + 'px';
        // videoViewerRef.current.appendChild(div);
        const originCanvas = document.createElement('canvas');
        originCanvas.id = 'video-' + content.info.id + '-canvas';
        videoViewerContainerRef.current.appendChild(originCanvas);
        // div.onclick = e => {
        //     e.stopPropagation();
        // };

        const canvas = new fabric.Canvas(originCanvas.id, {
            containerClass: "video-fabric-js-canvas",
            // position:'absolute',
            width: videoViewerContainerRef.current.clientWidth,
            height: videoViewerContainerRef.current.clientHeight,
        });
        //to prevent ipad white screen
        canvas.enableRetinaScaling = false;

        canvas.on('mouse:move', handlePointer);
        fabricObject.current = canvas;



        // if (isControl) {
        //     canvas.on('object:added', handleAddedObject);
        //     canvas.on('object:removed', handleRemoveObject);
        //     canvas.renderAll();
        //     setToolEventHandler(
        //         {
        //             type: types.PEN_TOOL,
        //             option: {
        //                 weight: types.SIZE_MIDDLE,
        //                 color: types.MARK_UP_COLOR_BLUE,
        //             },
        //         },
        //         canvas,
        //     );
        // }

        // syncMarkups(canvas);
    };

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

    const initVideo = () => {
        // 포인터 표시를 위해 audience만 fabric 초기화
        if(!isControl)initFabric()
        const element = document.getElementById('VideoViewer_' + content.info.id);

        if (element) {
            element.volume = 1;
            applyControl({
                is_play: isPlay,
                timeline: content.control.timeline ? content.control.timeline : 0,
            });
            setTimeLine({
                ...timeLine,
                totalTime: element.duration,
            });
        }
    };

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
            for (let element of targetArray) {
                let event = types.MARKUP_LINE;
                if (element.type === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                notifyAddMarkup(element);
                addObject(fabricObject.current, element);
            }
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            for (let element of removeArray) {
                notifyRemoveMarkup({
                    ...element,
                    type: types.ERASER_TOOL,
                });
                removeObject(element.id);
            }
        } else if (sourceArray.length === targetArray.length) {
            for (let element of targetArray) {
                let event = types.MARKUP_LINE;
                if (element.type === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                notifyAddMarkup(element);
                addObject(fabricObject.current, element);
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
        fabricObject.current.discardActiveObject();
    };

    const handleReset = () => {
        cleanObject();
        notifyClearMarkups({
            space_content_id: content.info.id,
            id: null,
            type: types.CLEAN_TOOL,
            attribute: null,
            data: null,
        });
        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());
    };
    /** End undo, redo, clean */

    const checkActiveChapter = (currentTime, chapters) => {
        if (!chapters) return;
        let firstCh = chapters[0].timestamp.split(':');
        const firstSc = +firstCh[0] * 60 * 60 + +firstCh[1] * 60 + +firstCh[2];
        if (Number(firstCh[2]) !== 0 && Math.floor(currentTime) < firstSc) {
            setIsZeroChapterDisplay(true);
            setActiveChapter({ title: '' });
        } else if (Math.floor(timeLine.totalTime) <= Math.floor(currentTime)) {
            setIsZeroChapterDisplay(false);
            setActiveChapter(chapters[chapters.length - 1]);
        } else {
            setIsZeroChapterDisplay(false);
            const chapter = chapters?.find((chapter, index) => {
                let prevTime = chapters[index]?.timestamp.split(':');
                let nextTime = chapters[index + 1]?.timestamp.split(':');
                const prevSeconds = +prevTime[0] * 60 * 60 + +prevTime[1] * 60 + +prevTime[2];

                if (!nextTime) return chapter;
                const nextSeconds = +nextTime[0] * 60 * 60 + +nextTime[1] * 60 + +nextTime[2];

                if (currentTime >= prevSeconds && currentTime < nextSeconds) return chapter;
            });
            if (chapter) setActiveChapter(chapter);
        }
    };

    // 동영상 시간 업데이트 함수
    const addTimeUpdate = () => {
        const element = document.getElementById('VideoViewer_' + content.info.id);

        if (element && element.firstChild) {
            checkActiveChapter(element.currentTime.toFixed(5), content.sub_contents);
            if (
                activeContent == content.info.id &&
                isControl &&
                Math.abs(localControl.current - element.currentTime) > 1
            ) {
                let control_data = {
                    space_content_id: content.info.id,
                    type: types.TIMELINE_TOOL,
                    data: { is_play: isPlay, timeline: element.currentTime },
                };
                const space_content_id = control_data.space_content_id;
                const timeline = control_data.data.timeline;
                localControl.current = element.currentTime;

                notifyUpdateNavigation(control_data);
                dispatch(setSpaceContentControlTimeline(space_content_id, isPlay, timeline));

                console.log('time sync sent', element.currentTime);
            }
            setTimeLine({
                ...timeLine,
                currentTime: element.currentTime,
            });
        }
    };

    const handleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            space_content_id: content.info.id,
            id: e.target.id,
            type: types.ERASER_TOOL,
            attribute: null,
            data: null,
        };
        notifyRemoveMarkup(markup_data);
    };

    const handleVideoPlay = isPlay => {
        if (!isControl) return;

        setIsControlIcon(true);
        setIsPlay(isPlay);
        setTimeLine({
            ...timeLine,
        });

        let control_data = {
            space_content_id: content.info.id,
            type: types.TIMELINE_TOOL,
            data: { is_play: isPlay, timeline: timeLine.currentTime },
        };
        notifyUpdateNavigation(control_data);

        applyControl({ is_play: isPlay, timeline: timeLine.currentTime });
    };

    const applyControl = element => {
        try {
            const videoEl = document.getElementById('VideoViewer_' + content.info.id);
            let isPlaying =
                videoEl.currentTime > 0 &&
                !videoEl.paused &&
                !videoEl.ended &&
                videoEl.readyState > videoEl.HAVE_CURRENT_DATA;

            if (element.is_play === true) {
                if (Math.abs(element.timeline - videoEl.currentTime) > 0.4) {
                    videoEl.currentTime = element.timeline;
                }
                if (!isPlaying) {
                    videoEl.play();
                    setIsPlay(true);
                }
            } else if (element.is_play === false) {
                videoEl.currentTime = element.timeline;
                if (isPlaying) {
                    videoEl.pause();
                    setIsPlay(false);
                }
            }
        } catch (e) {}
    };

    const handlePlayChange = timeline => {
        if (!isControl || !timeLine.totalTime) return;
        const element = document.getElementById('VideoViewer_' + content.info.id);
        if (element) {
            setTimeLine({
                ...timeLine,
                currentTime: (timeline / 100) * timeLine.totalTime,
            });

            element.currentTime = (timeline / 100) * timeLine.totalTime;
        }
    };

    const handlePreviousChapter = e => {
        if (!timeLine.totalTime) return;
        let chapters = content.sub_contents;
        let idx = chapters.findIndex(el => el.id === activeChapter?.id);
        if (idx === 0 || idx === -1) return;
        let time = chapters[idx - 1].timestamp.split(':');
        let seconds = +time[0] * 60 * 60 + +time[1] * 60 + +time[2];
        handleChangeTime(seconds);
        setActiveChapter(chapters[idx - 1]);
        handleVideoChapterNotificationOpen(chapters[idx - 1].title);
    };

    const handleNextChapter = e => {
        if (!timeLine.totalTime) return;
        let chapters = content.sub_contents;
        let idx = chapters.findIndex(el => el.id === activeChapter?.id);
        if (idx === chapters.length - 1) return;
        let time = chapters[idx + 1].timestamp.split(':');
        let seconds = +time[0] * 60 * 60 + +time[1] * 60 + +time[2];
        handleChangeTime(seconds);
        setActiveChapter(chapters[idx + 1]);
        handleVideoChapterNotificationOpen(chapters[idx + 1].title);
    };

    const handleEnded = () => {
        const element = document.getElementById('VideoViewer_' + content.info.id);
        let isPlaying =
            element.currentTime > 0 &&
            !element.paused &&
            !element.ended &&
            element.readyState > element.HAVE_CURRENT_DATA;
        if (isPlaying) {
            element.pause();
            setIsPlay(false);
        }
    };

    const handleVideoChapterNotificationOpen = title => {
        setNotificationStatus({
            open: true,
            text: `Move to ${title}`,
        });
    };

    const handleChangeTime = seconds => {
        if (!timeLine.totalTime) return;
        if (seconds > timeLine.totalTime)
            setActiveChapter(content.sub_contents[content.sub_contents.length - 1]);
        handlePlayChange((seconds / timeLine.totalTime) * 100);
    };

    const sendControlDataOnPause = () => {
        if (!isControl) return;
        setIsPlay(false);
    };

    const videoSidebarValue = () => {
        if (!timeLine.currentTime || !timeLine.totalTime) return 0;
        return (timeLine.currentTime / timeLine.totalTime) * 100;
    };

    const handleFastForward = e => {
        const observedVideoElement = ref && ref.current;
        let changeTime = timeLine.currentTime + 10;
        if (timeLine.currentTime + 10 >= timeLine.totalTime) {
            changeTime = timeLine.totalTime;
        }
        observedVideoElement.currentTime = changeTime;
    };

    const handleFastBackward = e => {
        const observedVideoElement = ref && ref.current;
        let changeTime = timeLine.currentTime - 10;
        if (timeLine.currentTime - 10 <= 0) {
            changeTime = 0;
        }
        observedVideoElement.currentTime = changeTime;
    };

    return (
        <div className="VideoViewerContainer">
            {isFailed ? (<FailedOpenContent />) : (
            <div
                className="VideoViewerContainer"
                ref={videoViewerContainerRef}
                onMouseEnter={() => setIsTimeDisplay(true)}
                onMouseLeave={() => setIsTimeDisplay(false)}
            >
                {ref &&
                    ref.current &&
                    isChapterOpen &&
                    content &&
                    content.sub_contents &&
                    activeContent == content.info.id && (
                        <ChapterViewer
                            chapterInfo={content?.sub_contents}
                            isControl={isControl}
                            onChangeTime={handleChangeTime}
                            onClose={onClickChapterButton}
                            time={ref.current.currentTime.toFixed(5)}
                            total={timeLine.totalTime}
                            handleVideoChapterNotificationOpen={handleVideoChapterNotificationOpen}
                            isChapterOpen={isChapterOpen}
                            setActiveChapter={setActiveChapter}
                            activeChapter={activeChapter}
                        />
                    )}
                <div className="VideoViewerBox" id={'VideoViewerBox_' + content.info.id}>
                    <div className="VideoViewer">
                        <div
                            className="Video"
                            ref={videoViewerRef}
                            onClick={e => {
                                handleVideoPlay(!isPlay);
                            }}
                        >
                            {!isQuickCapture && isControl && isPlay && isControlIcon && (
                                <button
                                    className="VideoControlButton Play"
                                    onClick={e => {
                                        handleVideoPlay(false);
                                        e.stopPropagation();
                                    }}
                                >
                                    <Play size={50} color="#FFFFFF" />
                                </button>
                            )}
                            {!isQuickCapture && isControl && !isPlay && isControlIcon && (
                                <button
                                    className="VideoControlButton Pause"
                                    onClick={e => {
                                        handleVideoPlay(true);
                                        e.stopPropagation();
                                    }}
                                >
                                    <PauseIcon size={50} color="#FFFFFF" />
                                </button>
                            )}
                            <video
                                id={'VideoViewer_' + content.info.id}
                                crossOrigin="anonymous"
                                ref={ref}
                                onTimeUpdate={addTimeUpdate}
                                onLoadedData={initVideo}
                                onEnded={handleEnded}
                                onPause={sendControlDataOnPause}
                                playsInline
                            ></video>
                        </div>
                        {isTimeDisplay === true || !isPlay ? (
                            <div className="ButtonText3 TimeLine">
                                {timeLine.currentTime === 0 ? (
                                    <div className="current">00:00</div>
                                ) : (
                                    <div className="current">
                                        {handleTimeToIsoString(timeLine.currentTime)}
                                    </div>
                                )}
                                <div>/</div>
                                {timeLine.totalTime ? (
                                    <div className="duration">
                                        {handleTimeToIsoString(timeLine.totalTime)}
                                    </div>
                                ) : <div className="duration">Calculating</div>}
                            </div>
                        ) : null}
                        {isTimeDisplay === true || !isPlay ? (
                            <VideoSiderBar
                                isControl={isControl}
                                isThumb={true}
                                onPlayChange={handlePlayChange}
                                value={videoSidebarValue()}
                                onClick={e => {
                                    e.stopPropagation();
                                }}
                            />
                        ) : null}
                    </div>
                    <div className="BottomFrame">
                        {content.sub_contents && content.sub_contents.length > 0 && (
                            <>
                                {isControl === true && (
                                    <button
                                        className="Button"
                                        onClick={e => {
                                            handlePreviousChapter();
                                            e.stopPropagation();
                                        }}
                                        disabled={
                                            (activeChapter &&
                                                activeChapter.id === content.sub_contents[0]?.id) ||
                                            isZeroChapterDisplay
                                        }
                                    >
                                        <PreviousIcon size={32} color="#FFFFFF" />
                                        <label className="ButtonText3">Previous</label>
                                    </button>
                                )}
                            </>
                        )}
                        {isControl === true && (
                            <Replay10Button
                                size={32}
                                iconColor="#FFFFFF"
                                onClick={e => {
                                    handleFastBackward();
                                    e.stopPropagation();
                                }}
                            />
                        )}
                        {content.sub_contents && content.sub_contents.length > 0 && (
                            <label className="Body1 ChapterTitle">
                                {activeChapter && activeChapter.title}
                            </label>
                        )}
                        {isControl === true && (
                            <Forward10Button
                                size={32}
                                iconColor="#FFFFFF"
                                onClick={e => {
                                    handleFastForward();
                                    e.stopPropagation();
                                }}
                            />
                        )}
                        {content.sub_contents && content.sub_contents.length > 0 && (
                            <>
                                {isControl === true && (
                                    <button
                                        className="Button"
                                        onClick={e => {
                                            handleNextChapter();
                                            e.stopPropagation();
                                        }}
                                        disabled={
                                            activeChapter &&
                                            activeChapter.id ===
                                                content.sub_contents[content.sub_contents.length - 1]
                                                    ?.id
                                        }
                                    >
                                        <NextIcon size={32} color="#FFFFFF" />
                                        <label className="ButtonText3">Next</label>
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>
                {isLoading && <PageLoading />}
            </div>
            )}
        </div>
    );
};

export default VideoViewer;
