import * as React from 'react';
import '../../Style/Space.css';
import * as ColorTypes from '../../../Common/Style/ColorType';
import * as types from '../../type';
import WandButton from '../../../Common/Button/Wand';
import HandButton from '../../../Common/Button/Hand';
import UndoButton from '../../../Common/Button/Undo';
import RedoButton from '../../../Common/Button/Redo';
import AllRemoveButton from '../../../Common/Button/AllRemove';
import PenButton from '../../../Common/Button/Pen';
import FreeDrawButton from '../../../Common/Button/FreeDraw';
import SurfaceButton from '../../../Common/Button/Surface';
import HighlightButton from '../../../Common/Button/Highlight';
import EraserButton from '../../../Common/Button/Eraser';
import TextButton from '../../../Common/Button/Text';
import PlusCircleButton from '../../../Common/Button/PlusCircle';
import MinusCircleButton from '../../../Common/Button/MinusCircle';
import ChevronBoldLeftButton from '../../../Common/Button/ChevronBoldLeft';
import ChevronBoldRightButton from '../../../Common/Button/ChevronBoldRight';
import TextAlignLeftButton from '../../../Common/Button/TextAlignLeft';
import TextAlignCenterButton from '../../../Common/Button/TextAlignCenter';
import TextAlignRightButton from '../../../Common/Button/TextAlignRight';
import StampButton from '../../../Common/Button/Stamp';
import PlayButton from '../../../Common/Button/Play';
import MarkUpArrowDownButton from '../../../Common/Button/MarkUpArrowDown';
import MarkUpArrowUpButton from '../../../Common/Button/MarkUpArrowUp';
import MarkUpCautionButton from '../../../Common/Button/MarkUpCaution';
import MarkUpArrowDownIcon from '../../../Common/Icon/MarkUpArrowDown';
import MarkUpArrowUpIcon from '../../../Common/Icon/MarkUpArrowUp';
import MarkUpCautionIcon from '../../../Common/Icon/MarkUpCaution';
import { useDispatch, useSelector } from 'react-redux';
import { setSpaceToolBarOption } from '../../../../actions';

