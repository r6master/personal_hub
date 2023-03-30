import * as React from 'react';
import '../../../Style/Space.css';
import { ActionCreators } from 'redux-undo';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import ToolBar from '../../ToolBar/ToolBar';
import Bookmark from '../../../../Common/Icon/Bookmark';
import PreviousIcon from '../../../../Common/Icon/Previous';
import NextIcon from '../../../../Common/Icon/Next';
import ChapterViewer from './ChapterViewer';
import VideoSiderBar from '../../../../Common/ETC/VideoSiderBar';
import { fabric } from 'fabric';
import { v4 as uuid_v4 } from 'uuid';
import PageLoading from '../../../../Common/ETC/PageLoading';
import PauseIcon from '../../../../Common/Icon/Pause';
import {
    coordinateToPathRatio,
    pathToCoordinateRatio,
    colorCodeToColor,
    colorTypeToColor,
} from '../../../../../utils/convertDrawValue';
import {
    addMarkup,
    updateMarkup,
    removeMarkup,
    clearMarkups,
    updateControl,
    openContent,
} from '../../../socket';
import {
    addContentMarkUps,
    resetContentMarkUps,
    removeContentMarkUps,
    setSpaceToolBar,
    updateSpaceTempNote,
} from '../../../../../actions';
import Play from '../../../../Common/Icon/Play';
import { formatTimeYYMMDDHHmmss } from '../../../../../utils/formatTime';
import axios from 'axios';
import { checkTokenExpire } from '../../../../../utils/auth';
import { convertResizeThumbnail } from '../../../../../utils/convertResizeThumbnail';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const VideoViewer = props => {
    const {
        content,
        isControl,
        isChapterOpen,
        onClickChapterButton,
        isQuickCapture,
        setIsQuickCapture,
        currentUserID,
        renderContentsOption,
        isNote,
        notificationStatus,
        setNotificationStatus,
    } = props;
    const dispatch = useDispatch();
    const ref = React.useRef(null);
    const videoViewerRef = React.useRef(null);
    const toolbar = useSelector(state => state.space.toolbar);
    const contentMarkups = useSelector(state => state.content_markups);
    const space = useSelector(state => state.space.info);
    const [timeLine, setTimeLine] = React.useState({
        currentTime: 0,
        totalTime: 0,
    });
    const [isPlay, setIsPlay] = React.useState(false);
    const fabricObject = React.useRef(null);
    const [isLoading, setIsLoading] = React.useState(false);
    const [isControlIcon, setIsControlIcon] = React.useState(false);
    const [screen, setScreen] = React.useState({
        width: 0,
        height: 0,
    });
    const [isTimeDisplay, setIsTimeDisplay] = React.useState(false);
    const [activeChapter, setActiveChapter] = React.useState(null);

    React.useEffect(() => {
        if (activeChapter === null) setActiveChapter(content.subContents[0]);
    }, [content.subContents]);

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
                document.getElementById('video-' + content.id) &&
                document.getElementById('video-' + content.id).clientWidth,
            height:
                document.getElementById('video-' + content.id) &&
                document.getElementById('video-' + content.id).clientHeight,
        });
    };

    React.useEffect(() => {
        // initFabric();
    }, [screen]);

    React.useEffect(() => {
        // setIsLoading(true);
        // const observedVideoElement = ref && ref.current;
        // if (observedVideoElement && observedVideoElement.duration) {
        //     setIsLoading(false);
        // } else {
        //     setTimeout(() => {
        //         setIsLoading(false);
        //     }, 5000);
        // }
    }, [content]);

    //toolbar 변경이 일어났을때
    // React.useEffect(() => {
    //     if (!fabricObject.current) return;
    //     setToolEventHandler(toolbar, fabricObject.current);
    // }, [toolbar]);

    // initialize
    React.useEffect(() => {
        if (!content.isActivated) {
            setIsControlIcon(false);
            if (document.getElementById('video-' + content.id)) {
                fabricObject.current = null;
                document.getElementById('video-' + content.id).remove();
            }
            const observedVideoElement = ref && ref.current;
            observedVideoElement.pause();
        } else {
            initVideo();
        }
    }, [content.isActivated]);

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
            applyControl(content.control);
        }
    }, [content.control]);

    React.useEffect(() => {
        if (!isPlay) {
            // // initFabric();
        } else {
            if (document.getElementById('video-' + content.id)) {
                document.getElementById('video-' + content.id).remove();
                handleReset();
            }
        }
    }, [isPlay]);

    // React.useEffect(() => {
    //     if (!fabricObject.current) return;
    //     if (isControl) {
    //         setToolEventHandler(
    //             {
    //                 mode: types.PEN_TOOL,
    //                 option: {
    //                     weight: types.SIZE_MIDDLE,
    //                     color: types.MARK_UP_COLOR_GREEN,
    //                 },
    //             },
    //             fabricObject.current,
    //         );
    //     } else {
    //         eventOff();
    //     }
    // }, [isControl]);

    React.useEffect(() => {
        if (content.isActivated && (isQuickCapture || isNote)) {
            handleVideoPlay(false);
            const ratio = getRatio(ref.current.videoWidth, ref.current.videoHeight);
            const canvas = document.createElement('canvas');
            canvas.width = ref.current.videoWidth * ratio;
            canvas.height = ref.current.videoHeight * ratio;
            canvas.getContext('2d').drawImage(ref.current, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(async function (blob) {
                const date = new Date();
                if (!blob) return;
                const result = await handleUploadContent({
                    title: `qc-${content.info.title}-${formatTimeYYMMDDHHmmss(date)}`,
                    size: blob.size,
                    blob: blob,
                });
                if (result.success) {
                    if (isQuickCapture) {
                        openContent(space.id, result.contentId);
                        setIsQuickCapture(false);
                        setNotificationStatus({
                            ...notificationStatus,
                            open: true,
                            success: true,
                            successText: 'Capture completed!',
                            progress: 100,
                        });
                    }

                    if (isNote) {
                        dispatch(
                            updateSpaceTempNote({
                                contentId: content.id,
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
                    if (isNote) content = 'Note';
                    setNotificationStatus({
                        ...notificationStatus,
                        open: true,
                        text: `${content} could not be added`,
                        success: false,
                    });
                }
            });
        }
    }, [isQuickCapture, isNote]);

    //toolbar option이 변경되었을때 tool option 설정
    const setToolEventHandler = (tool, fCanvas) => {
        try {
            eventOff(fCanvas);
            fCanvas.on('object:added', handleAddedObject);
            fCanvas.on('object:removed', handleRemoveObject);

            if (tool.mode === types.PEN_TOOL) {
                fCanvas.isDrawingMode = true;
                fCanvas.freeDrawingBrush = new fabric.PencilBrush(fCanvas);
                let brush = fCanvas.freeDrawingBrush;
                brush.color = tool.option.color.colorCode;
                brush.width = tool.option.weight * 4 + 5;
            }

            if (tool.mode === types.HIGHLIGHT_TOOL) {
                fCanvas.isDrawingMode = true;
                fCanvas.freeDrawingBrush = new fabric.PencilBrush(fCanvas);
                let brush = fCanvas.freeDrawingBrush;
                brush.color = tool.option.color.colorACode;
                brush.width = tool.option.weight * 4 + 15;
            }

            if (tool.mode === types.ERASER_TOOL) {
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
            type: toolbar.mode,
            selectable: false,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            absolutePositioned: true,
        });

        fabricObject.current.renderAll();

        let markup_data = eventConvertData(e);
        addMarkup(types.MARKUP_LINE, markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    const eventConvertData = e => {
        let result = null;
        if (e.target.type === types.PEN_TOOL) {
            result = {
                content_id: content.id,
                id: e.target.id,
                mode: toolbar.mode,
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
                content_id: content.id,
                id: e.target.id,
                mode: toolbar.mode,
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
            if (markup.mode === types.PEN_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(
                        markup.data.points,
                        canvas.getWidth(),
                        canvas.getHeight(),
                    ),
                    {
                        id: markup.id,
                        type: markup.mode,
                        strokeWidth: markup.attribute.weight * 4 + 5,
                        stroke: colorTypeToColor(markup.attribute.color).colorCode,
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        selectable: false,
                    },
                );
            }

            if (markup.mode === types.HIGHLIGHT_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(
                        markup.data.points,
                        canvas.getWidth(),
                        canvas.getHeight(),
                    ),
                    {
                        id: markup.id,
                        type: markup.mode,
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

        if (document.getElementById('video-' + content.id)) {
            document.getElementById('video-' + content.id).remove();
        }

        let div = document.createElement('div');
        div.className = `video-canvas`;
        div.id = 'video-' + content.id;
        div.width = ref.current.videoWidth * ratio + 'px';
        div.height = ref.current.videoHeight * ratio + 'px';
        videoViewerRef.current.appendChild(div);
        const originCanvas = document.createElement('canvas');
        originCanvas.id = 'video-' + content.id + '-canvas';
        div.appendChild(originCanvas);
        div.onclick = e => {
            e.stopPropagation();
        };

        const canvas = new fabric.Canvas(originCanvas.id, {
            width: ref.current.videoWidth * ratio,
            height: ref.current.videoHeight * ratio,
        });
        fabricObject.current = canvas;

        if (isControl) {
            canvas.on('object:added', handleAddedObject);
            canvas.on('object:removed', handleRemoveObject);
            canvas.renderAll();
            setToolEventHandler(
                {
                    mode: types.PEN_TOOL,
                    option: {
                        weight: types.SIZE_MIDDLE,
                        color: types.MARK_UP_COLOR_BLUE,
                    },
                },
                canvas,
            );
        }

        syncMarkups(canvas);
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
        const observedVideoElement = ref && ref.current;

        if (observedVideoElement) {
            applyControl({ isPlay: isPlay, timeline: timeLine.currentTime });
            setTimeLine({
                ...timeLine,
                totalTime: observedVideoElement.duration,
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
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                addMarkup(event, element);
                addObject(fabricObject.current, element);
            }
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            for (let element of removeArray) {
                removeMarkup(types.MARKUP_REMOVE, {
                    ...element,
                    mode: types.ERASER_TOOL,
                });
                removeObject(element.id);
            }
        } else if (sourceArray.length === targetArray.length) {
            for (let element of targetArray) {
                let event = types.MARKUP_LINE;
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                updateMarkup(event, element);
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
        clearMarkups(types.MARKUP_REMOVE_ALL, {
            content_id: content.id,
            id: null,
            mode: types.CLEAN_TOOL,
            attribute: null,
            data: null,
        });
        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());
    };
    /** End undo, redo, clean */

    const checkActiveChapter = (currentTime, chapters) => {
        if (Math.floor(timeLine.totalTime) <= Math.floor(currentTime)) {
            setActiveChapter(chapters[chapters.length - 1]);
        } else {
            const chapter = chapters.find((chapter, index) => {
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
        const observedVideoElement = ref && ref.current;
        if (observedVideoElement) {
            checkActiveChapter(observedVideoElement.currentTime.toFixed(5), content.subContents);

            if (
                isControl &&
                (Math.floor(observedVideoElement.currentTime) % 5 === 0 ||
                    timeLine.totalTime === observedVideoElement.currentTime)
            ) {
                let control_data = {
                    content_id: content.id,
                    mode: types.TIMELINE_TOOL,
                    data: { isPlay: isPlay, timeline: observedVideoElement.currentTime },
                };
                updateControl(types.TIMELINE_TOOL, control_data);
            }

            setTimeLine({
                ...timeLine,
                currentTime: observedVideoElement.currentTime,
            });
        }
    };

    const handleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            content_id: content.id,
            id: e.target.id,
            mode: types.ERASER_TOOL,
            attribute: null,
            data: null,
        };
        removeMarkup(types.MARKUP_REMOVE, markup_data);
    };

    const handleVideoPlay = value => {
        if (!isControl) return;

        setIsControlIcon(true);
        setIsPlay(value);
        setTimeLine({
            ...timeLine,
        });

        let control_data = {
            content_id: content.id,
            mode: types.TIMELINE_TOOL,
            data: { isPlay: value, timeline: timeLine.currentTime },
        };
        updateControl(types.TIMELINE_TOOL, control_data);
        applyControl({ isPlay: value, timeline: timeLine.currentTime });
    };

    const applyControl = element => {
        const observedVideoElement = ref && ref.current;
        if (element.isPlay === true) {
            observedVideoElement.currentTime = element.timeline;
            observedVideoElement.play();
            setIsPlay(true);
        } else if (element.isPlay === false) {
            observedVideoElement.currentTime = element.timeline;
            observedVideoElement.pause();
            setIsPlay(false);
        }
    };

    const handlePlayChange = timeline => {
        if (!isControl || !timeLine.totalTime) return;
        const observedVideoElement = ref && ref.current;
        if (observedVideoElement) {
            setTimeLine({
                ...timeLine,
                currentTime: (timeline / 100) * timeLine.totalTime,
            });

            observedVideoElement.currentTime = (timeline / 100) * timeLine.totalTime;
        }
    };

    const handlePlayChangeCommitted = () => {
        if (!isControl || !timeLine.totalTime) return;
        const observedVideoElement = ref && ref.current;
        if (observedVideoElement) {
            let control_data = {
                content_id: content.id,
                mode: types.TIMELINE_TOOL,
                data: {
                    isPlay: isPlay,
                    timeline: timeLine.currentTime,
                },
            };

            updateControl(types.TIMELINE_TOOL, control_data);
        }
    };

    const handlePreviousChapter = e => {
        if (!timeLine.totalTime) return;
        let chapters = content.subContents;
        let idx = chapters.findIndex(el => el.id === activeChapter.id);
        if (idx === 0) return;
        let time = chapters[idx - 1].timestamp.split(':');
        let seconds = +time[0] * 60 * 60 + +time[1] * 60 + +time[2];
        handleChangeTime(seconds);
        setActiveChapter(chapters[idx - 1]);
        handleVideoChapterNotificationOpen(chapters[idx - 1].title);
    };

    const handleNextChapter = e => {
        if (!timeLine.totalTime) return;
        let chapters = content.subContents;
        let idx = chapters.findIndex(el => el.id === activeChapter.id);
        if (idx === chapters.length - 1) return;
        let time = chapters[idx + 1].timestamp.split(':');
        let seconds = +time[0] * 60 * 60 + +time[1] * 60 + +time[2];
        handleChangeTime(seconds);
        setActiveChapter(chapters[idx + 1]);
        handleVideoChapterNotificationOpen(chapters[idx + 1].title);
    };

    // const handleFastBackward = e => {
    //     const observedVideoElement = ref && ref.current;
    //     let changeTime = timeLine.currentTime - 10;
    //     if (timeLine.currentTime - 10 <= 0) {
    //         changeTime = 0;
    //     }

    //     let control_data = {
    //         content_id: content.id,
    //         mode: types.TIMELINE_TOOL,
    //         data: {
    //             isPlay: isPlay,
    //             timeline: changeTime,
    //         },
    //     };
    //     updateControl(types.TIMELINE_TOOL, control_data);
    //     observedVideoElement.currentTime = changeTime;
    // };

    // const handleFastForward = e => {
    //     const observedVideoElement = ref && ref.current;
    //     let changeTime = timeLine.currentTime + 10;
    //     if (timeLine.currentTime + 10 >= timeLine.totalTime) {
    //         changeTime = timeLine.totalTime;
    //     }

    //     let control_data = {
    //         content_id: content.id,
    //         mode: types.TIMELINE_TOOL,
    //         data: {
    //             isPlay: isPlay,
    //             timeline: changeTime,
    //         },
    //     };
    //     updateControl(types.TIMELINE_TOOL, control_data);
    //     observedVideoElement.currentTime = changeTime;
    // };

    const handleEnded = () => {
        const observedVideoElement = ref && ref.current;
        setIsPlay(false);
        observedVideoElement.pause();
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
            setActiveChapter(content.subContents[content.subContents.length - 1]);
        handlePlayChange((seconds / timeLine.totalTime) * 100);
        const observedVideoElement = ref && ref.current;
        if (isControl && observedVideoElement) {
            let control_data = {
                content_id: content.id,
                mode: types.TIMELINE_TOOL,
                data: {
                    state: true,
                    timeline: observedVideoElement.currentTime,
                },
            };
            updateControl(types.TIMELINE_TOOL, control_data);
            applyControl(control_data);
        }
    };

    const videoSidebarValue = () => {
        if (!timeLine.currentTime || !timeLine.totalTime) return 0;
        return (timeLine.currentTime / timeLine.totalTime) * 100;
    };

    const handleUploadContent = async values => {
        try {
            let axiosConfig = await checkTokenExpire();

            const DBrequest = await axios.post(
                '/api/resource',
                {
                    company_id: space.companyId,
                    privacy_level: space.privacyLevel,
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
            await convertResizeThumbnail(values.blob, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(async data => {
                formData.append('thumbnailFile', data.file);
            });
            formData.append('id', result);
            formData.append('type', types.QUICK_CAPTURE_TOOL);

            if (axiosConfig) {
                let timestamp = null;
                axiosConfig.onUploadProgress = progressEvent => {
                    timestamp = !timestamp ? Date.now() : timestamp;
                    const timeElapsed = Date.now() - timestamp;
                    const uploadSpeed = (progressEvent.loaded / (timeElapsed / 1000)).toFixed(2);
                    let value = Math.round((progressEvent.loaded * 100) / progressEvent.total);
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
        <>
            <div
                className="VideoViewer"
                style={{ paddingLeft: isChapterOpen === true ? '320px' : '' }}
                onMouseEnter={() => setIsTimeDisplay(true)}
                onMouseLeave={() => setIsTimeDisplay(false)}
            >
                {ref && ref.current && isChapterOpen && (
                    <ChapterViewer
                        content={content}
                        isControl={isControl}
                        onChangeTime={handleChangeTime}
                        onClose={onClickChapterButton}
                        time={ref.current.currentTime.toFixed(5)}
                        total={timeLine.totalTime}
                        handleVideoChapterNotificationOpen={handleVideoChapterNotificationOpen}
                        renderContentsOption={renderContentsOption}
                        isChapterOpen={isChapterOpen}
                        setActiveChapter={setActiveChapter}
                        activeChapter={activeChapter}
                    />
                )}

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
                        id={'VideoViewer_' + content.id}
                        crossOrigin="anonymous"
                        ref={ref}
                        onTimeUpdate={addTimeUpdate}
                        onLoadedData={initVideo}
                        onEnded={handleEnded}
                        playsInline
                    >
                        <source src={content.info.url} type="video/mp4" />
                    </video>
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
                        {timeLine.totalTime && (
                            <div className="duration">
                                {handleTimeToIsoString(timeLine.totalTime)}
                            </div>
                        )}
                    </div>
                ) : null}
                {isTimeDisplay === true || !isPlay ? (
                    <VideoSiderBar
                        isControl={isControl}
                        isThumb={true}
                        onPlayChange={handlePlayChange}
                        onPlayChangeCommitted={handlePlayChangeCommitted}
                        value={videoSidebarValue()}
                        onClick={e => {
                            e.stopPropagation();
                        }}
                    />
                ) : null}
                <div className="BottomFrame">
                    {content.subContents && content.subContents.length > 0 ? (
                        <>
                            {isControl === true && (
                                <button
                                    className="Button"
                                    onClick={e => {
                                        handlePreviousChapter();
                                        e.stopPropagation();
                                    }}
                                    disabled={
                                        activeChapter &&
                                        activeChapter.id === content.subContents[0]?.id
                                    }
                                >
                                    <PreviousIcon size={32} color="#FFFFFF" />
                                    <label className="ButtonText3">Previous</label>
                                </button>
                            )}

                            <label className="Body1 ChapterTitle">
                                {activeChapter && activeChapter.title}
                            </label>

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
                                            content.subContents[content.subContents.length - 1]?.id
                                    }
                                >
                                    <NextIcon size={32} color="#FFFFFF" />
                                    <label className="ButtonText3">Next</label>
                                </button>
                            )}
                        </>
                    ) : null}
                </div>
                {isLoading && <PageLoading />}
            </div>
        </>
    );
};

export default VideoViewer;
