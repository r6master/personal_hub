import * as React from 'react';
import '../../../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import { sendDataDataChannel } from '../../../webrtcSocket';
import * as types from '../../../type';
import ToolBar from '../ToolBar/ToolBar';
import { setContentMarkUp } from '../../../../../../actions';

const RemoveCamViewer = props => {
    const { content } = props;
    const touchRef = React.useRef(null);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const [isDragMove, setIsDragMove] = React.useState(false);
    const [isClick, setIsClick] = React.useState(false);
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
        };
    }, []);

    //화면 load시 tool 세팅
    React.useEffect(() => {
        if (toolBarOption === {}) return;
        sendDataDataChannel(JSON.stringify({ ...toolBarOption, content_id: content.id }));
    }, [webRTCOption]);

    React.useEffect(() => {
        if (toolBarOption === {}) return;
        if (toolBarOption.mode === types.STAMP_TOOL || toolBarOption.mode === types.TEXT_TOOL || toolBarOption.mode === types.PEN_TOOL)
            setIsClick(true);
        else setIsClick(false);

        if (toolBarOption.mode === types.TEXT_TOOL) {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    id: null,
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
        }  else   {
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

    const handleClick = e => {
        if(content.module_name !== 'HoloLens' && toolBarOption.mode === types.PEN_TOOL && isClick){
            convertArCamEvent(e);
            setIsClick(false);
        }
        else if(content.module_name !== 'HoloLens' && toolBarOption.mode === types.PEN_TOOL && !isClick){
            convertArCamEvent(e);
            setIsClick(true);
        }
        else if(isClick){
            convertArCamEvent(e);
        }
    };

    const handleMouseUp = e => {
        if(isClick) return
        setIsDragMove(false);
        convertArCamEvent(e);
    };

    const handleMouseDown = e => {
        if(isClick) return
        setIsDragMove(true);
        convertArCamEvent(e);
    };

    const handleMouseMove = e => {
        if(isClick) return
        convertArCamEvent(e);
    };

    const handlePlay = isPlay => {
        if (isPlay) {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    id: null,
                    mode: 'resume',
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
                    mode: 'pause',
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

    return (
        <>
            <div
                className="ContentTouchScreen"
                ref={touchRef}
                onClick={e => handleClick(e)}
                onMouseMove={e => isDragMove && handleMouseMove(e)}
                onMouseUp={e => handleMouseUp(e)}
                onMouseDown={e => handleMouseDown(e)}
            ></div>
            <ToolBar toolType={types.AR_CAM_TOOL} onPlay={handlePlay} content={content} />
        </>
    );
};
export default RemoveCamViewer;