const ToolBar = props => {
    const dispatch = useDispatch();
    const {
        moduleName,
        toolType,
        type,
        onUndo,
        onRedo,
        onReset,
        onPlay,
        isPlay,
        markupLength,
        is2DMode,
        isPenDraw,
        onZoom,
        zoom,
        totalPage,
        currentPage,
        onPage,
    } = props;
    const contentMarkups = useSelector(state => state.content_markups);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const [currentZoom, setCurrentZoom] = React.useState(0);
    const [isEditPage, setIsEditPage] = React.useState(false);
    const pageInputRef = React.useRef(null);
    const [page, setPage] = React.useState(0);
    const [isOptionTool, setIsOptionTool] = React.useState(false);

    React.useEffect(() => {
        setCurrentZoom(zoom);
    }, [zoom]);

    React.useEffect(() => {
        if (pageInputRef.current) pageInputRef.current.focus();
    }, [isEditPage]);

    React.useEffect(() => {
        if (toolType === types.VIDEO_TOOL) {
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
            return;
        }
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.WAND_TOOL,
                option: null,
            }),
        );
    }, []);

    const handleOpenDrawToolClick = (e, prop) => {
        if (
            prop !== types.WAND_TOOL &&
            prop !== types.HAND_TOOL &&
            prop !== types.CURSOR_TOOL &&
            prop !== types.ERASER_TOOL &&
            toolBarOption.mode === prop
        ) {
            let isOption = isOptionTool;
            if (isOptionTool) {
                isOption = false;
            } else {
                isOption = true;
            }
            setIsOptionTool(isOption);
            return;
        }
        setIsOptionTool(false);
        if (prop === types.WAND_TOOL || prop === types.HAND_TOOL || prop === types.CURSOR_TOOL) {
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: prop,
                    option: null,
                }),
            );
        }

        if (prop === types.PEN_TOOL || prop === types.HIGHLIGHT_TOOL) {
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: prop,
                    option: {
                        weight: types.SIZE_MIDDLE,
                        color: types.MARK_UP_COLOR_GREEN,
                        plane_mode: types.BY_SURFACE,
                    },
                }),
            );
        }

        if (prop === types.ERASER_TOOL) {
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: prop,
                    option: null,
                }),
            );
        }

        if (prop === types.TEXT_TOOL) {
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: prop,
                    option: {
                        align: types.ALIGN_LEFT,
                        color: types.MARK_UP_COLOR_GREEN,
                    },
                }),
            );
        }

        if (prop === types.STAMP_TOOL) {
            if (toolBarOption.mode !== types.STAMP_TOOL) {
                dispatch(
                    setSpaceToolBarOption({
                        type: 'mode',
                        mode: prop,
                        option: {
                            stamp: types.MARK_UP_ARROW_DOWN,
                        },
                    }),
                );
            }
        }
    };

    const handleClickUndo = () => {
        onUndo();
    };

    const handleClickRedo = () => {
        onRedo();
    };

    const handleClickClean = () => {
        onReset();
    };

    const handleClickPlay = value => {
        onPlay(value);
    };

    const handleStampClick = prop => {
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: toolBarOption.mode,
                option: {
                    stamp: prop,
                },
            }),
        );
    };

    const handleSizeClick = prop => {
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: toolBarOption.mode,
                option: {
                    ...toolBarOption.option,
                    weight: prop,
                },
            }),
        );
    };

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

    const handlePageChange = event => {
        setPage(event.target.value);
    };

    const classSelect = color => {
        let result = 'Color';

        if (toolBarOption.option.color.type === color.type) {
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
                    ...toolBarOption.option,
                    color: JSON.parse(event.target.value),
                },
            }),
        );
    };

    const handleChangePenDrawType = (e, prop) => {
        dispatch(
            setSpaceToolBarOption({
                ...toolBarOption,
                option: {
                    ...toolBarOption.option,
                    plane_mode: prop,
                },
            }),
        );
    };

    const handleClickZoomChange = event => {
        let onlyNumber = event.target.value.replace(/[^0-9]/g, '');
        if (onlyNumber >= 200) {
            onlyNumber = 200;
        }
        if (onlyNumber < 10) {
            onlyNumber = 10;
        }
        setCurrentZoom(onlyNumber);
    };

    const handleKeyPress = e => {
        if (e.key === 'Enter') {
            onZoom(currentZoom);
        }
    };

    const handleBlurZoom = () => {
        onZoom(currentZoom);
    };

    const handleClickZoom = prop => () => {
        let result = currentZoom;
        if (prop === 'in') {
            result += 10;
        } else if (prop === 'out') {
            result -= 10;
        }

        if (result < 10) {
            result = 10;
        }
        setCurrentZoom(result);
        onZoom(result);
    };

    const handlePageEditClick = () => {
        setIsEditPage(true);
    };

    const handleControlPage = prop => e => {
        let result = currentPage;

        if (prop === 'Next') {
            ++result;
            if (currentPage >= totalPage) {
                result = totalPage;
            }
        }

        if (prop === 'Prev') {
            --result;
            if (currentPage <= 1) {
                result = 1;
            }
        }

        if (prop === 'InputEnter') {
            if (e.key !== 'Enter') return;

            result = page;

            if (page === '' || page === null) result = currentPage;

            if (page >= totalPage) {
                result = totalPage;
            }

            if (page <= 1) {
                result = 1;
            }
            setIsEditPage(false);
        }

        if (prop === 'Input') {
            result = page;

            if (page === '' || page === null) result = currentPage;

            if (page >= totalPage) {
                result = totalPage;
            }

            if (page <= 1) {
                result = 1;
            }
            setIsEditPage(false);
        }

        onPage(result);
    };

    const renderIcon = prop => {
        switch (prop) {
            case types.MARK_UP_ARROW_DOWN:
                return <MarkUpArrowDownIcon size={12} />;

            case types.MARK_UP_ARROW_UP:
                return <MarkUpArrowUpIcon size={12} />;

            case types.MARK_UP_CAUTION:
                return <MarkUpCautionIcon size={12} />;

            default:
                break;
        }
    };

    const renderPenDrawOptionTools = () => {
        return (
            <>
                <div className="ToolBarButton">
                    <SurfaceButton
                        onClick={handleChangePenDrawType}
                        iconColor={ColorTypes.WHITE}
                        type={types.BY_SURFACE}
                        isActivate={toolBarOption.option.plane_mode === types.BY_SURFACE}
                    />
                </div>
                <div className="VerticalLine"></div>
                <div className="ToolBarButton">
                    <FreeDrawButton
                        onClick={handleChangePenDrawType}
                        iconColor={ColorTypes.WHITE}
                        type={types.BY_CAMERA}
                        isActivate={toolBarOption.option.plane_mode === types.BY_CAMERA}
                    />
                </div>
            </>
        );
    };

    const renderStampTools = () => {
        return (
            <>
                <div className="ToolBarButton">
                    <MarkUpArrowDownButton
                        onClick={handleStampClick}
                        type={types.MARK_UP_ARROW_DOWN}
                        isActivate={toolBarOption.option.stamp === types.MARK_UP_ARROW_DOWN}
                    />
                </div>
                <div className="VerticalLine"></div>
                <div className="ToolBarButton">
                    <MarkUpArrowUpButton
                        onClick={handleStampClick}
                        type={types.MARK_UP_ARROW_UP}
                        isActivate={toolBarOption.option.stamp === types.MARK_UP_ARROW_UP}
                    />
                </div>
                <div className="ToolBarButton">
                    <MarkUpCautionButton
                        onClick={handleStampClick}
                        type={types.MARK_UP_CAUTION}
                        isActivate={toolBarOption.option.stamp === types.MARK_UP_CAUTION}
                    />
                </div>
            </>
        );
    };

    const renderColorTools = () => {
        if (
            !isOptionTool ||
            (type !== types.PEN_TOOL && type !== types.HIGHLIGHT_TOOL && type !== types.TEXT_TOOL)
        )
            return;
        return (
            <>
                {(type === types.PEN_TOOL || type === types.HIGHLIGHT_TOOL) && (
                    <>
                        <div
                            className="PenSizeFrame"
                            onClick={() => handleSizeClick(types.SIZE_SMALL)}
                        >
                            <div
                                id="PenSizeSmall"
                                style={
                                    toolBarOption &&
                                    toolBarOption.option.weight === types.SIZE_SMALL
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
                                    toolBarOption &&
                                    toolBarOption.option.weight === types.SIZE_MIDDLE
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
                                    toolBarOption && toolBarOption.option.weight === types.SIZE_BIG
                                        ? {
                                              opacity: 1,
                                          }
                                        : null
                                }
                                onClick={() => handleSizeClick(types.SIZE_BIG)}
                            ></div>
                        </div>
                        <div className="VerticalLine"></div>
                    </>
                )}
                {type === types.TEXT_TOOL && (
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
                    </>
                )}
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

    const renderOptionTools = () => {
        if (
            toolBarOption.mode !== types.PEN_TOOL &&
            toolBarOption.mode !== types.HIGHLIGHT_TOOL &&
            toolBarOption.mode !== types.TEXT_TOOL &&
            toolBarOption.mode !== types.STAMP_TOOL
        )
            return;
        let xPosition = 0;
        let renderTool = null;
        if (toolBarOption.mode === types.PEN_TOOL) xPosition = 50;
        if (toolBarOption.mode === types.HIGHLIGHT_TOOL) xPosition = 100;
        if (toolBarOption.mode === types.TEXT_TOOL) xPosition = 150;
        if (toolBarOption.mode === types.STAMP_TOOL) xPosition = 80;

        if (toolBarOption.mode === types.STAMP_TOOL) {
            renderTool = renderStampTools();
        } else {
            renderTool = renderColorTools();
        }

        if (
            moduleName !== 'zinnoGLASS' &&
            toolBarOption.mode === types.PEN_TOOL &&
            !is2DMode &&
            isPenDraw !== undefined &&
            !isPenDraw
        ) {
            renderTool = renderPenDrawOptionTools();
        }

        return (
            <>
                <div
                    className="ToolBarOptionContainer"
                    style={{
                        left: xPosition,
                    }}
                >
                    {renderTool}
                </div>
            </>
        );
    };
    const renderingHand = (
        <div className="ToolBarButton">
            <HandButton
                onClick={handleOpenDrawToolClick}
                type={types.HAND_TOOL}
                isActivate={toolBarOption.mode === types.HAND_TOOL}
                color={
                    toolType !== types.AR_CAM_TOOL ? ColorTypes.WHITE : 'rgba(255, 255, 255, 0.5)'
                }
                disabled={toolType === types.AR_CAM_TOOL}
            />
        </div>
    );

    const renderingWand = (
        <div className="ToolBarButton">
            <WandButton
                onClick={handleOpenDrawToolClick}
                type={types.WAND_TOOL}
                isActivate={toolBarOption.mode === types.WAND_TOOL}
            />
        </div>
    );

    const renderingPen = (
        <div className="ToolBarButton">
            <PenButton
                onClick={handleOpenDrawToolClick}
                BGColor={
                    toolBarOption.mode === types.PEN_TOOL
                        ? toolBarOption.option.color.colorCode
                        : ColorTypes.TOOL_BAR_COLOR
                }
                iconColor={ColorTypes.PEN_COLOR_WHITE}
                type={types.PEN_TOOL}
                isActivate={toolBarOption.mode === types.PEN_TOOL}
            />
        </div>
    );

    const renderingStamp = (
        <div className="ToolBarButton">
            <StampButton
                onClick={handleOpenDrawToolClick}
                BGColor={ColorTypes.TOOL_BAR_COLOR}
                iconColor={ColorTypes.WHITE}
                type={types.STAMP_TOOL}
                isActivate={toolBarOption.mode === types.STAMP_TOOL}
                badgeIcon={
                    type
                        ? renderIcon(
                              toolBarOption && toolBarOption.option && toolBarOption.option.stamp,
                          )
                        : null
                }
            />
        </div>
    );

    const renderingHighlight = (
        <div className="ToolBarButton">
            <HighlightButton
                onClick={handleOpenDrawToolClick}
                BGColor={
                    toolBarOption.mode === types.HIGHLIGHT_TOOL
                        ? toolBarOption.option.color.colorCode
                        : ColorTypes.TOOL_BAR_COLOR
                }
                iconColor={ColorTypes.PEN_COLOR_WHITE}
                type={types.HIGHLIGHT_TOOL}
                isActivate={toolBarOption.mode === types.HIGHLIGHT_TOOL}
            />
        </div>
    );

    const renderingEraser = (
        <div className="ToolBarButton">
            <EraserButton
                onClick={handleOpenDrawToolClick}
                type={types.ERASER_TOOL}
                isActivate={toolBarOption.mode === types.ERASER_TOOL}
            />
        </div>
    );

    const renderingText = (
        <div className="ToolBarButton">
            <TextButton
                onClick={handleOpenDrawToolClick}
                BGColor={
                    toolBarOption.mode === types.TEXT_TOOL
                        ? toolBarOption.option.color.colorCode
                        : ColorTypes.TOOL_BAR_COLOR
                }
                iconColor={ColorTypes.PEN_COLOR_WHITE}
                type={types.TEXT_TOOL}
                isActivate={toolBarOption.mode === types.TEXT_TOOL}
            />
        </div>
    );

    const renderingUndo = (
        <div className="ToolBarButton">
            <UndoButton
                color={
                    contentMarkups.past.length > 0 ||
                    toolType === types.AR_CAM_TOOL ||
                    toolType === types.MODEL_TOOL
                        ? ColorTypes.WHITE
                        : 'rgba(255, 255, 255, 0.5)'
                }
                disabled={
                    moduleName !== 'zinnoGLASS'
                        ? contentMarkups.past.length <= 0 &&
                          toolType !== types.AR_CAM_TOOL &&
                          toolType !== types.MODEL_TOOL
                        : false
                }
                onClick={handleClickUndo}
            />
        </div>
    );

    const renderingRedo = (
        <div className="ToolBarButton">
            <RedoButton
                color={
                    contentMarkups.future.length > 0 ||
                    toolType === types.AR_CAM_TOOL ||
                    toolType === types.MODEL_TOOL
                        ? ColorTypes.WHITE
                        : 'rgba(255, 255, 255, 0.5)'
                }
                disabled={
                    moduleName !== 'zinnoGLASS'
                        ? contentMarkups.future.length <= 0 &&
                          toolType !== types.AR_CAM_TOOL &&
                          toolType !== types.MODEL_TOOL
                        : false
                }
                onClick={handleClickRedo}
            />
        </div>
    );

    const renderingClean = (
        <div className="ToolBarButton">
            <AllRemoveButton
                color={
                    markupLength !== 0 ||
                    toolType === types.AR_CAM_TOOL ||
                    toolType === types.MODEL_TOOL
                        ? ColorTypes.WHITE
                        : 'rgba(255, 255, 255, 0.5)'
                }
                disabled={
                    moduleName !== 'zinnoGLASS'
                        ? markupLength === 0 &&
                          toolType !== types.AR_CAM_TOOL &&
                          toolType !== types.MODEL_TOOL
                        : false
                }
                onClick={handleClickClean}
            />
        </div>
    );

    const renderingPlay = (
        <div className="ToolBarButton">
            <PlayButton
                onClick={handleClickPlay}
                isPlay={isPlay}
                backgroundColor={moduleName === 'zinnoGLASS' ? '#FFFFFF' : '#12273D'}
                iconColor={moduleName === 'zinnoGLASS' ? '#12273D' : '#FFFFFF'}
            />
        </div>
    );

    const renderingPage = (
        <>
            <div className="ToolBarButton">
                <ChevronBoldLeftButton
                    onClick={handleControlPage('Prev')}
                    iconColor={ColorTypes.WHITE}
                    width={'1.75rem'}
                    height={'1.75rem'}
                    iconSize={'0.9rem'}
                />
            </div>
            {isEditPage ? (
                <div className="PageFrameActivate">
                    <input
                        ref={pageInputRef}
                        onKeyPress={handleControlPage('InputEnter')}
                        onBlur={handleControlPage('Input')}
                        onChange={handlePageChange}
                        className="CurrentPageInput"
                        defaultValue={currentPage}
                    ></input>
                    <label>&nbsp;/</label>
                    <input disabled className="TotalPageInput" defaultValue={totalPage}></input>
                </div>
            ) : (
                <div className="PageFrame" onClick={handlePageEditClick}>
                    <label className="CurrentPageInput">{currentPage}</label>
                    <label className="TotalPageInput">&nbsp;/{totalPage}</label>
                </div>
            )}
            <div className="ToolBarButton">
                <ChevronBoldRightButton
                    onClick={handleControlPage('Next')}
                    iconColor={ColorTypes.WHITE}
                    width={'1.75rem'}
                    height={'1.75rem'}
                    iconSize={'0.9rem'}
                />
            </div>
        </>
    );

    const renderingZoom = (
        <>
            <div className="ToolBarButton">
                <MinusCircleButton onClick={handleClickZoom('out')} />
            </div>
            {toolType !== types.AR_CAM_TOOL && toolType !== types.MODEL_TOOL ? (
                <div className="ZoomFrame">
                    <input
                        value={currentZoom}
                        onKeyPress={handleKeyPress}
                        onBlur={handleBlurZoom}
                        onChange={handleClickZoomChange}
                    ></input>
                    <label>%</label>
                </div>
            ) : (
                <button
                    className="ButtonText3 FitButton"
                    onClick={() => {
                        onZoom(100);
                    }}
                >
                    Fit
                </button>
            )}
            <div className="ToolBarButton">
                <PlusCircleButton onClick={handleClickZoom('in')} color="#FFFFFF" />
            </div>
        </>
    );

    const renderTool = () => {
        let result = [];
        if ({ isOptionTool }) {
        }
        if (type === types.PLAY_TOOL) {
            result = renderingPlay;
        }
        if (type === types.HAND_TOOL) {
            result = renderingHand;
        }
        if (type === types.WAND_TOOL) {
            result = renderingWand;
        }
        if (type === types.PEN_TOOL) {
            result = renderingPen;
        }
        if (type === types.STAMP_TOOL) {
            result = renderingStamp;
        }
        if (type === types.HIGHLIGHT_TOOL) {
            result = renderingHighlight;
        }
        if (type === types.ERASER_TOOL) {
            result = renderingEraser;
        }
        if (type === types.UNDO_TOOL) {
            result = renderingUndo;
        }
        if (type === types.REDO_TOOL) {
            result = renderingRedo;
        }
        if (type === types.CLEAN_TOOL) {
            result = renderingClean;
        }
        if (type === types.ZOOM_TOOL) {
            result = renderingZoom;
        }
        if (type === types.TEXT_TOOL) {
            result = renderingText;
        }
        if (type === types.PAGE_TOOL) {
            result = renderingPage;
        }
        return result;
    };

    return (
        <>
            {toolBarOption.mode === type && isOptionTool && renderOptionTools()}
            {renderTool()}
        </>
    );
};

export default ToolBar;
