import * as React from 'react';
import '../../../../Style/Spaces.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import ToolBar from '../ToolBar/ToolBar';
import SubTextToolBar from '../ToolBar/SubTextToolBar';
import { v4 as uuid_v4 } from 'uuid';
import { addMarkup, updateMarkup, removeMarkup, clearMarkups } from '../../../socket';
import { sendDataDataChannel } from '../../../webrtcSocket';
import {
    addContentMarkUps,
    updateContentMarkUps,
    resetContentMarkUps,
    removeContentMarkUps,
    setSpaceToolBarOption,
    updateSpaceContentMarkup,
    removeSpaceContentMarkup,
    resetSpaceContentMarkup,
} from '../../../../../../actions';
import { ActionCreators } from 'redux-undo';
import {
    coordinateToPath,
    pathToCoordinate,
    colorCodeToColor,
    colorTypeToColor,
} from '../../../../../../utils/convertDrawValue';
import PageLoading from '../../../../../Common/ETC/PageLoading';

const VideoViewer = props => {
    const { content, isControl } = props;
    const dispatch = useDispatch();
    const ref = React.useRef(null);
    const [nowPlaying, setNowPlaying] = React.useState(false);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const [timeLine, setTimeLine] = React.useState({
        currentTime: 0,
        totalTime: 0,
    });

    // initialize
    React.useEffect(() => {
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.WAND_TOOL,
                option: null,
            }),
        );
        return () => {};
    }, []);

    React.useEffect(() => {
        const observedVideoElement = ref && ref.current;
        if (observedVideoElement) {
            setNowPlaying(true);
            observedVideoElement.play();
        }
    }, [ref.current]);

    // 동영상 시간 업데이트 함수
    const addTimeUpdate = () => {
        const observedVideoElement = ref && ref.current;
        if (observedVideoElement) {
            setTimeLine({
                totalTime: observedVideoElement.duration,
                currentTime: observedVideoElement.currentTime,
            });
            console.log((timeLine.currentTime / timeLine.totalTime) * 100);
        }
    };

    return (
        <>
            <video src={content.url} ref={ref} onTimeUpdate={addTimeUpdate} controls></video>
            <div id="current">
                {new Date(timeLine.currentTime * 1000).toISOString().substring(14, 19)}
            </div>
            <div id="duration">
                {new Date(timeLine.totalTime * 1000).toISOString().substring(14, 19)}
            </div>
            {Object.keys(toolBarOption).length !== 0 && isControl && (
                <ToolBar toolType={types.VIDEO_TOOL} content={content} timeLine={timeLine} />
            )}
        </>
    );
};

export default VideoViewer;
