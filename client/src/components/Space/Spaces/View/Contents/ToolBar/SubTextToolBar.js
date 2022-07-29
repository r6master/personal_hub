import * as React from 'react';
import '../../../../Style/Spaces.css';
import * as types from '../../../type';
import TextAlignLeftButton from '../../../../../Common/Button/TextAlignLeft';
import TextAlignCenterButton from '../../../../../Common/Button/TextAlignCenter';
import TextAlignRightButton from '../../../../../Common/Button/TextAlignRight';
import { useDispatch, useSelector } from 'react-redux';
import { setSpaceToolBarOption } from '../../../../../../actions';

const SubTextTool = props => {
    const { optionToolX, optionToolY, viewerBoundInfo, canvasBoundInfo } = props;
    const dispatch = useDispatch();
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const toolBarRef = React.useRef();
    const [positionX, setPositionX] = React.useState(0);
    const [positionY, setPositionY] = React.useState(0);

    React.useEffect(() => {
        setPositionX(optionToolX);
        setPositionY(optionToolY);
    }, []);

    React.useEffect(() => {
        if (optionToolX < 0) {
            setPositionX(0);
            return;
        }

        console.log(canvasBoundInfo.left - viewerBoundInfo.left);
        console.log(positionX);

        if (
            viewerBoundInfo.width > canvasBoundInfo.width &&
            canvasBoundInfo.left - viewerBoundInfo.left > positionX
        ) {
            setPositionX(canvasBoundInfo.left - viewerBoundInfo.left);
            return;
        }

        if (optionToolX + toolBarRef.current.clientWidth > viewerBoundInfo.width) {
            setPositionX(viewerBoundInfo.width - toolBarRef.current.clientWidth);
            return;
        }

        setPositionX(optionToolX);
    }, [optionToolX]);

    React.useEffect(() => {
        if (optionToolY < 0) {
            setPositionY(0);
            return;
        }

        if (optionToolY + toolBarRef.current.clientHeight > viewerBoundInfo.height) {
            setPositionY(viewerBoundInfo.height - toolBarRef.current.clientHeight);
            return;
        }
        setPositionY(optionToolY);
    }, [optionToolY]);

    const handleAlignClick = prop => {
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: toolBarOption.mode,
                option: {
                    ...toolBarOption.option,
                    align: prop,
                },
            }),
        );
    };

    const classSelect = color => {
        let result = 'Color';

        if (toolBarOption.option.color === color) {
            result = 'ColorActive';
        } else {
            result = 'Color';
        }
        return result;
    };

    const handleColorClick = event => {
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: toolBarOption.mode,
                option: {
                    align: toolBarOption.option.align,
                    color: JSON.parse(event.target.value),
                },
            }),
        );
    };

    const renderColorTools = () => {
        return (
            <>
                <div className="ToolBarButton">
                    <TextAlignLeftButton
                        type={types.ALIGN_LEFT}
                        isActivate={toolBarOption.option.align === types.ALIGN_LEFT}
                        onClick={handleAlignClick}
                    />
                </div>
                <div className="ToolBarButton">
                    <TextAlignCenterButton
                        type={types.ALIGN_CENTER}
                        isActivate={toolBarOption.option.align === types.ALIGN_CENTER}
                        onClick={handleAlignClick}
                    />
                </div>
                <div className="ToolBarButton">
                    <TextAlignRightButton
                        type={types.ALIGN_RIGHT}
                        isActivate={toolBarOption.option.align === types.ALIGN_RIGHT}
                        onClick={handleAlignClick}
                    />
                </div>
                <div className="VerticalLine"></div>
                <div className="PenSizeFrame">
                    <button
                        className={classSelect(types.MARK_UP_COLOR_BLACK)}
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_BLACK)}
                        style={{ background: types.MARK_UP_COLOR_BLACK.colorCode }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={classSelect(types.MARK_UP_COLOR_WHITE)}
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_WHITE)}
                        style={{ background: types.MARK_UP_COLOR_WHITE.colorCode }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={classSelect(types.MARK_UP_COLOR_BLUE)}
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_BLUE)}
                        style={{ background: types.MARK_UP_COLOR_BLUE.colorCode }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={classSelect(types.MARK_UP_COLOR_YELLOW)}
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_YELLOW)}
                        style={{ background: types.MARK_UP_COLOR_YELLOW.colorCode }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={classSelect(types.MARK_UP_COLOR_GREEN)}
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_GREEN)}
                        style={{ background: types.MARK_UP_COLOR_GREEN.colorCode }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={classSelect(types.MARK_UP_COLOR_RED)}
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_RED)}
                        style={{ background: types.MARK_UP_COLOR_RED.colorCode }}
                    ></button>
                </div>
            </>
        );
    };

    return (
        <>
            <div
                className="SubTextToolBarContainer"
                ref={toolBarRef}
                style={{
                    left: positionX,
                    top: positionY,
                }}
            >
                {renderColorTools()}
            </div>
        </>
    );
};

export default SubTextTool;
