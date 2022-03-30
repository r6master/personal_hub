import * as React from 'react';
import '../../../Style/Spaces.css';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import * as types from '../../type';
import WandButton from '../../../../Common/Button/Wand';
import HandButton from '../../../../Common/Button/Hand';
import UndoButton from '../../../../Common/Button/Undo';
import RedoButton from '../../../../Common/Button/Redo';
import AllRemoveButton from '../../../../Common/Button/AllRemove';
import PenButton from '../../../../Common/Button/Pen';
import HighlightButton from '../../../../Common/Button/Highlight';
import EraserButton from '../../../../Common/Button/Eraser';
import TextButton from '../../../../Common/Button/Text';
import PlusCircleButton from '../../../../Common/Button/PlusCircle';
import MinusCircleButton from '../../../../Common/Button/MinusCircle';
import ChevronBoldLeftButton from '../../../../Common/Button/ChevronBoldLeft';
import ChevronBoldRightButton from '../../../../Common/Button/ChevronBoldRight';
import TextAlignLeftButton from '../../../../Common/Button/TextAlignLeft';
import TextAlignCenterButton from '../../../../Common/Button/TextAlignCenter';
import TextAlignRightButton from '../../../../Common/Button/TextAlignRight';
import StampButton from '../../../../Common/Button/Stamp';
import MarkUpArrowDownButton from '../../../../Common/Button/MarkUpArrowDown';
import MarkUpCautionButton from '../../../../Common/Button/MarkUpCaution';
import MarkUpThumbUpButton from '../../../../Common/Button/MarkUpThumbUp';
import MarkUpCheckButton from '../../../../Common/Button/MarkUpCheck';
import MarkUpXButton from '../../../../Common/Button/MarkUpX';
import MarkUpQuestionButton from '../../../../Common/Button/MarkUpQuestion';
import MarkUpCautionIcon from '../../../../Common/Icon/MarkUpCaution';
import MarkUpThumbUpIcon from '../../../../Common/Icon/MarkUpThumbUp';
import MarkUpQuestionIcon from '../../../../Common/Icon/MarkUpQuestion';
import MarkUpCheckIcon from '../../../../Common/Icon/MarkUpCheck';
import MarkUpXIcon from '../../../../Common/Icon/MarkUpX';
import { useDispatch, useSelector } from 'react-redux';
import {
    setSpaceToolBarOption,
    setSpaceContentZoom,
    resetContentMarkUps,
} from '../../../../../actions';
import { ActionCreators } from 'redux-undo';
import { sendDataDataChannel } from '../../webrtcSocket';
import { convertHexToRGBA } from '../../../../../utils/convertColor';
import { addMarkup, updateMarkup, removeMarkup, clearMarkups } from '../../socket';

