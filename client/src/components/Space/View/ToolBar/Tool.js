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
// import LineButton from '../../../Common/Button/Shape';
import PlayButton from '../../../Common/Button/Play';
// import MarkUpArrowDownButton from '../../../Common/Button/MarkUpArrowDown';
// import MarkUpArrowUpButton from '../../../Common/Button/MarkUpArrowUp';
// import MarkUpCautionButton from '../../../Common/Button/MarkUpCaution';
import MarkUpArrowDownIcon from '../../../Common/Icon/MarkUpArrowDown';
import MarkUpArrowUpIcon from '../../../Common/Icon/MarkUpArrowUp';
import MarkUpCautionIcon from '../../../Common/Icon/MarkUpCaution';
import { useDispatch, useSelector } from 'react-redux';
import PenSizeIcon1 from '../../../Common/Icon/PenSizeIcon1';
import PenSizeIcon2 from '../../../Common/Icon/PenSizeIcon2';
import PenSizeIcon3 from '../../../Common/Icon/PenSizeIcon3';
import PenSizeIcon4 from '../../../Common/Icon/PenSizeIcon4';
import PenSizeIcon5 from '../../../Common/Icon/PenSizeIcon5';
import { setSpaceToolBar } from '../../../../actions';
import ShapeButton from '../../../Common/Button/Shape';
import ArToggle from './ArToggle';
import MarkUpArrowDown from '../../../Common/Icon/MarkUpArrowDown';
import MarkUpArrowUp from '../../../Common/Icon/MarkUpArrowUp';
import styles from '../../Style/SpaceResponsive.module.css'
import useDisplay from '../../../../utils/CustomHooks/useDisplay';

