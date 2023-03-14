import * as React from 'react';
import '../../../Style/Space.css';
import { ActionCreators } from 'redux-undo';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import ToolBar from '../../ToolBar/ToolBar';
import Bookmark from '../../../../Common/Icon/Bookmark';
import PreviousIcon from '../../../../Common/Icon/Previous';
import NextIcon from '../../../../Common/Icon/Next';
import ChapterToolBar from './ChapterToolBar';
import VideoSiderBar from '../../../../Common/ETC/VideoSiderBar';
import { fabric } from 'fabric';
import { v4 as uuid_v4 } from 'uuid';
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
} from '../../../socket';
import {
    addContentMarkUps,
    resetContentMarkUps,
    removeContentMarkUps,
    setSpaceToolBarOption,
    updateSpaceContentMarkup,
    removeSpaceContentMarkup,
    resetSpaceContentMarkup,
} from '../../../../../actions';
import Play from '../../../../Common/Icon/Play';

const VideoViewer = props => {
    const { content, isControl, isChapterOpen, onClickChapterButton } = props;
    const dispatch = useDispatch();
    const ref = React.useRef(null);
    const videoViewerRef = React.useRef(null);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const contentControl = useSelector(state => state.content_control);
    const contentMarkup = useSelector(state => state.content_markup);
    const contentMarkups = useSelector(state => state.content_markups);
    const currentUser = useSelector(state => state.current_user);
    const [timeLine, setTimeLine] = React.useState({
        state: types.PAUSE_TOOL,
        currentTime: 0,
        totalTime: 0,
    });
    const [isPlay, setIsPlay] = React.useState(false);
    // const [isChapterOpen, setIsChapterOpen] = React.useState(false);
    const [selectedChapter, setSelectedChapter] = React.useState(null);
    const [fabricObject, setFabricObject] = React.useState(null);
    const [isToolBar, setIsToolBar] = React.useState(false);
    const [isControlIcon, setIsControlIcon] = React.useState(false);
    const resizeContentInfo = React.useRef(content);
    const [screen, setScreen] = React.useState({
        width: 0,
        height: 0,
    });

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
        return () => {
            if (fabricObject && fabricObject.getContext()) {
                fabricObject.setWidth(1);
                fabricObject.setHeight(1);
                fabricObject.getContext().clearRect(0, 0, 1, 1);
            }
        };
    }, [fabricObject]);

    // initialize
    React.useEffect(() => {
        if (!content.activate) {
            setIsControlIcon(false);
            if (document.getElementById('video-' + content.id)) {
                setFabricObject(null);
                document.getElementById('video-' + content.id).remove();
            }
            const observedVideoElement = ref && ref.current;
            observedVideoElement.pause();
        } else {
            initVideo();
        }
    }, [content.activate]);

    React.useEffect(() => {
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [ref.current]);

    React.useEffect(() => {
        // initFabric();
    }, [screen]);

    // markup 동기화 logic
    React.useEffect(() => {
        if (fabricObject === null) return;
        if (contentMarkup.content_markup.content_id !== content.id) return;
        fabricObject.off('object:added');
        fabricObject.off('object:removed');

        if (
            contentMarkup.content_markup.mode === types.PEN_TOOL ||
            contentMarkup.content_markup.mode === types.HIGHLIGHT_TOOL
        ) {
            addObject(fabricObject, contentMarkup.content_markup);
            dispatch(updateSpaceContentMarkup(contentMarkup.content_markup));
        }

        if (contentMarkup.content_markup.mode === types.CLEAN_TOOL) {
            cleanObject();
            dispatch(resetSpaceContentMarkup(content.id));
        }

        if (contentMarkup.content_markup.mode === types.ERASER_TOOL) {
            removeObject(contentMarkup.content_markup.id);
            dispatch(removeSpaceContentMarkup(contentMarkup.content_markup));
        }

        fabricObject.on('object:added', handleAddedObject);
        fabricObject.on('object:removed', hadleRemoveObject);
        fabricObject.renderAll();
    }, [contentMarkup]);

    //control
    React.useEffect(() => {
        if (contentControl.control.content_id !== content.id || isControl) return;

        if (contentControl.control.mode === types.TIMELINE_TOOL) {
            applyControl(contentControl.control);
        }
    }, [contentControl]);

    React.useEffect(() => {
        if (!isPlay) {
            // initFabric();
        } else {
            if (document.getElementById('video-' + content.id)) {
                document.getElementById('video-' + content.id).remove();
                handleReset();
            }
        }
    }, [isPlay]);

    //toolbar option이 변경되었을때 tool option 설정
    React.useEffect(() => {
        if (fabricObject === null || !isControl) return;
        try {
            eventOff();
            fabricObject.on('object:added', handleAddedObject);
            fabricObject.on('object:removed', hadleRemoveObject);

            if (toolBarOption.mode === types.PEN_TOOL) {
                fabricObject.isDrawingMode = true;
                fabricObject.freeDrawingBrush = new fabric.PencilBrush(fabricObject);
                let brush = fabricObject.freeDrawingBrush;
                brush.color = toolBarOption.option.color.colorCode;
                brush.width = toolBarOption.option.weight * 4 + 5;
            }

            if (toolBarOption.mode === types.HIGHLIGHT_TOOL) {
                fabricObject.isDrawingMode = true;
                fabricObject.freeDrawingBrush = new fabric.PencilBrush(fabricObject);
                let brush = fabricObject.freeDrawingBrush;
                brush.color = toolBarOption.option.color.colorACode;
                brush.width = toolBarOption.option.weight * 4 + 15;
            }

            if (toolBarOption.mode === types.ERASER_TOOL) {
                fabricObject.freeDrawingBrush = new fabric.EraserBrush(fabricObject);
                fabricObject.freeDrawingBrush.width = 5;
                fabricObject.freeDrawingBrush.color = 'white';
                fabricObject.isDrawingMode = true;
                fabricObject.on('erasing:end', ({ targets, drawables }) => {
                    let removeMarkupIds = [];
                    for (const obj of targets) {
                        fabricObject.remove(obj);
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
    }, [toolBarOption]);

    const eventOff = () => {
        fabricObject.defaultCursor = 'default';
        fabricObject.off('mouse:up');
        fabricObject.off('mouse:down');
        fabricObject.off('mouse:move');
        fabricObject.off('erasing:end');
        fabricObject.off('object:added');
        fabricObject.off('object:removed');
        fabricObject.requestRenderAll();
        fabricObject.isDrawingMode = false;
        fabricObject.selection = false;
        fabricObject.getObjects().forEach(function (o) {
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
            type: toolBarOption.mode,
            selectable: false,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            absolutePositioned: true,
        });

        fabricObject.renderAll();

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
                mode: toolBarOption.mode,
                attribute: {
                    weight: (e.target.strokeWidth - 5) / 4,
                    color: colorCodeToColor(e.target.stroke).type,
                },
                data: {
                    points: pathToCoordinateRatio(
                        e.target.path,
                        fabricObject.getWidth(),
                        fabricObject.getHeight(),
                    ),
                },
            };
        }
        if (e.target.type === types.HIGHLIGHT_TOOL) {
            result = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    weight: (e.target.strokeWidth - 15) / 4,
                    color: colorCodeToColor(e.target.stroke).type,
                },
                data: {
                    points: pathToCoordinateRatio(
                        e.target.path,
                        fabricObject.getWidth(),
                        fabricObject.getHeight(),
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
        fabricObject.getObjects().forEach(function (o) {
            if (o.id === id) {
                fabricObject.remove(o);
                fabricObject.renderAll();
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
        div.className = `video-canvas video-canvas-${content.id}`;
        div.id = 'video-' + content.id;
        videoViewerRef.current.appendChild(div);
        const originCanvas = document.createElement('canvas');
        originCanvas.id = 'video-' + content.id + '-canvas';
        div.appendChild(originCanvas);
        div.onclick = e => {
            e.stopPropagation();
        };

        const canvas = new fabric.Canvas(originCanvas.id);

        canvas.setWidth(ref.current.videoWidth * ratio);
        canvas.setHeight(ref.current.videoHeight * ratio);

        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());

        if (content.markups.length !== 0) {
            for (let i = 0; i < content.markups.length; i++) {
                dispatch(addContentMarkUps(content.markups[i]));
                addObject(canvas, content.markups[i]);
            }
        }

        canvas.renderAll.bind(canvas);

        setFabricObject(canvas);

        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.PEN_TOOL,
                option: {
                    weight: types.SIZE_MIDDLE,
                    color: types.MARK_UP_COLOR_BLUE,
                },
            }),
        );
    };

    const initVideo = () => {
        const observedVideoElement = ref && ref.current;
        let control_play = null;

        if (content.controls) {
            control_play =
                content.controls !== null
                    ? content.controls.find(element => {
                          if (element && element.mode === types.TIMELINE_TOOL) return element;
                      })
                    : [];
        }

        if (observedVideoElement) {
            if (control_play) applyControl(control_play);
            setTimeLine({
                ...timeLine,
                totalTime: observedVideoElement.duration,
            });
        }

        if (!isPlay) {
            // initFabric();
        }
    };

    /** undo, redo, clean */
    const cleanObject = () => {
        try {
            fabricObject.getObjects().forEach(function (o) {
                if (o.type !== types.IMAGE_TOOL) fabricObject.remove(o);
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const objectCompareProcess = (sourceArray, targetArray, mode) => {
        fabricObject.off('object:added');
        fabricObject.off('object:removed');
        if (
            (sourceArray.length === 0 && sourceArray.length < targetArray.length) ||
            sourceArray.length < targetArray.length
        ) {
            targetArray.filter(element => {
                if (sourceArray.filter(item => item.id === element.id).length > 0) return;
                let event = types.MARKUP_LINE;
                addMarkup(event, element);
                addObject(fabricObject, element);
            });
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            removeArray.forEach(element => {
                removeMarkup(types.MARKUP_REMOVE, { ...element, mode: types.ERASER_TOOL });
                removeObject(element.id);
            });
        } else if (sourceArray.length === targetArray.length) {
            targetArray.forEach(element => {
                let event = types.MARKUP_LINE;
                updateMarkup(event, element);
                addObject(fabricObject, element);
            });
        }
        fabricObject.on('object:added', handleAddedObject);
        fabricObject.on('object:removed', hadleRemoveObject);
    };

    const handleUndo = () => {
        dispatch(ActionCreators.undo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const PastMarkups = contentMarkups.past[contentMarkups.past.length - 1].content_markups;
        objectCompareProcess(PresentMarkups, PastMarkups, types.UNDO_TOOL);
        fabricObject.discardActiveObject();
    };

    const handleRedo = () => {
        dispatch(ActionCreators.redo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const FutureMarkups = contentMarkups.future[0].content_markups;
        objectCompareProcess(PresentMarkups, FutureMarkups, types.REDO_TOOL);
        fabricObject.discardActiveObject();
    };

    const handleReset = () => {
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
        const activeChapter = chapters.find((chapter, index) => {
            let prevTime = chapters[index]?.timestamp.split(':');
            let nextTime = chapters[index + 1]?.timestamp.split(':');
            const prevSeconds = +prevTime[0] * 60 * 60 + +prevTime[1] * 60 + +prevTime[2];

            if (!nextTime) return chapter;
            const nextSeconds = +nextTime[0] * 60 * 60 + +nextTime[1] * 60 + +nextTime[2];

            if (currentTime > prevSeconds && currentTime < nextSeconds) return chapter;
        });

        if (activeChapter) setSelectedChapter(activeChapter);
    };

    // 동영상 시간 업데이트 함수
    const addTimeUpdate = () => {
        const observedVideoElement = ref && ref.current;
        if (observedVideoElement) {
            checkActiveChapter(observedVideoElement.currentTime, content.data.chapters);

            if (
                isControl &&
                (Math.floor(observedVideoElement.currentTime) % 5 === 0 ||
                    timeLine.totalTime === observedVideoElement.currentTime)
            ) {
                let control_data = {
                    content_id: content.id,
                    mode: types.TIMELINE_TOOL,
                    data: { state: timeLine.state, timeline: observedVideoElement.currentTime },
                };
                updateControl(types.TIMELINE_TOOL, control_data);
            }

            setTimeLine({
                ...timeLine,
                currentTime: observedVideoElement.currentTime,
            });
        }
    };

    const hadleRemoveObject = e => {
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
        let state = null;
        if (value) {
            state = types.PLAY_TOOL;
        } else {
            state = types.PAUSE_TOOL;
        }
        setIsPlay(value);
        setTimeLine({
            ...timeLine,
            state,
        });

        let control_data = {
            content_id: content.id,
            mode: types.TIMELINE_TOOL,
            data: { state: state, timeline: timeLine.currentTime },
        };
        updateControl(types.TIMELINE_TOOL, control_data);
        applyControl(control_data);
    };

    const applyControl = element => {
        const observedVideoElement = ref && ref.current;

        if (element.data.state === types.PLAY_TOOL) {
            observedVideoElement.currentTime = element.data.timeline;
            observedVideoElement.play();
            setIsPlay(true);
        } else if (element.data.state === types.PAUSE_TOOL) {
            observedVideoElement.currentTime = element.data.timeline ? element.data.timeline : null;
            observedVideoElement.pause();
            setIsPlay(false);
        }
    };

    const handlePlayChange = timeline => {
        if (!isControl) return;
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
        if (!isControl) return;
        const observedVideoElement = ref && ref.current;
        if (observedVideoElement) {
            let control_data = {
                content_id: content.id,
                mode: types.TIMELINE_TOOL,
                data: {
                    state: !observedVideoElement.paused ? types.PLAY_TOOL : types.PAUSE_TOOL,
                    timeline: timeLine.currentTime,
                },
            };

            updateControl(types.TIMELINE_TOOL, control_data);
        }
    };

    const handleFastBackward = e => {
        const observedVideoElement = ref && ref.current;
        let changeTime = timeLine.currentTime - 10;
        if (timeLine.currentTime - 10 <= 0) {
            changeTime = 0;
        }

        let control_data = {
            content_id: content.id,
            mode: types.TIMELINE_TOOL,
            data: {
                state: timeLine.state === types.PAUSE_TOOL ? types.PAUSE_TOOL : types.PLAY_TOOL,
                timeline: changeTime,
            },
        };
        updateControl(types.TIMELINE_TOOL, control_data);
        observedVideoElement.currentTime = changeTime;
    };

    const handleFastForward = e => {
        const observedVideoElement = ref && ref.current;
        let changeTime = timeLine.currentTime + 10;
        if (timeLine.currentTime + 10 >= timeLine.totalTime) {
            changeTime = timeLine.totalTime;
        }

        let control_data = {
            content_id: content.id,
            mode: types.TIMELINE_TOOL,
            data: {
                state: timeLine.state === types.PAUSE_TOOL ? types.PAUSE_TOOL : types.PLAY_TOOL,
                timeline: observedVideoElement.currentTime,
            },
        };
        updateControl(types.TIMELINE_TOOL, control_data);
        observedVideoElement.currentTime = changeTime;
    };

    const handleEnded = () => {
        const observedVideoElement = ref && ref.current;
        setIsPlay(false);
        setTimeLine({
            ...timeLine,
            state: types.PAUSE_TOOL,
        });

        let control_data = {
            content_id: content.id,
            mode: types.TIMELINE_TOOL,
            data: {
                state: types.PAUSE_TOOL,
            },
        };

        updateControl(types.TIMELINE_TOOL, control_data);
        observedVideoElement.pause();
    };

    const handleChangeTime = seconds => {
        handlePlayChange((seconds / timeLine.totalTime) * 100);
        const observedVideoElement = ref && ref.current;
        observedVideoElement.play();
        setIsPlay(true);
        if (isControl && observedVideoElement) {
            let control_data = {
                content_id: content.id,
                mode: types.TIMELINE_TOOL,
                data: {
                    state: types.PLAY_TOOL,
                    timeline: observedVideoElement.currentTime,
                },
            };

            updateControl(types.TIMELINE_TOOL, control_data);
            applyControl(control_data);
        }
    };

    return (
        <>
            <div
                className="VideoViewer"
                onClick={() => {
                    setIsToolBar(!isToolBar);
                }}
            >
                {/* {content.data.chapters && content.data.chapters.length > 0 && (
                    <button
                        className="TimeStampButton"
                        onClick={e => {
                            handleTimeStampOpen();
                            e.stopPropagation();
                        }}
                    >
                        <Bookmark color={'#596777'} size={28} />
                    </button>
                )} */}
                {ref && ref.current && isChapterOpen && (
                    <ChapterToolBar
                        content={content}
                        isControl={isControl}
                        onChangeTime={handleChangeTime}
                        onClose={onClickChapterButton}
                        time={ref.current.currentTime}
                    />
                )}

                <div
                    className="Video"
                    ref={videoViewerRef}
                    onClick={e => {
                        handleVideoPlay(!isPlay);
                    }}
                >
                    {isControl && isPlay && isControlIcon && (
                        <button
                            className="PauseButton"
                            onClick={e => {
                                handleVideoPlay();
                                e.stopPropagation();
                            }}
                        >
                            <Play size={50} color="#FFFFFF" />
                        </button>
                    )}
                    {isControl && !isPlay && isControlIcon && (
                        <button
                            className="PauseButton"
                            onClick={e => {
                                handleVideoPlay(!isPlay);
                                e.stopPropagation();
                            }}
                        >
                            <PauseIcon size={50} color="#FFFFFF" />
                        </button>
                    )}
                    <video
                        id={'VideoViewer_' + content.id}
                        src={content.url}
                        ref={ref}
                        onTimeUpdate={addTimeUpdate}
                        onLoadedData={initVideo}
                        onEnded={handleEnded}
                    ></video>
                </div>

                <div
                    className="VideoSliderArea"
                    onClick={e => {
                        e.stopPropagation();
                    }}
                >
                    <div className="TimeLine">
                        {timeLine.currentTime && (
                            <div className="current">
                                {`${new Date(timeLine.currentTime * 1000)
                                    .toISOString()
                                    .substring(14, 19)}`}
                            </div>
                        )}
                        <div>/</div>
                        {timeLine.totalTime && (
                            <div className="duration">
                                {`${new Date(timeLine.totalTime * 1000)
                                    .toISOString()
                                    .substring(14, 19)}`}
                            </div>
                        )}
                    </div>
                    <VideoSiderBar
                        isControl={isControl}
                        isThumb={isToolBar}
                        onPlayChange={handlePlayChange}
                        onPlayChangeCommitted={handlePlayChangeCommitted}
                        value={(timeLine.currentTime / timeLine.totalTime) * 100}
                    />
                </div>

                <div className="BottomFrame">
                    <>
                        {isToolBar && isControl && isPlay && (
                            <button
                                className="Button"
                                onClick={e => {
                                    handleFastBackward();
                                    e.stopPropagation();
                                }}
                            >
                                <PreviousIcon size={32} color="#FFFFFF" />
                                <label className="ButtonText3">Previous</label>
                            </button>
                        )}

                        <label className="Body1 ChapterTitle">
                            {selectedChapter && selectedChapter.title}
                        </label>

                        {/* {!isPlay
                            ? Object.keys(toolBarOption).length !== 0 &&
                              isControl && (
                                  <ToolBar
                                      toolType={types.VIDEO_TOOL}
                                      content={content}
                                      timeLine={timeLine}
                                      onPlay={handleVideoPlay}
                                      isPlay={isPlay}
                                      onUndo={handleUndo}
                                      onRedo={handleRedo}
                                      onReset={handleReset}
                                  />
                              )
                            : isToolBar && (
                                  <label className="Body1 ChapterTitle">
                                      {selectedChapter && selectedChapter.title}
                                  </label>
                              )} */}
                        {isToolBar && isControl && isPlay && (
                            <button
                                className="Button"
                                onClick={e => {
                                    handleFastForward();
                                    e.stopPropagation();
                                }}
                            >
                                <NextIcon size={32} color="#FFFFFF" />
                                <label className="ButtonText3">Next</label>
                            </button>
                        )}
                    </>
                </div>
            </div>
        </>
    );
};

export default VideoViewer;
