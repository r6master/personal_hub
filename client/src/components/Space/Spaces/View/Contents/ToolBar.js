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
import PlayButton from '../../../../Common/Button/Play';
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
// import CursorButton from '../../../../Common/Button/Cursor';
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
    const { toolType, content, onZoom, totalPage, currentPage, onPage, onUndo, onRedo, onReset } =
        props;
    const [openTool, setTool] = React.useState({
        isColorTool: false,
        isStampTool: false,
        color: null,
        tool: null,
        size: null,
        align: null,
        stamp: null,
        zoom: 100,
        isPlay: true,
    });
    const [isEditPage, setIsEditPage] = React.useState(false);
    const [toolSize, setToolSize] = React.useState(0);
    const [page, setPage] = React.useState(0);
    const [inputText, setInputText] = React.useState('');
    const [isDisable, setIsDisable] = React.useState(false);
    const pageInputRef = React.useRef(null);
    const contentMarkup = useSelector(state => state.content_markup_reducer);
    const contentMarkups = useSelector(state => state.content_markups_reducer);
    // const toolBarOption = useSelector(state => state.spaces.toolBarOption);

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

    React.useEffect(() => {
        if (contentMarkup.content_markup.type === 'pause') {
            if (contentMarkup.content_markup.content_id !== content.id) return;
            setTool({
                ...openTool,
                isPlay: false,
            });
            return;
        }

        if (contentMarkup.content_markup.type === 'resume') {
            if (contentMarkup.content_markup.content_id !== content.id) return;
            setTool({
                ...openTool,
                isPlay: true,
            });
            return;
        }
    }, [contentMarkup]);

    const handleChangeText = event => {
        dispatch(
            setSpaceToolBarOption({
                ...toolBarOption,
                option: {
                    ...toolBarOption.option,
                    text: event.target.value,
                },
            }),
        );
    };

    const handlePageChange = event => {
        setPage(event.target.value);
    };

    const onOpenDrawToolClick = prop => {
        let result = openTool;

        if (prop === types.WAND_TOOL || prop === types.HAND_TOOL || prop === types.CURSOR_TOOL) {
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
                size: types.SIZE_MIDDLE,
                color: types.MARK_UP_COLOR_GREEN,
            };
            setToolSize(types.SIZE_MIDDLE);
            if (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL) {
                dispatch(
                    setSpaceToolBarOption({
                        type: 'mode',
                        mode: prop,
                        option: {
                            weight: result.size,
                            color: result.color.type,
                        },
                    }),
                );
            } else {
                dispatch(
                    setSpaceToolBarOption({
                        type: 'mode',
                        mode: prop,
                        option: {
                            weight: result.size,
                            color:
                                prop === types.PEN_TOOL
                                    ? result.color.colorCode
                                    : convertHexToRGBA(result.color.colorCode, 0.5),
                        },
                    }),
                );
            }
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
                color: types.MARK_UP_COLOR_GREEN,
                tool: prop,
            };

            if (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL) {
                dispatch(
                    setSpaceToolBarOption({
                        type: 'mode',
                        mode: prop,
                        option: {
                            align: result.align,
                            color: result.color.type,
                        },
                    }),
                );
            } else {
                dispatch(
                    setSpaceToolBarOption({
                        type: 'mode',
                        mode: prop,
                        option: {
                            align: result.align,
                            color: result.color.colorCode,
                        },
                    }),
                );
            }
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
                    ? JSON.parse(event.target.value)
                    : openTool.tool !== types.HIGHLIGHT_TOOL
                    ? JSON.parse(event.target.value)
                    : {
                          type: JSON.parse(event.target.value).type,
                          colorCode: convertHexToRGBA(
                              JSON.parse(event.target.value).colorCode,
                              0.5,
                          ),
                      },
        };

        if (openTool.tool === types.PEN_TOOL || openTool.tool === types.HIGHLIGHT_TOOL) {
            if (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL) {
                dispatch(
                    setSpaceToolBarOption({
                        type: 'mode',
                        mode: openTool.tool,
                        option: {
                            weight: openTool.size,
                            color: result.color.type,
                        },
                    }),
                );
            } else {
                dispatch(
                    setSpaceToolBarOption({
                        type: 'mode',
                        mode: openTool.tool,
                        option: {
                            weight: openTool.size,
                            color: result.color.colorCode,
                        },
                    }),
                );
            }
        }

        if (openTool.tool === types.TEXT_TOOL) {
            if (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL) {
                dispatch(
                    setSpaceToolBarOption({
                        type: 'mode',
                        mode: openTool.tool,
                        option: {
                            align: openTool.align,
                            color: result.color.type,
                        },
                    }),
                );
            } else {
                dispatch(
                    setSpaceToolBarOption({
                        type: 'mode',
                        mode: openTool.tool,
                        option: {
                            align: openTool.align,
                            color: result.color.colorCode,
                        },
                    }),
                );
            }
        }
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
            size: prop,
        };
        setToolSize(prop);
        if (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL) {
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: openTool.tool,
                    option: {
                        weight: result.size,
                        color: openTool.color.type,
                    },
                }),
            );
        } else {
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: openTool.tool,
                    option: {
                        weight: result.size,
                        color: openTool.color.colorCode,
                    },
                }),
            );
        }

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

    const handleClickUndo = () => {
        dispatch(ActionCreators.undo());
        if (
            toolType !== types.AR_CAM_TOOL &&
            toolType !== types.MODEL_TOOL &&
            toolType !== types.PDF_TOOL
        ) {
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
            let markup_data = {
                content_id: content.id,
                id: null,
                mode: types.UNDO_TOOL,
                attribute: null,
                data: null,
            };

            sendDataDataChannel(JSON.stringify(markup_data));
        } else if (toolType === types.PDF_TOOL) {
            onUndo();
            let markup_data = {
                content_id: content.id,
                id: null,
                mode: types.UNDO_TOOL,
                attribute: null,
                data: null,
            };
            sendDataDataChannel(JSON.stringify(markup_data));
        } else {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    type: 'command',
                    command: types.UNDO_TOOL,
                }),
            );
        }
    };

    const handleClickRedo = () => {
        dispatch(ActionCreators.redo());
        if (
            toolType !== types.AR_CAM_TOOL &&
            toolType !== types.MODEL_TOOL &&
            toolType !== types.PDF_TOOL
        ) {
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
            let markup_data = {
                content_id: content.id,
                id: null,
                mode: types.REDO_TOOL,
                attribute: null,
                data: null,
            };

            sendDataDataChannel(JSON.stringify(markup_data));
        } else if (toolType === types.PDF_TOOL) {
            onRedo();
            let markup_data = {
                content_id: content.id,
                id: null,
                mode: types.REDO_TOOL,
                attribute: null,
                data: null,
            };

            sendDataDataChannel(JSON.stringify(markup_data));
        } else {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    type: 'command',
                    command: types.REDO_TOOL,
                }),
            );
        }
    };

    const handleClickReset = () => {
        dispatch(resetContentMarkUps());
        if (
            toolType !== types.AR_CAM_TOOL &&
            toolType !== types.MODEL_TOOL &&
            toolType !== types.PDF_TOOL
        ) {
            clearMarkups(content.id);
            let markup_data = {
                content_id: content.id,
                id: null,
                mode: types.CLEAN_TOOL,
                attribute: null,
                data: null,
            };

            sendDataDataChannel(JSON.stringify(markup_data));
        } else if (toolType === types.PDF_TOOL) {
            onReset();
            let markup_data = {
                content_id: content.id,
                id: null,
                mode: types.CLEAN_TOOL,
                attribute: null,
                data: null,
            };
            sendDataDataChannel(JSON.stringify(markup_data));
        } else {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    type: 'command',
                    command: types.CLEAN_TOOL,
                }),
            );
        }
    };

    const handleClickZoomChange = event => {
        let onlyNumber = event.target.value.replace(/[^0-9]/g, '');
        if (onlyNumber >= 200) {
            onlyNumber = 200;
        }
        if (onlyNumber < 10) {
            onlyNumber = 10;
        }
        setTool({
            ...openTool,
            zoom: onlyNumber,
        });
    };

    const handleKeyPress = e => {
        if (e.key === 'Enter') {
            dispatch(setSpaceContentZoom(openTool.zoom));
            onZoom(openTool.zoom);
        }
    };

    const handleBlurZoom = () => {
        dispatch(dispatch(setSpaceContentZoom(openTool.zoom)));
        onZoom(openTool.zoom);
    };

    const handleClickZoom = prop => () => {
        let result = openTool.zoom;
        if (prop === 'in') {
            result += 10;
        } else if (prop === 'out') {
            result -= 10;
        }

        if (result >= 200) {
            result = 200;
        }
        if (result < 10) {
            result = 10;
        }
        setTool({
            ...openTool,
            zoom: result,
        });
        dispatch(setSpaceContentZoom(openTool.zoom));
        onZoom(result);
    };

    const handleClickPlay = isPlay => {
        setTool({
            ...openTool,
            isPlay: isPlay,
        });
        if (isPlay) {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    type: 'command',
                    command: 'resume',
                }),
            );
        } else {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    type: 'command',
                    command: 'pause',
                }),
            );
        }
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
                return (
                    <img
                        alt="arrow-down"
                        style={{ width: 12, height: 12 }}
                        src="/icon/MarkUpArrowDown.png"
                    />
                );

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
            default:
                break;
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

        if (openTool.color.type === color.type) {
            result = 'ColorActive';
        } else {
            result = 'Color';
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
                    openTool.tool === types.PEN_TOOL &&
                    (toolType !== types.PDF_TOOL && toolType !== types.IMAGE_TOOL) && (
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
                            <div className="VerticalLine"></div>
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
                                        ? openTool.color.colorCode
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
                                          ? openTool.color.colorCode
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
                                        ? openTool.color.colorCode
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
                        <div className="VerticalLine"></div>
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
                                <input
                                    disabled
                                    className="TotalPageInput"
                                    defaultValue={totalPage}
                                ></input>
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
                )}

                {(toolType === types.IMAGE_TOOL || toolType === types.PDF_TOOL) && (
                    <>
                        <div className="VerticalLine"></div>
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
                {content.module_name === 'HoloLens' && (
                    <div className="ToolBarButton">
                        <PlayButton onClick={handleClickPlay} isPlay={openTool.isPlay} />
                    </div>
                )}
                <div className="ToolBarButton">
                    <CursorButton
                        onClick={onOpenDrawToolClick}
                        type={types.CURSOR_TOOL}
                        isActivate={openTool.tool === types.CURSOR_TOOL}
                    />
                </div>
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
                <div className="VerticalLine"></div>
                {renderDrawTools()}
                <div className="VerticalLine"></div>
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
                            contentMarkups.past.length <= 0 &&
                            toolType !== types.AR_CAM_TOOL &&
                            toolType !== types.MODEL_TOOL
                        }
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
                        disabled={
                            contentMarkups.future.length <= 0 &&
                            toolType !== types.AR_CAM_TOOL &&
                            toolType !== types.MODEL_TOOL
                        }
                        onClick={handleClickRedo}
                    />
                </div>
                <div className="VerticalLine"></div>
                <div className="ToolBarButton">
                    <AllRemoveButton
                        color={
                            contentMarkups.present.content_markups.length !== 0 ||
                            toolType === types.AR_CAM_TOOL ||
                            toolType === types.MODEL_TOOL
                                ? ColorTypes.WHITE
                                : 'rgba(255, 255, 255, 0.5)'
                        }
                        disabled={
                            contentMarkups.present.content_markups.length === 0 &&
                            toolType !== types.AR_CAM_TOOL &&
                            toolType !== types.MODEL_TOOL
                        }
                        onClick={handleClickReset}
                    />
                </div>
            </>
        );
    };
    return (
        <>
            <div className="ToolBarContainer">{renderDefaultTools()}</div>
            {openTool.tool === types.TEXT_TOOL && (
                <div className="inputLayout">
                    <div className="inputContainer">
                        <input
                            disabled={isDisable}
                            value={toolBarOption.option.text}
                            onChange={handleChangeText}
                        ></input>
                    </div>
                </div>
            )}
        </>
    );
};

export default ToolBar;
