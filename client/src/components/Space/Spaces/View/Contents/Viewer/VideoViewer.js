import * as React from 'react';
import '../../../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import ToolBar from '../ToolBar/ToolBar';
import { addControl } from '../../../socket';
import { setSpaceToolBarOption, setContentControl } from '../../../../../../actions';

const VideoViewer = props => {
    const { content, isControl } = props;
    const dispatch = useDispatch();
    const ref = React.useRef(null);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const contentControl = useSelector(state => state.content_control);
    const [timeLine, setTimeLine] = React.useState({
        currentTime: 0,
        totalTime: 0,
    });

    // initialize
    React.useEffect(() => {
        return () => {
            handleVideoPlay(false);
            console.log(timeLine.currentTime);
        };
    }, []);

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
        if (contentControl.control.mode === types.PLAY_TOOL) {
            applyControl(contentControl.control);
        }
    }, [contentControl]);

    const initVideo = () => {
        const observedVideoElement = ref && ref.current;
        const control_play =
            content.controls !== null
                ? content.controls
                      .map(element => {
                          return JSON.parse(element);
                      })
                      .find(element => element.mode === types.PLAY_TOOL)
                : null;
        if (observedVideoElement) {
            if (control_play) applyControl(control_play);
            setTimeLine({
                ...timeLine,
                totalTime: observedVideoElement.duration,
            });
        }
    };

    // 동영상 시간 업데이트 함수
    const addTimeUpdate = () => {
        const observedVideoElement = ref && ref.current;
        if (observedVideoElement) {
            setTimeLine({
                ...timeLine,
                currentTime: observedVideoElement.currentTime,
            });
        }
    };

    const handleVideoPlay = value => {
        let state = null;
        if (value) {
            state = types.RESUME_TOOL;
        } else {
            state = types.PAUSE_TOOL;
        }

        let control_data = {
            content_id: content.id,
            mode: types.PLAY_TOOL,
            data: { state: state, timeline: timeLine.currentTime },
        };
        addControl(control_data);
    };

    const applyControl = element => {
        const observedVideoElement = ref && ref.current;
        if (element.data.state === types.RESUME_TOOL) {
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
                mode: types.PLAY_TOOL,
                data: {
                    state: !observedVideoElement.paused ? types.RESUME_TOOL : types.PAUSE_TOOL,
                    timeline: timeLine.currentTime,
                },
            };
            addControl(control_data);
        }
    };

    return (
        <>
            <div className="VideoViewer">
                <video
                    src={content.url}
                    ref={ref}
                    onTimeUpdate={addTimeUpdate}
                    onLoadedData={initVideo}
                ></video>
                {Object.keys(toolBarOption).length !== 0 && isControl && (
                    <ToolBar
                        toolType={types.VIDEO_TOOL}
                        content={content}
                        timeLine={timeLine}
                        onPlay={handleVideoPlay}
                        onPlayChange={handlePlayChange}
                        onPlayChangeCommitted={handlePlayChangeCommitted}
                    />
                )}
                <div className='LeftTouchScreen'>

                </div>
                <div className='LeftTouchScreen'>

                </div>
            </div>
        </>
    );
};

export default VideoViewer;
