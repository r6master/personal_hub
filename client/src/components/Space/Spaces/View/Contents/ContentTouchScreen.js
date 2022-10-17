import * as React from 'react';
import '../../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import { sendDataDataChannel } from '../../webrtcSocket';
import * as types from '../../type';
import ToolBar from './ToolBar';
import { setContentMarkUp } from '../../../../../actions';
// import html2canvas from 'html2canvas';

const ContentTouchScreen = props => {
    const { content } = props;
    const touchRef = React.useRef(null);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const [isDragMove, setIsDragMove] = React.useState(false);
    const [isClick, setIsClick] = React.useState(false);
    const dispatch = useDispatch();

    //화면 load시 tool 세팅
    React.useEffect(() => {
        if (toolBarOption === {}) return;
        sendDataDataChannel(JSON.stringify({ ...toolBarOption, content_id: content.id }));
    }, [webRTCOption]);

    React.useEffect(() => {
        if (toolBarOption.mode === types.STAMP_TOOL || toolBarOption.mode === types.TEXT_TOOL)
            setIsClick(true);
        else setIsClick(false);
        sendDataDataChannel(JSON.stringify({ ...toolBarOption, content_id: content.id }));
    }, [toolBarOption]);

    const getCoordinates = e => {
        let x = e.nativeEvent.offsetX / touchRef.current.offsetWidth;
        let y = e.nativeEvent.offsetY / touchRef.current.offsetHeight;
        return { x: x, y: y };
    };

    const convertArCamEvent = e => {
        let eventType = types.POINTING.find(element => element.type === e.type);
        let data = {
            content_id: content.id,
            type: 'pointing',
            pointing: eventType.value,
            position: getCoordinates(e),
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

    const handelClick = e => {
        convertArCamEvent(e);
    };

    const handelMouseUp = e => {
        setIsDragMove(false);
        convertArCamEvent(e);
    };

    const handelMouseDown = e => {
        setIsDragMove(true);
        convertArCamEvent(e);
    };

    const handelMouseMove = e => {
        convertArCamEvent(e);
    };

    return (
        <>
            <div
                className="ContentTouchScreen"
                ref={touchRef}
                onClick={e => isClick && handelClick(e)}
                onMouseMove={e => isDragMove && handelMouseMove(e)}
                onMouseUp={e => !isClick && handelMouseUp(e)}
                onMouseDown={e => !isClick && handelMouseDown(e)}
            ></div>
            <ToolBar toolType={types.AR_CAM_TOOL} content={content} />
        </>
    );
};
export default ContentTouchScreen;
