import * as React from 'react';
import '../../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import { sendDataDataChannel } from '../../../webrtcSocket';
import * as types from '../../../type';
import ToolBar from '../ToolBar/ToolBar';
import { setContentMarkUp, setSpaceToolBarOption } from '../../../../../actions';
import { ActionCreators } from 'redux-undo';
import { addControl } from '../../../socket';
import InfoNotification from '../../../../Common/ETC/InfoNotification';

const RemoveCamViewer = props => {
    const { content, isControl, is2DMode } = props;
    const touchRef = React.useRef(null);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const contentControl = useSelector(state => state.content_control);
    const [isDragMove, setIsDragMove] = React.useState(false);
    const [zoom, setZoom] = React.useState(100);
    const [notification, setNotification] = React.useState({
        values: '',
        isOpen: false,
    });
    const [isPenDrawMode, setIsPenDrawMode] = React.useState(false);
    const [tempPoints, setTempPoints] = React.useState(null);
    const [pauseScreenSize, setPauseScreenSize] = React.useState({
        width: null,
        height: null,
    });
    const [isPlay, setIsPlay] = React.useState(false);
    const dispatch = useDispatch();

    React.useEffect(() => {
        if (contentControl.control.mode === types.PLAY_TOOL) {
            setIsPlay(contentControl.control.data.isPlay);
        }
    }, [contentControl]);

    React.useEffect(() => {
        if (content.module_name === 'zinnoGLASS') return;

        sendDataDataChannel(
            JSON.stringify({
                content_id: content.id,
                mode: types.PLAY_TOOL,
                data: {
                    isPlay: !is2DMode,
                },
            }),
            content.user_id,
        );

        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.PEN_TOOL,
                option: {
                    weight: types.SIZE_MIDDLE,
                    color: types.MARK_UP_COLOR_GREEN,
                    plane_mode: types.BY_SURFACE,
                },
            }),
        );
    }, [is2DMode]);

    // control 동기화 logic
    React.useEffect(() => {
        if (contentControl.control.content_id !== content.id) return;

        if (contentControl.control.mode === types.ZOOM_TOOL) {
            const zoom =  Math.round(contentControl.control.data.ratio * 100) / 100 * 100;
            setZoom(zoom);
        }
    }, [contentControl]);

    React.useEffect(() => {
        return () => {
            setPauseScreenSize({
                width: null,
                height: null,
            });
            delete window.isDrawPen;
        };
    }, []);

    //화면 load시 tool 세팅
    React.useEffect(() => {
        if (toolBarOption === {}) return;
        sendDataDataChannel(
            JSON.stringify({ ...toolBarOption, content_id: content.id }),
            content.user_id,
        );
    }, [webRTCOption]);

    React.useEffect(() => {
        if (toolBarOption === {}) return;

        if (toolBarOption.mode === types.TEXT_TOOL) {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    mode: toolBarOption.mode,
                    attribute: {
                        align: toolBarOption.option.align,
                        color: toolBarOption.option.color.type,
                    },
                    data: {
                        text: toolBarOption.option.text,
                    },
                }),
                content.user_id,
            );
        } else if (
            toolBarOption.mode === types.PEN_TOOL ||
            toolBarOption.mode === types.HIGHLIGHT_TOOL
        ) {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    id: null,
                    mode: toolBarOption.mode,
                    attribute: { ...toolBarOption.option, color: toolBarOption.option.color.type },
                    data: null,
                }),
                content.user_id,
            );
        } else {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    id: null,
                    mode: toolBarOption.mode,
                    attribute: toolBarOption.option,
                    data: null,
                }),
                content.user_id,
            );
        }
    }, [toolBarOption]);

    const handleZoom = zoom => {
        let result = Math.round(zoom);
        let control_data = {
            content_id: content.id,
            mode: types.ZOOM_TOOL,
            data: { ratio: zoom * 0.01 },
        };

        addControl(control_data);

        setNotification({
            value: parseInt(result) + '%',
            isOpen: true,
        });

        setTimeout(() => {
            setNotification({
                value: parseInt(result) + '%',
                isOpen: false,
            });
        }, 500);
    };

    const getCoordinates = e => {
        let x = e.nativeEvent.offsetX / touchRef.current.offsetWidth;
        let y = e.nativeEvent.offsetY / touchRef.current.offsetHeight;

        if (pauseScreenSize.width) x = e.nativeEvent.offsetX / pauseScreenSize.width;
        if (pauseScreenSize.height) y = e.nativeEvent.offsetY / pauseScreenSize.height;

        y = 1.0 - y;

        return { x: x, y: y };
    };

    const convertArCamEvent = e => {
        let eventType = types.POINTING.find(element => element.type === e.type);
        let data = {
            content_id: content.id,
            id: null,
            mode: 'pointing',
            attribute: null,
            data: {
                event: eventType.value,
                point: getCoordinates(e),
            },
        };
        sendDataDataChannel(JSON.stringify(data), content.user_id);
        if (
            e.type !== 'mousedown' &&
            e.type !== 'mousemove' &&
            toolBarOption.mode !== types.WAND_TOOL
        ) {
            dispatch(
                setContentMarkUp({
                    option: toolBarOption,
                    pointing: data,
                }),
            );
        }
    };

    const handleMouseUp = e => {
        setIsDragMove(false);
        if (tempPoints !== null) {
            convertArCamEvent({ ...e, type: 'click' });
            if (toolBarOption.mode === types.PEN_TOOL) {
                setIsPenDrawMode(!isPenDrawMode);
            }
        } else {
            convertArCamEvent(e);
        }
    };

    const handleMouseDown = e => {
        setIsDragMove(true);
        setTempPoints(e);
    };

    const handleMouseMove = e => {
        if (tempPoints !== null) {
            setIsPenDrawMode(true);
            convertArCamEvent(tempPoints);
            setTempPoints(null);
        }
        convertArCamEvent(e);
    };

    const handlePlay = isPlay => {
        setIsPlay(isPlay);
        if (isPlay) {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    mode: types.PLAY_TOOL,
                    data: { isPlay: isPlay },
                }),
                content.user_id,
            );
            setPauseScreenSize({
                ...pauseScreenSize,
                width: null,
                height: null,
            });
        } else {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    mode: types.PLAY_TOOL,
                    data: { isPlay: isPlay },
                }),
                content.user_id,
            );
            setPauseScreenSize({
                ...pauseScreenSize,
                width: touchRef.current.offsetWidth,
                height: touchRef.current.offsetHeight,
            });
        }
    };

    const handleUndo = () => {
        dispatch(ActionCreators.undo());
        sendDataDataChannel(
            JSON.stringify({
                content_id: content.id,
                id: null,
                mode: types.UNDO_TOOL,
                attribute: null,
                data: null,
            }),
            content.user_id,
        );
    };

    const handleRedo = () => {
        dispatch(ActionCreators.redo());
        sendDataDataChannel(
            JSON.stringify({
                content_id: content.id,
                id: null,
                mode: types.REDO_TOOL,
                attribute: null,
                data: null,
            }),
            content.user_id,
        );
    };

    const handleClean = () => {
        sendDataDataChannel(
            JSON.stringify({
                content_id: content.id,
                id: null,
                mode: types.CLEAN_TOOL,
                attribute: null,
                data: null,
            }),
            content.user_id,
        );
    };

    return (
        <div className="RemoteViewer">
            {isControl && (
                <>
                    <div
                        className="ContentTouchScreen"
                        ref={touchRef}
                        style={{ width: content.width, height: content.height }}
                        onMouseMove={e => isDragMove && handleMouseMove(e)}
                        onMouseUp={e => handleMouseUp(e)}
                        onMouseDown={e => handleMouseDown(e)}
                    ></div>
                    <div className="BottomFrame">
                        <ToolBar
                            toolType={types.AR_CAM_TOOL}
                            isPenDraw={isPenDrawMode}
                            onPlay={handlePlay}
                            content={content}
                            onUndo={handleUndo}
                            onRedo={handleRedo}
                            onReset={handleClean}
                            onZoom={handleZoom}
                            isPlay={isPlay}
                            is2DMode={is2DMode}
                            zoom={zoom}
                        />
                    </div>
                </>
            )}
            <InfoNotification value={notification.value} isOpen={notification.isOpen} />
        </div>
    );
};
export default RemoveCamViewer;