const ToolBar = props => {
    const dispatch = useDispatch();
    const { toolType, content } = props;
    const [openTool, setTool] = React.useState({
        isColorTool: false,
        isStampTool: false,
        color: null,
        tool: null,
        size: null,
        align: null,
        stamp: null,
        zoom: 100,
    });
    const [isEditPage, setIsEditPage] = React.useState(false);
    const [toolColor, setToolColor] = React.useState(null);
    const [toolSize, setToolSize] = React.useState(0);
    const pageInputRef = React.useRef(null);
    const contentMarkup = useSelector(state => state.content_markup_reducer);
    const contentMarkups = useSelector(state => state.content_markups_reducer);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);

    React.useEffect(() => {
        setTool({
            ...openTool,
            isColorTool: false,
            tool: types.WAND_TOOL,
        });

        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.WAND_TOOL,
                option: null,
            }),
        );
        return () => {
            setTool({
                isColorTool: false,
                isStampTool: false,
                color: null,
                tool: null,
                size: null,
                align: null,
                stamp: null,
            });
        };
    }, []);

    React.useEffect(() => {
        if (pageInputRef.current) pageInputRef.current.focus();
    }, [isEditPage]);

    const onOpenDrawToolClick = prop => {
        let result = openTool;

        if (prop === types.WAND_TOOL || prop === types.HAND_TOOL) {
            result = {
                ...openTool,
                isColorTool: false,
                tool: prop,
            };
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: prop,
                    option: null,
                }),
            );
        }

        if (prop === types.PEN_TOOL || prop === types.HIGHLIGHT_TOOL) {
            result = {
                ...openTool,
                isColorTool: true,
                tool: prop,
                size:
                    toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                        ? types.SIZE_MIDDLE
                        : prop === types.PEN_TOOL
                        ? types.SIZE_MIDDLE + 3
                        : types.SIZE_MIDDLE * 2 + 10,
                color:
                    toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                        ? types.MARK_UP_COLOR_GREEN.type
                        : prop === types.PEN_TOOL
                        ? types.MARK_UP_COLOR_GREEN.colorCode
                        : convertHexToRGBA(types.MARK_UP_COLOR_GREEN.colorCode, 0.5),
            };
            setToolColor(types.MARK_UP_COLOR_GREEN.colorCode);
            setToolSize(types.SIZE_MIDDLE);
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: prop,
                    option: {
                        weight: result.size,
                        color: result.color,
                    },
                }),
            );
        }

        if (prop === types.ERASER_TOOL) {
            result = {
                ...openTool,
                isColorTool: false,
                tool: prop,
            };
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: prop,
                    option: null,
                }),
            );
        }

        if (prop === types.TEXT_TOOL) {
            result = {
                ...openTool,
                isColorTool: true,
                align: types.ALIGN_LEFT,
                color:
                    toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                        ? types.MARK_UP_COLOR_GREEN.type
                        : types.MARK_UP_COLOR_GREEN.colorCode,
                tool: prop,
            };
            setToolColor(types.MARK_UP_COLOR_GREEN.colorCode);
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: prop,
                    option: {
                        align: result.align,
                        color: result.color,
                    },
                }),
            );
        }

        if (prop === types.STAMP_TOOL) {
            result = {
                ...openTool,
                isColorTool: false,
                tool: prop,
            };

            if (openTool.isStampTool) {
                result = {
                    ...result,
                    isStampTool: false,
                };
            } else {
                result = {
                    ...result,
                    isStampTool: true,
                };
            }

            if (openTool.tool !== types.STAMP_TOOL) {
                result = {
                    ...result,
                    stamp: types.MARK_UP_ARROW_DOWN,
                };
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

        setTool(result);
    };

    const onCloseDrawToolClick = () => {
        let result = {
            ...openTool,
            isColorTool: false,
        };
        setTool(result);
    };

    const onCloseStampToolClick = () => {
        let result = {
            ...openTool,
            isStampTool: false,
        };
        setTool(result);
    };

    const handleColorClick = event => {
        let result = {
            ...openTool,
            color:
                toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                    ? JSON.parse(event.target.value).type
                    : openTool.tool === types.PEN_TOOL
                    ? JSON.parse(event.target.value).colorCode
                    : convertHexToRGBA(JSON.parse(event.target.value).colorCode, 0.5),
        };

        if (openTool.tool === types.PEN_TOOL || openTool.tool === types.HIGHLIGHT_TOOL) {
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: openTool.tool,
                    option: {
                        weight: openTool.size,
                        color: result.color,
                    },
                }),
            );
        }

        if (openTool.tool === types.TEXT_TOOL) {
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: openTool.tool,
                    option: {
                        align: openTool.align,
                        color: result.color,
                    },
                }),
            );
        }
        setToolColor(JSON.parse(event.target.value).colorCode);
        setTool(result);
    };

    const handleStampClick = prop => {
        let result = {
            ...openTool,
            stamp: prop,
        };

        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: openTool.tool,
                option: {
                    stamp: prop,
                },
            }),
        );

        setTool(result);
    };

    const handleSizeClick = prop => {
        let result = {
            ...openTool,
            size:
                toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                    ? prop
                    : openTool.tool === types.PEN_TOOL
                    ? prop + 3
                    : prop * 2 + 10,
        };
        setToolSize(prop);
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: openTool.tool,
                option: {
                    weight: result.size,
                    color: openTool.color,
                },
            }),
        );

        setTool(result);
    };

    const handleAlignClick = prop => {
        let result = {
            ...openTool,
            align: prop,
        };
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: openTool.tool,
                option: {
                    align: result.align,
                    color: result.color.type,
                },
            }),
        );
        setTool(result);
    };

    const handlePageEditClick = () => {
        setIsEditPage(true);
    };

    const handlePageEditBlur = () => {
        setIsEditPage(false);
    };

    const handleClickUndo = () => {
        dispatch(ActionCreators.undo());
        if (toolType !== types.AR_CAM_TOOL && toolType !== types.MODEL_TOOL) {
            const PresentMarkups = contentMarkups.present.content_markups;
            const PastMarkups = contentMarkups.past[contentMarkups.past.length - 1].content_markups;

            if (PresentMarkups.length === 0 && PresentMarkups.length < PastMarkups.length) {
                PastMarkups.forEach(element => {
                    addMarkup(content.id, element);
                });
            } else if (PresentMarkups.length > PastMarkups.length && PastMarkups.length === 0) {
                clearMarkups(content.id);
            } else if (PresentMarkups.length > PastMarkups.length) {
                removeMarkup(PresentMarkups[PresentMarkups.length - 1].markup_id);
            } else if (PresentMarkups.length < PastMarkups.length) {
                addMarkup(content.id, PastMarkups[PastMarkups.length - 1]);
            } else if (PresentMarkups.length === PastMarkups.length) {
                updateMarkup(content.id, PastMarkups[PastMarkups.length - 1]);
            }
        }
        sendDataDataChannel(
            JSON.stringify({
                type: 'command',
                command: 'undo',
            }),
        );
    };

    const handleClickRedo = () => {
        dispatch(ActionCreators.redo());
        if (toolType !== types.AR_CAM_TOOL && toolType !== types.MODEL_TOOL) {
            const PresentMarkups = contentMarkups.present.content_markups;
            const FutureMarkups = contentMarkups.future[0].content_markups;

            if (PresentMarkups.length === 0 && PresentMarkups.length < FutureMarkups.length) {
                FutureMarkups.forEach(element => {
                    addMarkup(content.id, element);
                });
            } else if (PresentMarkups.length > FutureMarkups.length && FutureMarkups.length === 0) {
                clearMarkups(content.id);
            } else if (PresentMarkups.length > FutureMarkups.length) {
                removeMarkup(PresentMarkups[PresentMarkups.length - 1].markup_id);
            } else if (PresentMarkups.length < FutureMarkups.length) {
                addMarkup(content.id, FutureMarkups[FutureMarkups.length - 1]);
            } else if (PresentMarkups.length === FutureMarkups.length) {
                updateMarkup(content.id, FutureMarkups[FutureMarkups.length - 1]);
            }
        }
        sendDataDataChannel(
            JSON.stringify({
                type: 'command',
                command: 'redo',
            }),
        );
    };

    const handleClickReset = () => {
        dispatch(resetContentMarkUps());
        if (toolType !== types.AR_CAM_TOOL && toolType !== types.MODEL_TOOL)
            clearMarkups(content.id);
        sendDataDataChannel(
            JSON.stringify({
                type: 'command',
                command: 'clean',
            }),
        );
    };

    const handleClickZoomChange = event => {
        let onlyNumber = event.target.value.replace(/[^0-9]/g, '');
        if (onlyNumber > 100) {
            onlyNumber = 100;
        }
        if (onlyNumber < 0) {
            onlyNumber = 0;
        }
        setTool({
            ...openTool,
            zoom: onlyNumber,
        });
    };

    const handleKeyPress = e => {
        if (e.key === 'Enter') {
            dispatch(setSpaceContentZoom(openTool.zoom));
        }
    };

    const handleBlurZoom = () => {
        dispatch(dispatch(setSpaceContentZoom(openTool.zoom)));
    };

    const handleClickZoom = prop => () => {
        let result = openTool.zoom;
        if (prop === 'in') {
            result += 10;
        } else if (prop === 'out') {
            result -= 10;
        }

        if (result > 100) {
            result = 100;
        }
        if (result < 0) {
            result = 0;
        }
        setTool({
            ...openTool,
            zoom: result,
        });
        dispatch(setSpaceContentZoom(openTool.zoom));
    };

    const renderIcon = prop => {
        switch (prop) {
            case types.MARK_UP_ARROW_DOWN:
                return <img style={{ width: 12, height: 12 }} src="/icon/MarkUpArrowDown.png" />;

            case types.MARK_UP_CAUTION:
                return <MarkUpCautionIcon size={12} />;

            case types.MARK_UP_CHECK:
                return <MarkUpCheckIcon size={12} />;

            case types.MARK_UP_QUESTION:
                return <MarkUpQuestionIcon size={12} />;

            case types.MARK_UP_THUMB_UP:
                return <MarkUpThumbUpIcon size={12} />;

            case types.MARK_UP_X:
                return <MarkUpXIcon size={12} />;
        }
    };

    const renderStampTools = () => {
        return (
            <>
                <div className="ToolBarButton">
                    <ChevronBoldLeftButton
                        onClick={onCloseStampToolClick}
                        iconColor={ColorTypes.WHITE}
                        width={'1.75rem'}
                        height={'1.75rem'}
                        iconSize={'0.9rem'}
                    />
                </div>
                <div className="ToolBarButton">
                    <MarkUpArrowDownButton
                        onClick={handleStampClick}
                        type={types.MARK_UP_ARROW_DOWN}
                        isActivate={
                            openTool.isStampTool && openTool.tool === types.MARK_UP_ARROW_DOWN
                        }
                    />
                </div>
                <div className="ToolBarButton">
                    <MarkUpCautionButton
                        onClick={handleStampClick}
                        type={types.MARK_UP_CAUTION}
                        isActivate={openTool.isStampTool && openTool.tool === types.MARK_UP_CAUTION}
                    />
                </div>
                <div className="ToolBarButton">
                    <MarkUpThumbUpButton
                        onClick={handleStampClick}
                        type={types.MARK_UP_THUMB_UP}
                        isActivate={
                            openTool.isStampTool && openTool.tool === types.MARK_UP_THUMB_UP
                        }
                    />
                </div>
                <div className="ToolBarButton">
                    <MarkUpQuestionButton
                        onClick={handleStampClick}
                        type={types.MARK_UP_QUESTION}
                        isActivate={
                            openTool.isStampTool && openTool.tool === types.MARK_UP_QUESTION
                        }
                    />
                </div>
                <div className="ToolBarButton">
                    <MarkUpCheckButton
                        onClick={handleStampClick}
                        type={types.MARK_UP_CHECK}
                        isActivate={openTool.isStampTool && openTool.tool === types.MARK_UP_CHECK}
                    />
                </div>
                <div className="ToolBarButton">
                    <MarkUpXButton
                        onClick={handleStampClick}
                        type={types.MARK_UP_X}
                        isActivate={openTool.isStampTool && openTool.tool === types.MARK_UP_X}
                    />
                </div>
            </>
        );
    };

    const classSelect = color => {
        let result = 'Color';

        if (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL) {
            if (openTool.color === color.type) {
                result = 'ColorActive';
            } else {
                result = 'Color';
            }
        } else {
            if (openTool.color === color.colorCode) {
                result = 'ColorActive';
            } else {
                result = 'Color';
            }
        }
        return result;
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

                {openTool.isColorTool &&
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
                                        toolSize === types.SIZE_SMALL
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
                                        toolSize === types.SIZE_MIDDLE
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
                                        toolSize === types.SIZE_BIG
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
                {openTool.isColorTool && openTool.tool === types.TEXT_TOOL && (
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
                            openTool.color ===
                            (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                                ? types.MARK_UP_COLOR_BLACK.type
                                : types.MARK_UP_COLOR_BLACK.colorCode)
                                ? 'ColorActive'
                                : 'Color'
                        }
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_BLACK)}
                        style={{ background: types.MARK_UP_COLOR_BLACK.colorCode }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={
                            openTool.color ===
                            (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                                ? types.MARK_UP_COLOR_WHITE.type
                                : types.MARK_UP_COLOR_WHITE.colorCode)
                                ? 'ColorActive'
                                : 'Color'
                        }
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_WHITE)}
                        style={{ background: types.MARK_UP_COLOR_WHITE.colorCode }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={
                            openTool.color ===
                            (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                                ? types.MARK_UP_COLOR_BLUE.type
                                : types.MARK_UP_COLOR_BLUE.colorCode)
                                ? 'ColorActive'
                                : 'Color'
                        }
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_BLUE)}
                        style={{ background: types.MARK_UP_COLOR_BLUE.colorCode }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={
                            openTool.color ===
                            (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                                ? types.MARK_UP_COLOR_YELLOW.type
                                : types.MARK_UP_COLOR_YELLOW.colorCode)
                                ? 'ColorActive'
                                : 'Color'
                        }
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_YELLOW)}
                        style={{ background: types.MARK_UP_COLOR_YELLOW.colorCode }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={
                            openTool.color ===
                            (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                                ? types.MARK_UP_COLOR_GREEN.type
                                : types.MARK_UP_COLOR_GREEN.colorCode)
                                ? 'ColorActive'
                                : 'Color'
                        }
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_GREEN)}
                        style={{ background: types.MARK_UP_COLOR_GREEN.colorCode }}
                    ></button>
                </div>
                <div className="PenSizeFrame">
                    <button
                        className={
                            openTool.color ===
                            (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                                ? types.MARK_UP_COLOR_RED.type
                                : types.MARK_UP_COLOR_RED.colorCode)
                                ? 'ColorActive'
                                : 'Color'
                        }
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_RED)}
                        style={{ background: types.MARK_UP_COLOR_RED.colorCode }}
                    ></button>
                </div>
            </>
        );
    };

    const renderDrawTools = () => {
        return (
            <>
                {!openTool.isStampTool &&
                    (!openTool.isColorTool ||
                        (openTool.isColorTool && openTool.tool === types.PEN_TOOL)) && (
                        <div className="ToolBarButton">
                            <PenButton
                                onClick={onOpenDrawToolClick}
                                BGColor={
                                    openTool.tool === types.PEN_TOOL
                                        ? toolColor
                                        : ColorTypes.TOOL_BAR_COLOR
                                }
                                iconColor={ColorTypes.PEN_COLOR_WHITE}
                                type={types.PEN_TOOL}
                                isActivate={openTool.tool === types.PEN_TOOL}
                            />
                        </div>
                    )}

                {toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL
                    ? (!openTool.isColorTool || openTool.tool === types.STAMP_TOOL) && (
                          <>
                              <div className="ToolBarButton">
                                  <StampButton
                                      onClick={onOpenDrawToolClick}
                                      BGColor={ColorTypes.TOOL_BAR_COLOR}
                                      iconColor={ColorTypes.WHITE}
                                      type={types.STAMP_TOOL}
                                      isActivate={openTool.tool === types.STAMP_TOOL}
                                      badgeIcon={
                                          openTool.tool === types.STAMP_TOOL
                                              ? renderIcon(openTool.stamp)
                                              : null
                                      }
                                  />
                              </div>

                              {openTool.isStampTool && renderStampTools()}
                          </>
                      )
                    : (!openTool.isColorTool ||
                          (openTool.isColorTool && openTool.tool === types.HIGHLIGHT_TOOL)) && (
                          <div className="ToolBarButton">
                              <HighlightButton
                                  onClick={onOpenDrawToolClick}
                                  BGColor={
                                      openTool.tool === types.HIGHLIGHT_TOOL
                                          ? toolColor
                                          : ColorTypes.TOOL_BAR_COLOR
                                  }
                                  iconColor={ColorTypes.PEN_COLOR_WHITE}
                                  type={types.HIGHLIGHT_TOOL}
                                  isActivate={openTool.tool === types.HIGHLIGHT_TOOL}
                              />
                          </div>
                      )}
                {!openTool.isStampTool &&
                    (!openTool.isColorTool || openTool.tool === types.ERASER_TOOL) && (
                        <div className="ToolBarButton">
                            <EraserButton
                                onClick={onOpenDrawToolClick}
                                type={types.ERASER_TOOL}
                                isActivate={openTool.tool === types.ERASER_TOOL}
                            />
                        </div>
                    )}
                {!openTool.isStampTool &&
                    (!openTool.isColorTool ||
                        (openTool.isColorTool && openTool.tool === types.TEXT_TOOL)) && (
                        <div className="ToolBarButton">
                            <TextButton
                                onClick={onOpenDrawToolClick}
                                BGColor={
                                    openTool.tool === types.TEXT_TOOL
                                        ? toolColor
                                        : ColorTypes.TOOL_BAR_COLOR
                                }
                                iconColor={ColorTypes.PEN_COLOR_WHITE}
                                type={types.TEXT_TOOL}
                                isActivate={openTool.tool === types.TEXT_TOOL}
                            />
                        </div>
                    )}
                {openTool.isColorTool && renderColorTools()}
                {toolType === types.PDF_TOOL && (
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
                        {isEditPage ? (
                            <div className="PageFrameActivate">
                                <input
                                    ref={pageInputRef}
                                    onBlur={handlePageEditBlur}
                                    className="CurrentPageInput"
                                    defaultValue={12}
                                ></input>
                                <label>&nbsp;/</label>
                                <input
                                    disabled
                                    className="TotalPageInput"
                                    defaultValue={300}
                                ></input>
                            </div>
                        ) : (
                            <div className="PageFrame" onClick={handlePageEditClick}>
                                <label className="CurrentPageInput">300</label>
                                <label className="TotalPageInput">&nbsp;/300</label>
                            </div>
                        )}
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
                )}

                {(toolType === types.IMAGE_TOOL || toolType === types.PDF_TOOL) && (
                    <>
                        <div class="VerticalLine"></div>
                        <div className="ToolBarButton">
                            <MinusCircleButton onClick={handleClickZoom('out')} />
                        </div>
                        <div className="ZoomFrame">
                            <input
                                value={openTool.zoom}
                                onKeyPress={handleKeyPress}
                                onBlur={handleBlurZoom}
                                onChange={handleClickZoomChange}
                            ></input>
                            <label>%</label>
                        </div>
                        <div className="ToolBarButton">
                            <PlusCircleButton onClick={handleClickZoom('in')} />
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
                        color={
                            toolType !== types.AR_CAM_TOOL
                                ? ColorTypes.WHITE
                                : 'rgba(255, 255, 255, 0.5)'
                        }
                        disabled={toolType === types.AR_CAM_TOOL}
                    />
                </div>
                <div class="VerticalLine"></div>
                {renderDrawTools()}
                <div class="VerticalLine"></div>
                <div className="ToolBarButton">
                    <UndoButton
                        color={
                            contentMarkups.past.length > 0 ||
                            toolType === types.AR_CAM_TOOL ||
                            toolType === types.MODEL_TOOL
                                ? ColorTypes.WHITE
                                : 'rgba(255, 255, 255, 0.5)'
                        }
                        disabled={contentMarkups.past.length <= 0}
                        onClick={handleClickUndo}
                    />
                </div>
                <div className="ToolBarButton">
                    <RedoButton
                        color={
                            contentMarkups.future.length > 0 ||
                            toolType === types.AR_CAM_TOOL ||
                            toolType === types.MODEL_TOOL
                                ? ColorTypes.WHITE
                                : 'rgba(255, 255, 255, 0.5)'
                        }
                        disabled={contentMarkups.future.length <= 0}
                        onClick={handleClickRedo}
                    />
                </div>
                <div class="VerticalLine"></div>
                <div className="ToolBarButton">
                    <AllRemoveButton
                        color={
                            contentMarkups.present.content_markups.length !== 0 ||
                            toolType === types.AR_CAM_TOOL ||
                            toolType === types.MODEL_TOOL
                                ? ColorTypes.WHITE
                                : 'rgba(255, 255, 255, 0.5)'
                        }
                        disabled={contentMarkups.present.content_markups.length === 0}
                        onClick={handleClickReset}
                    />
                </div>
            </>
        );
    };
    return <div className="ToolBarContainer">{renderDefaultTools()}</div>;
};

export default ToolBar;
