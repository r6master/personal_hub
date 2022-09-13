import * as React from 'react';
import '../../../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import ToolBar from '../ToolBar/ToolBar';
import { addControl, updateControl } from '../../../socket';
import { setSpaceToolBarOption } from '../../../../../../actions';
import FastForward from '../../../../../Common/Icon/FastForward';
import FastBackward from '../../../../../Common/Icon/FastBackward';
import Bookmark from '../../../../../Common/Icon/Bookmark';
import Cross from '../../../../../Common/Button/Cross';

const VideoViewer = props => {
    const { content, isControl } = props;
    const dispatch = useDispatch();
    const ref = React.useRef(null);
    const fastForwardRef = React.useRef(null);
    const fastBackwardRef = React.useRef(null);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const contentControl = useSelector(state => state.content_control);
    const [timeLine, setTimeLine] = React.useState({
        state: types.PAUSE_TOOL,
        currentTime: 0,
        totalTime: 0,
    });
    const [isPlay, setIsPlay] = React.useState(false);
    const [isTimeStampOpen, setIsTimeStampOpen] = React.useState(false);
    const [selectedChapter, setSelectedChapter] = React.useState(null);

    // initialize
    React.useEffect(() => {
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.WAND_TOOL,
                option: null,
            }),
        );

        if (content.data.chapter) setSelectedChapter(content.data.chapter[0]);
    }, [ref.current]);

    React.useEffect(() => {
        if (contentControl.control.content_id !== content.id) return;

        if (contentControl.control.mode === types.TIMELINE_TOOL) {
            applyControl(contentControl.control);
        }
    }, [contentControl]);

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
    };

    const checkActiveChapter = (currentTime, chapters) => {
        if (currentTime < chapters[0].time) return setSelectedChapter(chapters[0]);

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
            checkActiveChapter(observedVideoElement.currentTime, content.data.chapter);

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
        } else if (element.data.state === types.PAUSE_TOOL) {
            observedVideoElement.currentTime = element.data.timeline;
            observedVideoElement.pause();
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
        fastBackwardRef.current.classList.remove('LeftTouchScreen');
        setTimeout(() => {
            fastBackwardRef.current.classList.add('LeftTouchScreen');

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
        }, 100);
    };

    const handleFastForward = e => {
        const observedVideoElement = ref && ref.current;
        fastForwardRef.current.classList.remove('RightTouchScreen');
        setTimeout(() => {
            fastForwardRef.current.classList.add('RightTouchScreen');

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
        }, 100);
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
        setIsTimeStampOpen(!isTimeStampOpen);
    };

    const renderChapter = () => {
        const handleChapterClick = chapterTime => {
            const observedVideoElement = ref && ref.current;
            observedVideoElement.currentTime = chapterTime;
        };

        return (
            <>
                {isTimeStampOpen && (
                    <>
                        <div className="TimeStampContainer">
                            <div className="TimeStampHeader Body1">
                                <span>Time Stamp</span>
                                <Cross size="14" onClick={handleTimeStampOpen} />
                            </div>
                            <ul className="TimeStampBody">
                                {content.data.chapter &&
                                    content.data.chapter.map(({ time, title }) => {
                                        return (
                                            <>
                                                <li
                                                    className={
                                                        time === selectedChapter.time
                                                            ? 'TimeStampBox ActiveChapter'
                                                            : 'TimeStampBox'
                                                    }
                                                    onClick={() => handleChapterClick(time)}
                                                >
                                                    <div className="ChapterTime Caption1">
                                                        {time}
                                                    </div>
                                                    <span className="Body1">
                                                        {title}
                                                    </span>
                                                </li>
                                            </>
                                        );
                                    })}
                            </ul>
                        </div>
                        <div className="TimeStampDescriptionBox">
                            <span>{selectedChapter.description}</span>
                        </div>
                    </>
                )}
            </>
        );
    };

    return (
        <>
            <div className="VideoViewer">
                <div className="TimeStampButton" onClick={handleTimeStampOpen}>
                    <Bookmark color={'white'} />
                </div>
                {content.data.chapter && renderChapter()}
                <video
                    src={content.url}
                    ref={ref}
                    onTimeUpdate={addTimeUpdate}
                    onLoadedData={initVideo}
                    onEnded={handleEnded}
                ></video>
                {Object.keys(toolBarOption).length !== 0 && isControl && (
                    <ToolBar
                        toolType={types.VIDEO_TOOL}
                        content={content}
                        timeLine={timeLine}
                        onPlay={handleVideoPlay}
                        onPlayChange={handlePlayChange}
                        onPlayChangeCommitted={handlePlayChangeCommitted}
                        isPlay={isPlay}
                    />
                )}
                {isControl && (
                    <>
                        <div
                            className="LeftTouchScreenBefore"
                            ref={fastBackwardRef}
                            onDoubleClick={handleFastBackward}
                        >
                            <FastForward width="9.875rem" height="3.75rem" />
                        </div>
                        <div
                            className="RightTouchScreenBefore"
                            ref={fastForwardRef}
                            onDoubleClick={handleFastForward}
                        >
                            <FastBackward width="9.875rem" height="3.75rem" />
                        </div>
                    </>
                )}
            </div>
        </>
    );
};

export default VideoViewer;