const ToolBar = props => {
    const dispatch = useDispatch();
    const {display} = useDisplay()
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
        activeObject,
        isZoomPlusDisable,
        isArOn,
        isMoreOption
    } = props;
    const contentMarkups = useSelector(state => state.content_markups);
    const toolbar = useSelector(state => state.space.toolbar);
    const [currentZoom, setCurrentZoom] = React.useState(0);
    const [isEditPage, setIsEditPage] = React.useState(false);
    const pageInputRef = React.useRef(null);
    const [page, setPage] = React.useState(null);
    const [isOptionTool, setIsOptionTool] = React.useState(false);
    const MIN_ZOOM = 1;

    React.useEffect(() => {
        if (zoom) {
            setCurrentZoom(zoom);
        }
    }, [zoom]);


    React.useEffect(() => {
        if (isMoreOption) {
            setIsOptionTool(false);
        }
    }, [isMoreOption]);

    React.useEffect(() => {
        if (pageInputRef.current) pageInputRef.current.focus();
    }, [isEditPage]);

    const handleOpenDrawToolClick = (e, prop) => {
        if (
            prop !== types.WAND_TOOL &&
            prop !== types.HAND_TOOL &&
            prop !== types.CURSOR_TOOL &&
            prop !== types.ERASER_TOOL &&
            // prop !== types.SHAPE_TOOL &&
            toolbar.type === prop
        ) {
            // let isOption = isOptionTool;
            // if (isOptionTool) {
            //     isOption = false;
            // } else {
            //     isOption = true;
            // }
            setIsOptionTool(!isOptionTool);
            return;
        }

        if (prop === types.SHAPE_TOOL) setIsOptionTool(!isOptionTool);

        // setIsOptionTool(false);
        if (prop === types.WAND_TOOL || prop === types.HAND_TOOL || prop === types.CURSOR_TOOL) {
            dispatch(
                setSpaceToolBar({
                    type: prop,
                    option: null,
                }),
            );
        }

        if (prop === types.PEN_TOOL) {
            dispatch(
                setSpaceToolBar({
                    type: prop,
                    option: {
                        weight: types.SIZE_EXTRA_SMALL,
                        color: types.MARK_UP_COLOR_BLUE,
                        plane_mode: types.BY_SURFACE,
                    },
                }),
            );
        }

        if (prop === types.HIGHLIGHT_TOOL) {
            dispatch(
                setSpaceToolBar({
                    type: prop,
                    option: {
                        weight: types.SIZE_MIDDLE,
                        color: types.MARK_UP_COLOR_BLUE,
                        plane_mode: types.BY_SURFACE,
                    },
                }),
            );
        }

        if (prop === types.ERASER_TOOL) {
            dispatch(
                setSpaceToolBar({
                    type: prop,
                    option: null,
                }),
            );
        }

        if (prop === types.TEXT_TOOL) {
            dispatch(
                setSpaceToolBar({
                    type: prop,
                    option: {
                        align: types.ALIGN_LEFT,
                        color: types.MARK_UP_COLOR_BLUE,
                    },
                }),
            );
        }
        if (prop === types.SHAPE_TOOL) {
            if(isOptionTool)return
            dispatch(
                setSpaceToolBar({
                    type: prop,
                    option: {
                        shape: types.MARK_UP_ARROW_DOWN,
                    },
                }),
            );
        }

        if (prop === types.STAMP_TOOL) {
            if (toolbar.type !== types.STAMP_TOOL) {
                dispatch(
                    setSpaceToolBar({
                        type: prop,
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
            setSpaceToolBar({
                type: toolbar.type,
                option: {
                    stamp: prop,
                },
            }),
        );
    };

    const handleShapeClick = prop => {
        dispatch(
            setSpaceToolBar({
                type: toolbar.type,
                option: {
                    shape: prop,
                },
            }),
        );
    };

    const handleSizeClick = prop => {
        dispatch(
            setSpaceToolBar({
                type: toolbar.type,
                option: {
                    ...toolbar.option,
                    weight: prop,
                },
            }),
        );
    };

    const handleAlignClick = prop => {
        if (activeObject) {
            activeObject.setTextAlign(prop);
        }
        dispatch(
            setSpaceToolBar({
                type: toolbar.type,
                option: {
                    ...toolbar.option,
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

        if (toolbar.option.color.type === color.type) {
            result = 'ColorActive';
        } else {
            result = 'Color';
        }
        return result;
    };

    const handleColorClick = event => {
        try {
            if (toolbar.type === 'text' && activeObject) {
                activeObject.setFill(JSON.parse(event.target.value).colorCode);
            }

            dispatch(
                setSpaceToolBar({
                    type: toolbar.type,
                    option: {
                        ...toolbar.option,
                        color: JSON.parse(event.target.value),
                    },
                }),
            );
        } catch (error) {
            console.log(error.message);
        }
    };

    const handleChangePenDrawType = (e, prop) => {
        dispatch(
            setSpaceToolBar({
                ...toolbar,
                option: {
                    ...toolbar.option,
                    plane_mode: prop,
                },
            }),
        );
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
        //set 10% as zoom increment value
        const increment = currentZoom * 0.1;
        let result;

        if (prop === 'in') {
            result = currentZoom + currentZoom * increment;
        } else if (prop === 'out') {
            result = currentZoom - currentZoom * increment;
        }

        if (result < 0) {
            result = 1;
        }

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

            if ((page !== null) & (page <= 1)) {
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

            if ((page !== null) & (page <= 1)) {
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
                        isActivate={toolbar.option.plane_mode === types.BY_SURFACE}
                    />
                </div>
                <div className="VerticalLine"></div>
                <div className="ToolBarButton">
                    <FreeDrawButton
                        onClick={handleChangePenDrawType}
                        iconColor={ColorTypes.WHITE}
                        type={types.BY_CAMERA}
                        isActivate={toolbar.option.plane_mode === types.BY_CAMERA}
                    />
                </div>
            </>
        );
    };

    const renderShapeTools = () => {
        return (
            <>
                <div
                    className="optionToolbarBtn"
                    onClick={() => handleShapeClick(types.MARK_UP_ARROW_DOWN)}
                >
                    <MarkUpArrowDown
                        color={toolbar.option.shape === types.MARK_UP_ARROW_DOWN ? '#3E7BFA' : null}
                    />
                </div>
                <div
                    className="optionToolbarBtn"
                    onClick={() => handleShapeClick(types.MARK_UP_ARROW_UP)}
                >
                    <MarkUpArrowUp
                        color={toolbar.option.shape === types.MARK_UP_ARROW_UP ? '#3E7BFA' : null}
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
            <div className={display === 'mobile' ? styles.OptionContainerMobile : styles.OptionContainer}>
                {(type === types.PEN_TOOL || type === types.HIGHLIGHT_TOOL) && (
                  <div style={{display:'flex', flexDirection: 'row'}}>
                        <div
                            className="PenSizeFrame"
                            onClick={() => handleSizeClick(types.SIZE_EXTRA_SMALL)}
                        >
                            <PenSizeIcon1
                                color={
                                    toolbar.option?.weight === types.SIZE_EXTRA_SMALL
                                        ? '#3E7BFA'
                                        : null
                                }
                            />
                        </div>
                        <div
                            className="PenSizeFrame"
                            onClick={() => handleSizeClick(types.SIZE_SMALL)}
                        >
                            <PenSizeIcon2
                                color={
                                    toolbar.option?.weight === types.SIZE_SMALL ? '#3E7BFA' : null
                                }
                            />
                        </div>
                        <div
                            className="PenSizeFrame"
                            onClick={() => handleSizeClick(types.SIZE_MIDDLE)}
                        >
                            <PenSizeIcon3
                                color={
                                    toolbar.option?.weight === types.SIZE_MIDDLE ? '#3E7BFA' : null
                                }
                            />
                        </div>
                        <div
                            className="PenSizeFrame"
                            onClick={() => handleSizeClick(types.SIZE_BIG)}
                        >
                            <PenSizeIcon4
                                color={toolbar.option?.weight === types.SIZE_BIG ? '#3E7BFA' : null}
                            />
                        </div>
                        <div
                            className="PenSizeFrame"
                            onClick={() => handleSizeClick(types.SIZE_EXTRA_BIG)}
                        >
                            <PenSizeIcon5
                                color={
                                    toolbar.option?.weight === types.SIZE_EXTRA_BIG
                                        ? '#3E7BFA'
                                        : null
                                }
                            />
                        </div>

                    </div>
                )}
             
                {type === types.TEXT_TOOL && (
                 <div className={styles.TextAlignButtons}>
                        <div className="ToolBarButton">
                            <TextAlignLeftButton
                                type={types.ALIGN_LEFT}
                                isActivate={toolbar.option.align === types.ALIGN_LEFT}
                                onClick={handleAlignClick}
                            />
                        </div>
                        <div className="ToolBarButton">
                            <TextAlignCenterButton
                                type={types.ALIGN_CENTER}
                                isActivate={toolbar.option.align === types.ALIGN_CENTER}
                                onClick={handleAlignClick}
                            />
                        </div>
                        <div className="ToolBarButton">
                            <TextAlignRightButton
                                type={types.ALIGN_RIGHT}
                                isActivate={toolbar.option.align === types.ALIGN_RIGHT}
                                onClick={handleAlignClick}
                            />
                        </div>
                    </div>
                )}
                <div className={display === 'mobile' ? styles.HorizontalLine : "VerticalLine"}></div>
                <div className={display === 'mobile' ? styles.ColorButtons : null} style={{display:'flex'}}>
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
                        className={classSelect(types.MARK_UP_COLOR_BLUE)}
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_BLUE)}
                        style={{ background: types.MARK_UP_COLOR_BLUE.colorCode }}
                    >
                        <div></div>
                    </button>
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
                        className={classSelect(types.MARK_UP_COLOR_YELLOW)}
                        onClick={handleColorClick}
                        value={JSON.stringify(types.MARK_UP_COLOR_YELLOW)}
                        style={{ background: types.MARK_UP_COLOR_YELLOW.colorCode }}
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
                </div>
            </div>
        );
    };

    const renderOptionTools = () => {
        if (
            toolbar.type !== types.PEN_TOOL &&
            toolbar.type !== types.HIGHLIGHT_TOOL &&
            toolbar.type !== types.TEXT_TOOL &&
            toolbar.type !== types.SHAPE_TOOL
        )
            return;
        let xPosition = 0;
        let renderTool = null;
        if (toolbar.type === types.PEN_TOOL) xPosition = 85;
        if (toolbar.type === types.HIGHLIGHT_TOOL) xPosition = 100;
        if (toolbar.type === types.TEXT_TOOL) xPosition = display === 'mobile' ? 40 : 150;
        if (toolbar.type === types.SHAPE_TOOL) xPosition = 80;

        if (toolbar.type === types.SHAPE_TOOL) {
            renderTool = renderShapeTools();
        } else {
            renderTool = renderColorTools();
        }

        if (
            moduleName !== 'zinnoGLASS' &&
            toolbar.type === types.PEN_TOOL &&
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
                        height: display === 'mobile' && 'unset',
                        top: display === 'mobile' && '-77px',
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
                isActivate={toolbar.type === types.HAND_TOOL}
                color={
                    toolbar.type === types.HAND_TOOL
                        ? ColorTypes.MAINBLUE
                        : ColorTypes.TOOL_BAR_ICON
                }
            />
        </div>
    );

    const renderingWand = (
        <div className="ToolBarButton">
            <WandButton
                onClick={handleOpenDrawToolClick}
                type={types.WAND_TOOL}
                isActivate={toolbar.type === types.WAND_TOOL}
            />
        </div>
    );

    const renderingPen = (
        <div className="ToolBarButton">
            <PenButton
                onClick={handleOpenDrawToolClick}
                iconColor={
                    toolbar.type === types.PEN_TOOL ? ColorTypes.MAINBLUE : ColorTypes.TOOL_BAR_ICON
                }
                type={types.PEN_TOOL}
                isActivate={toolbar.type === types.PEN_TOOL}
                disabled={(isArOn !== undefined && !isArOn)}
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
                isActivate={toolbar.type === types.STAMP_TOOL}
                badgeIcon={
                    type ? renderIcon(toolbar && toolbar.option && toolbar.option.stamp) : null
                }
            />
        </div>
    );

    // const renderingLine = (
    //     <div className="ToolBarButton">
    //     <LineButton
    //         onClick={handleOpenDrawToolClick}
    //         iconColor={
    //             toolbar.type === types.PEN_TOOL ? ColorTypes.MAINBLUE : ColorTypes.TOOL_BAR_ICON
    //         }
    //         type={types.PEN_TOOL}
    //         isActivate={toolbar.type === types.PEN_TOOL}
    //     />
    // </div>
    // );

    const renderingShape = (
        <div className="ToolBarButton">
            <ShapeButton
                onClick={handleOpenDrawToolClick}
                iconColor={
                    toolbar.type === types.SHAPE_TOOL && isArOn
                        ? ColorTypes.MAINBLUE
                        :'rgba(45,62,96, 0.5)'
                        // : ColorTypes.TOOL_BAR_ICON
                }
                type={types.SHAPE_TOOL}
                isActivate={toolbar.type === types.SHAPE_TOOL && isArOn}
                disabled={!isArOn}
            />
        </div>
    );
    const renderingArToggle = (
        <div className="ToggleToolBar">
            <ArToggle isArOn={isArOn} />
            {/* <ArToggle isArOn={isArOn}/> */}
        </div>
    );

    const renderingHighlight = (
        <div className="ToolBarButton">
            <HighlightButton
                onClick={handleOpenDrawToolClick}
                iconColor={
                    toolbar.type === types.HIGHLIGHT_TOOL
                        ? ColorTypes.MAINBLUE
                        : ColorTypes.TOOL_BAR_ICON
                }
                type={types.HIGHLIGHT_TOOL}
                isActivate={toolbar.type === types.HIGHLIGHT_TOOL}
            />
        </div>
    );

    const renderingEraser = (
        <div className="ToolBarButton">
            <EraserButton
                onClick={handleOpenDrawToolClick}
                type={types.ERASER_TOOL}
                isActivate={toolbar.type === types.ERASER_TOOL}
            />
        </div>
    );

    const renderingText = (
        <div className="ToolBarButton">
            <TextButton
                onClick={handleOpenDrawToolClick}
                iconColor={
                    toolbar.type === types.TEXT_TOOL
                        ? ColorTypes.MAINBLUE
                        : ColorTypes.TOOL_BAR_ICON
                }
                type={types.TEXT_TOOL}
                isActivate={toolbar.type === types.TEXT_TOOL}
            />
        </div>
    );

    const renderingUndo = (
        <div className="ToolBarButton">
            <UndoButton
                color={
                    contentMarkups.past.length > 0
                        ? ColorTypes.TOOL_BAR_ICON
                        : 'rgba(45,62,96, 0.5)'
                }
                disabled={contentMarkups.past.length <= 0}
                onClick={handleClickUndo}
            />
        </div>
    );

    const renderingRedo = (
        <div className="ToolBarButton">
            <RedoButton
                color={
                    contentMarkups.future.length > 0
                        ? ColorTypes.TOOL_BAR_ICON
                        : 'rgba(45,62,96, 0.5)'
                }
                disabled={contentMarkups.future.length <= 0}
                onClick={handleClickRedo}
            />
        </div>
    );

    const renderingClean = (
        <div className="ToolBarButton">
            <AllRemoveButton
                color={markupLength !== 0 ? ColorTypes.TOOL_BAR_ICON : 'rgba(45,62,96, 0.5)'}
                disabled={markupLength == 0}
                onClick={handleClickClean}
            />
        </div>
    );

    const renderingArClean = (
        <div className="ToolBarButton">
            <AllRemoveButton
                color={(markupLength !== 0 && isArOn === false )? ColorTypes.TOOL_BAR_ICON : 'rgba(45,62,96, 0.5)'}
                disabled={markupLength === 0 && isArOn === false}
                onClick={handleClickClean}
            />
        </div>
    );

    const renderingPlay = (
        <div className="ToolBarButton">
            <PlayButton
                onClick={handleClickPlay}
                isPlay={isPlay}
                backgroundColor="#12273D"
                iconColor="#FFFFFF"
            />
        </div>
    );

    const renderingPage = (
        <>
            <div className="ToolBarButton">
                <ChevronBoldLeftButton
                    onClick={handleControlPage('Prev')}
                    iconColor={ColorTypes.TOOL_BAR_ICON}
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
                    <label className="TotalPageInput">/</label>
                    <label className="TotalPageInput">{totalPage}</label>
                </div>
            )}
            <div className="ToolBarButton">
                <ChevronBoldRightButton
                    onClick={handleControlPage('Next')}
                    iconColor={ColorTypes.TOOL_BAR_ICON}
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
                <MinusCircleButton
                    onClick={handleClickZoom('out')}
                    color={
                        parseInt(zoom * 100) > MIN_ZOOM
                            ? ColorTypes.TOOL_BAR_ICON
                            : 'rgba(45,62,96, 0.5)'
                    }
                    disabled={parseInt(zoom * 100) <= MIN_ZOOM}
                />
            </div>
            {toolType !== types.AR_CAM_TOOL &&
            toolType !== types.MODEL_TOOL &&
            toolType !== types.IMAGE_TOOL &&
            toolType !== types.PDF_TOOL &&
            toolType !== types.QUICK_NOTE_TOOL &&
            toolType !== types.QUICK_CAPTURE_TOOL ? (
                <div className="ZoomFrame">
                    <input
                        value={parseInt(zoom * 100)}
                        onKeyPress={handleKeyPress}
                        onBlur={handleBlurZoom}
                        readOnly
                    ></input>
                    <label>%</label>
                </div>
            ) : (
                <button
                    className="Label_L3 FitButton"
                    onClick={() => {
                        onZoom(0, true);
                    }}
                >
                    Fit
                </button>
            )}
            <div className="ToolBarButton">
                <PlusCircleButton
                    onClick={handleClickZoom('in')}
                    color={!isZoomPlusDisable ? ColorTypes.TOOL_BAR_ICON : 'rgba(45,62,96, 0.5)'}
                    disabled={isZoomPlusDisable}
                />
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

        // if (type === types.LINE_TOOL) {
        //     result = renderingLine;
        // }
        if (type === types.SHAPE_TOOL) {
            result = renderingShape;
        }
        if (type === types.AR_TOGGLE) {
            result = renderingArToggle;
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
        if (type === types.AR_CLEAN_TOOL) {
            result = renderingArClean;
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
            {toolbar.type === type && isOptionTool && renderOptionTools()}
            {renderTool()}
        </>
    );
};

export default ToolBar;
