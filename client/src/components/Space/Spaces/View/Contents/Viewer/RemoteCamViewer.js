import * as React from 'react';
import '../../../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import { sendDataDataChannel } from '../../../webrtcSocket';
import * as types from '../../../type';
import ToolBar from '../ToolBar/ToolBar';
import { setContentMarkUp } from '../../../../../../actions';
import { ActionCreators } from 'redux-undo';

const RemoveCamViewer = props => {
    const { content } = props;
    const touchRef = React.useRef(null);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const [isDragMove, setIsDragMove] = React.useState(false);
    const [tempPoints, setTempPoints] = React.useState(null);
    const [pauseScreenSize, setPauseScreenSize] = React.useState({
        width: null,
        height: null,
    });
    const dispatch = useDispatch();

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
        sendDataDataChannel(JSON.stringify({ ...toolBarOption, content_id: content.id }));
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
            );
        }
    }, [toolBarOption]);

    const getCoordinates = e => {
        let x = e.nativeEvent.offsetX / touchRef.current.offsetWidth;
        let y = e.nativeEvent.offsetY / touchRef.current.offsetHeight;

        if (pauseScreenSize.width) x = e.nativeEvent.offsetX / pauseScreenSize.width;
        if (pauseScreenSize.height) y = e.nativeEvent.offsetY / pauseScreenSize.height;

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
        sendDataDataChannel(JSON.stringify(data));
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

    const drawPenMode = () => {
        if (window.isDrawPen) {
            window.isDrawPen = false;
        } else {
            window.isDrawPen = true;
        }
    };

    const handleMouseUp = e => {
        setIsDragMove(false);
        if (tempPoints !== null) {
            if (content.module_name !== 'HoloLens') {
                drawPenMode();
            }
            convertArCamEvent({ ...e, type: 'click' });
        } else {
            convertArCamEvent(e);
        }
    };

    const handleMouseDown = e => {
        setIsDragMove(true);
        setTempPoints(e);
    };

    const handleMouseMove = e => {
        if (content.module_name !== 'HoloLens') {
            if (!window.isDrawPen) return;
        }
        if (tempPoints !== null) {
            convertArCamEvent(tempPoints);
            setTempPoints(null);
        }
        convertArCamEvent(e);
    };

    const handlePlay = isPlay => {
        if (isPlay) {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    id: null,
                    mode: types.RESUME_TOOL,
                    data: null,
                }),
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
                    id: null,
                    mode: types.PAUSE_TOOL,
                    data: null,
                }),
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
        );
    };

    return (
        <>
            <div
                className="ContentTouchScreen"
                ref={touchRef}
                onMouseMove={e => isDragMove && handleMouseMove(e)}
                onMouseUp={e => handleMouseUp(e)}
                onMouseDown={e => handleMouseDown(e)}
            ></div>
            <ToolBar
                toolType={types.AR_CAM_TOOL}
                onPlay={handlePlay}
                content={content}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onReset={handleClean}
            />
        </>
    );
};
export default RemoveCamViewer;
