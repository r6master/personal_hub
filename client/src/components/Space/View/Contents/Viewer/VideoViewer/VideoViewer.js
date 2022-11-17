import * as React from 'react';
import '../../../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../../type';
import ToolBar from '../../ToolBar/ToolBar';
import { addControl, updateControl } from '../../../../socket';
import { setSpaceToolBarOption } from '../../../../../../actions';
import Bookmark from '../../../../../Common/Icon/Bookmark';
import PreviousIcon from '../../../../../Common/Icon/Previous';
import NextIcon from '../../../../../Common/Icon/Next';
import ChapterToolBar from './ChapterToolBar';
import VideoSiderBar from '../../../../../Common/ETC/VideoSiderBar';
import { fabric } from 'fabric';
import PauseIcon from '../../../../../Common/Icon/Pause';

const VideoViewer = props => {
    const { content, isControl } = props;
    const dispatch = useDispatch();
    const ref = React.useRef(null);
    const videoViewerRef = React.useRef(null);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const contentControl = useSelector(state => state.content_control);
    const [timeLine, setTimeLine] = React.useState({
        state: types.PAUSE_TOOL,
        currentTime: 0,
        totalTime: 0,
    });
    const [isPlay, setIsPlay] = React.useState(false);
    const [isChapterOpen, setIsChapterOpen] = React.useState(false);
    const [selectedChapter, setSelectedChapter] = React.useState(null);
    const [fabricObject, setFabricObject] = React.useState(null);
    const [isToolBar, setIsToolBar] = React.useState(false);

    // initialize
    React.useEffect(() => {
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.WAND_TOOL,
                option: null,
            }),
        );
    }, [ref.current]);

    React.useEffect(() => {
        if (contentControl.control.content_id !== content.id) return;

        if (contentControl.control.mode === types.TIMELINE_TOOL) {
            applyControl(contentControl.control);
        }
    }, [contentControl]);

    React.useEffect(() => {
        if (!isPlay) {
            initFabric();
        }
    }, [isPlay]);

    const getRatio = (width, height) => {
        let ratio = 1;

        let widthRatio = ref.current.clientWidth / width;
        if (height * ratio > ref.current.height) {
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

        const canvas = new fabric.Canvas(originCanvas.id, {
            width: ref.current.videoWidth * ratio,
            height: ref.current.videoHeight * ratio,
        });
        setFabricObject(canvas);
    };

    const initVideo = () => {
        const observedVideoElement = ref && ref.current;
        let control_play = null;

        let control_data = {
            content_id: content.id,
            mode: types.TIMELINE_TOOL,
            data: {
                state: types.PAUSE_TOOL,
                timeline: 0,
            },
        };

        if (content.controls) {
            control_play =
                content.controls !== null
                    ? content.controls
                          .map(element => {
                              if (typeof element === 'object') return element;
                          })
                          .find(element => {
                              if (element && element.mode === types.TIMELINE_TOOL) return element;
                          })
                    : [];
            if (control_play) {
                control_data = {
                    ...control_data,
                    data: {
                        state: types.PAUSE_TOOL,
                        timeline: control_play.data.timeline,
                    },
                };
                updateControl(control_data);
            }
        } else {
            addControl(control_data);
        }

        if (observedVideoElement) {
            if (control_play) applyControl(control_play);
            setTimeLine({
                ...timeLine,
                totalTime: observedVideoElement.duration,
            });
        }

        if (!isPlay) {
            initFabric();
        }
    };

    const checkActiveChapter = (currentTime, chapters) => {
        if (chapters && chapters.length > 0 && currentTime < chapters[0].timestamp)
            return setSelectedChapter(chapters[0]);

        const activeChapter = chapters.find((chapter, index) => {
            if (!chapter[index + 1]) return chapter[index];
            return currentTime < chapter[index + 1]?.time;
        });

        setSelectedChapter(activeChapter);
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
                    data: { state: types.PLAYING_TOOL, timeline: observedVideoElement.currentTime },
                };
                updateControl(control_data);
            }

            setTimeLine({
                ...timeLine,
                currentTime: observedVideoElement.currentTime,
            });
        }
    };

    const handleVideoPlay = value => {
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
        updateControl(control_data);
    };

    const applyControl = element => {
        const observedVideoElement = ref && ref.current;

        if (element.data.state === types.PLAY_TOOL) {
            observedVideoElement.currentTime = element.data.timeline;
            observedVideoElement.play();
            setIsPlay(true);
        } else if (element.data.state === types.PAUSE_TOOL) {
            observedVideoElement.currentTime = element.data.timeline;
            observedVideoElement.pause();
            setIsPlay(false);
        }
    };

    const handlePlayChange = timeline => {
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

            updateControl(control_data);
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
        updateControl(control_data);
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
                timeline: changeTime,
            },
        };
        updateControl(control_data);
        observedVideoElement.currentTime = changeTime;
    };

    const handleEnded = () => {
        const observedVideoElement = ref && ref.current;
        setIsPlay(false);
        setTimeLine({
            ...timeLine,
            state: types.PAUSE_TOOL,
        });
        observedVideoElement.pause();
    };

    const handleTimeStampOpen = () => {
        setIsChapterOpen(!isChapterOpen);
    };

    const handleChangeTime = seconds => {
        handlePlayChange((seconds / timeLine.totalTime) * 100);
        const observedVideoElement = ref && ref.current;
        observedVideoElement.play();
        setIsPlay(true);
        if (observedVideoElement) {
            let control_data = {
                content_id: content.id,
                mode: types.TIMELINE_TOOL,
                data: {
                    state: types.PLAY_TOOL,
                    timeline: observedVideoElement.currentTime,
                },
            };

            updateControl(control_data);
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
                {content.data.chapters && content.data.chapters.length > 0 && (
                    <button className="TimeStampButton" onClick={handleTimeStampOpen}>
                        <Bookmark color={'#596777'} size={28} />
                    </button>
                )}
                {ref && ref.current && isChapterOpen && (
                    <ChapterToolBar
                        content={content}
                        isControl={isControl}
                        onChangeTime={handleChangeTime}
                        onClose={handleTimeStampOpen}
                        time={ref.current.currentTime}
                    />
                )}

                <div className="Video" ref={videoViewerRef}>
                    {isPlay && isToolBar && (
                        <button
                            className="PauseButton"
                            onClick={e => {
                                handleVideoPlay(!isPlay);
                                e.stopPropagation();
                            }}
                        >
                            <PauseIcon size={100} color="#FFFFFF" />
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

                <div className="VideoSliderArea">
                    {isToolBar && (
                        <div className="TimeLine">
                            <div className="current">
                                {`${new Date(timeLine.currentTime * 1000)
                                    .toISOString()
                                    .substring(14, 19)} `}
                            </div>
                            <div>/</div>
                            <div className="duration">
                                {`${new Date(timeLine.totalTime * 1000)
                                    .toISOString()
                                    .substring(14, 19)}`}
                            </div>
                        </div>
                    )}
                    <VideoSiderBar
                        isThumb={isToolBar}
                        onPlayChange={handlePlayChange}
                        onPlayChangeCommitted={handlePlayChangeCommitted}
                        value={(timeLine.currentTime / timeLine.totalTime) * 100}
                    />
                </div>

                <div className="BottomFrame">
                    {isToolBar && (
                        <>
                            {isPlay && (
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
                            {!isPlay ? (
                                Object.keys(toolBarOption).length !== 0 &&
                                isControl && (
                                    <ToolBar
                                        toolType={types.VIDEO_TOOL}
                                        content={content}
                                        timeLine={timeLine}
                                        onPlay={handleVideoPlay}
                                        isPlay={isPlay}
                                    />
                                )
                            ) : (
                                <label className="Body1 ChapterTitle">
                                    Repeat for the other 4 blades
                                </label>
                            )}
                            {isPlay && (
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
                    )}
                </div>
            </div>
        </>
    );
};

export default VideoViewer;
