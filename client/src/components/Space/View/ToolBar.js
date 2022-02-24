import * as React from 'react';
import '../Style/Space.css';
import * as ColorTypes from '../../Common/Style/ColorType';
import * as types from './type';
import WandButton from '../../Common/Button/Wand';
import HandButton from '../../Common/Button/Hand';
import UndoButton from '../../Common/Button/Undo';
import RedoButton from '../../Common/Button/Redo';
import AllRemoveButton from '../../Common/Button/AllRemove';
import PenButton from '../../Common/Button/Pen';
import HighlightButton from '../../Common/Button/Highlight';
import EraserButton from '../../Common/Button/Eraser';
import TextButton from '../../Common/Button/Text';
import PlusCircleButton from '../../Common/Button/PlusCircle';
import MinusCircleButton from '../../Common/Button/MinusCircle';
import ChevronBoldLeftButton from '../../Common/Button/ChevronBoldLeft';
import ChevronBoldRightButton from '../../Common/Button/ChevronBoldRight';
import TextAlignLeftButton from '../../Common/Button/TextAlignLeft';
import TextAlignCenterButton from '../../Common/Button/TextAlignCenter';
import TextAlignRightButton from '../../Common/Button/TextAlignRight';

const ToolBar = props => {
    const { toolType } = props;
    const [openTool, setTool] = React.useState({
        isColorToolOpen: false,
        color: null,
        tool: types.WAND_TOOL,
        size: types.SIZE_MIDDLE,
        align: types.ALIGN_LEFT,
    });

    const onOpenDrawToolClick = prop => {
        let result = openTool;

        if (prop === types.WAND_TOOL) {
            result = {
                ...openTool,
                isColorToolOpen: false,
                tool: prop,
            };
        }

        if (prop === types.HAND_TOOL) {
            result = {
                ...openTool,
                isColorToolOpen: false,
                tool: prop,
            };
        }

        if (prop === types.PEN_TOOL || prop === types.HIGHLIGHT_TOOL) {
            result = {
                ...openTool,
                isColorToolOpen: true,
                tool: prop,
            };
        }

        if (prop === types.ERASER_TOOL) {
            result = {
                ...openTool,
                isColorToolOpen: false,
                tool: prop,
            };
        }

        if (prop === types.TEXT_TOOL) {
            result = {
                ...openTool,
                isColorToolOpen: true,
                tool: prop,
            };
        }

        setTool(result);
    };

    const onCloseDrawToolClick = () => {
        let result = {
            ...openTool,
            isColorToolOpen: false,
        };
        setTool(result);
    };

    const handleColorClick = event => {
        let result = {
            ...openTool,
            color: event.target.value,
        };
        setTool(result);
    };

    const handleSizeClick = prop => {
        let result = {
            ...openTool,
            size: prop,
        };

        setTool(result);
    };

    const handleAlignClick = prop => {
        let result = {
            ...openTool,
            align: prop,
        };

        setTool(result);
    };

    const renderColorTools = () => {
        return (
            <>
                <div className="ToolBarButton">
                    <ChevronBoldLeftButton
                        onClick={onCloseDrawToolClick}
                        iconColor={ColorTypes.WHITE}
                        width={'1.75rem'}
                        height={'1.75rem'}
                        iconSize={'0.9rem'}
                    />
                </div>

                {openTool.isColorToolOpen &&
                    (openTool.tool === types.PEN_TOOL ||
                        openTool.tool === types.HIGHLIGHT_TOOL) && (
                        <>
                            <div
                                className="PenSizeFrame"
                                onClick={() => handleSizeClick(types.SIZE_SMALL)}
                            >
                                <div
                                    id="PenSizeSmall"
                                    style={
                                        openTool.size === types.SIZE_SMALL
                                            ? {
                                                  opacity: 1,
                                              }
                                            : null
                                    }
                                    onClick={() => handleSizeClick(types.SIZE_SMALL)}
                                ></div>
                            </div>
                            <div
                                className="PenSizeFrame"
                                onClick={() => handleSizeClick(types.SIZE_MIDDLE)}
                            >
                                <div
                                    id="PenSizeMiddle"
                                    style={
                                        openTool.size === types.SIZE_MIDDLE
                                            ? {
                                                  opacity: 1,
                                              }
                                            : null
                                    }
                                    onClick={() => handleSizeClick(types.SIZE_MIDDLE)}
                                ></div>
                            </div>
                            <div
                                className="PenSizeFrame"
                                onClick={() => handleSizeClick(types.SIZE_BIG)}
                            >
                                <div
                                    id="PenSizeBig"
                                    style={
                                        openTool.size === types.SIZE_BIG
                                            ? {
                                                  opacity: 1,
                                              }
                                            : null
                                    }
                                    onClick={() => handleSizeClick(types.SIZE_BIG)}
                                ></div>
                            </div>
                            <div class="VerticalLine"></div>
                        </>
                    )}
                {openTool.isColorToolOpen && openTool.tool === types.TEXT_TOOL && (
                    <>
                        <TextAlignLeftButton
                            type={types.ALIGN_LEFT}
                            isActivate={openTool.align === types.ALIGN_LEFT}
                            onClick={handleAlignClick}
                        />
                        <TextAlignCenterButton
                            type={types.ALIGN_CENTER}
                            isActivate={openTool.align === types.ALIGN_CENTER}
                            onClick={handleAlignClick}
                        />
                        <TextAlignRightButton
                            type={types.ALIGN_RIGHT}
                            isActivate={openTool.align === types.ALIGN_RIGHT}
                            onClick={handleAlignClick}
                        />
                        <div class="VerticalLine"></div>
                    </>
                )}
                <div className="PenSizeFrame">
                    <button
                        className={
                            openTool.color === ColorTypes.PEN_COLOR_BLACK ? 'ColorActive' : 'Color'
                        }
                        onClick={handleColorClick}
                        value={ColorTypes.PEN_COLOR_BLACK}
                        style={{ background: ColorTypes.PEN_COLOR_BLACK }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={
                            openTool.color === ColorTypes.PEN_COLOR_WHITE ? 'ColorActive' : 'Color'
                        }
                        onClick={handleColorClick}
                        value={ColorTypes.PEN_COLOR_WHITE}
                        style={{ background: ColorTypes.PEN_COLOR_WHITE }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={
                            openTool.color === ColorTypes.PEN_COLOR_BLUE ? 'ColorActive' : 'Color'
                        }
                        onClick={handleColorClick}
                        value={ColorTypes.PEN_COLOR_BLUE}
                        style={{ background: ColorTypes.PEN_COLOR_BLUE }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={
                            openTool.color === ColorTypes.PEN_COLOR_YELLOW ? 'ColorActive' : 'Color'
                        }
                        onClick={handleColorClick}
                        value={ColorTypes.PEN_COLOR_YELLOW}
                        style={{ background: ColorTypes.PEN_COLOR_YELLOW }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={
                            openTool.color === ColorTypes.PEN_COLOR_GREEN ? 'ColorActive' : 'Color'
                        }
                        onClick={handleColorClick}
                        value={ColorTypes.PEN_COLOR_GREEN}
                        style={{ background: ColorTypes.PEN_COLOR_GREEN }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={
                            openTool.color === ColorTypes.PEN_COLOR_RED ? 'ColorActive' : 'Color'
                        }
                        onClick={handleColorClick}
                        value={ColorTypes.PEN_COLOR_RED}
                        style={{ background: ColorTypes.PEN_COLOR_RED }}
                    ></button>
                </div>
            </>
        );
    };

    const renderDrawTools = () => {
        return (
            <>
                <div className="ToolBarButton">
                    <PenButton
                        onClick={onOpenDrawToolClick}
                        BGColor={
                            openTool.tool === types.PEN_TOOL
                                ? openTool.color
                                : ColorTypes.TOOL_BAR_COLOR
                        }
                        iconColor={ColorTypes.PEN_COLOR_WHITE}
                        type={types.PEN_TOOL}
                        isActivate={openTool.isColorToolOpen && openTool.tool === types.PEN_TOOL}
                    />
                </div>
                {openTool.isColorToolOpen && openTool.tool === types.PEN_TOOL && (
                    <>
                        {renderColorTools()}
                        <div class="VerticalLine"></div>
                    </>
                )}
                <div className="ToolBarButton">
                    <HighlightButton
                        onClick={onOpenDrawToolClick}
                        BGColor={
                            openTool.tool === types.HIGHLIGHT_TOOL
                                ? openTool.color
                                : ColorTypes.TOOL_BAR_COLOR
                        }
                        iconColor={ColorTypes.PEN_COLOR_WHITE}
                        type={types.HIGHLIGHT_TOOL}
                        isActivate={
                            openTool.isColorToolOpen && openTool.tool === types.HIGHLIGHT_TOOL
                        }
                    />
                </div>
                {openTool.isColorToolOpen && openTool.tool === types.HIGHLIGHT_TOOL && (
                    <>
                        {renderColorTools()}
                        <div class="VerticalLine"></div>
                    </>
                )}
                <div className="ToolBarButton">
                    <EraserButton
                        onClick={onOpenDrawToolClick}
                        type={types.ERASER_TOOL}
                        isActivate={openTool.tool === types.ERASER_TOOL}
                    />
                </div>
                <div className="ToolBarButton">
                    <TextButton
                        onClick={onOpenDrawToolClick}
                        BGColor={
                            openTool.tool === types.TEXT_TOOL
                                ? openTool.color
                                : ColorTypes.TOOL_BAR_COLOR
                        }
                        iconColor={ColorTypes.PEN_COLOR_WHITE}
                        type={types.TEXT_TOOL}
                        isActivate={openTool.isColorToolOpen && openTool.tool === types.TEXT_TOOL}
                    />
                </div>
                <>
                    <div class="VerticalLine"></div>
                    <div className="ToolBarButton">
                        <ChevronBoldLeftButton
                            onClick={onCloseDrawToolClick}
                            iconColor={ColorTypes.WHITE}
                            width={'1.75rem'}
                            height={'1.75rem'}
                            iconSize={'0.9rem'}
                        />
                    </div>
                    <div className="PageFrame">
                        <input id='CurrentPageInput' defaultValue={12}></input>
                        <label>/</label>
                        <input disabled id='TotalPageInput' defaultValue={32}></input>
                    </div>
                    <div className="ToolBarButton">
                        <ChevronBoldRightButton
                            onClick={onCloseDrawToolClick}
                            iconColor={ColorTypes.WHITE}
                            width={'1.75rem'}
                            height={'1.75rem'}
                            iconSize={'0.9rem'}
                        />
                    </div>
                </>
                {openTool.isColorToolOpen &&
                    openTool.tool === types.TEXT_TOOL &&
                    renderColorTools()}
                {toolType === types.IMAGE_TOOL && (
                    <>
                        <div class="VerticalLine"></div>
                        <div className="ToolBarButton">
                            <MinusCircleButton />
                        </div>
                        <div className="ZoomFrame">
                            <input defaultValue={100}></input>
                            <label>%</label>
                        </div>
                        <div className="ToolBarButton">
                            <PlusCircleButton />
                        </div>
                    </>
                )}
            </>
        );
    };

    const renderDefaultTools = () => {
        return (
            <>
                <div className="ToolBarButton">
                    <WandButton
                        onClick={onOpenDrawToolClick}
                        type={types.WAND_TOOL}
                        isActivate={openTool.tool === types.WAND_TOOL}
                    />
                </div>
                <div className="ToolBarButton">
                    <HandButton
                        onClick={onOpenDrawToolClick}
                        type={types.HAND_TOOL}
                        isActivate={openTool.tool === types.HAND_TOOL}
                    />
                </div>
                <div class="VerticalLine"></div>
                {renderDrawTools()}
                <div class="VerticalLine"></div>
                <div className="ToolBarButton">
                    <UndoButton />
                </div>
                <div className="ToolBarButton">
                    <RedoButton />
                </div>
                <div class="VerticalLine"></div>
                <div className="ToolBarButton">
                    <AllRemoveButton />
                </div>
            </>
        );
    };
    return <div className="ToolBarContainer">{renderDefaultTools()}</div>;
};

export default ToolBar;
