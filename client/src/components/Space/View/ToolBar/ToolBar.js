import * as React from 'react';
import { useSelector } from 'react-redux';
import '../../Style/Space.css';
import styles from '../../Style/SpaceResponsive.module.css'
import * as types from '../../type';
import Tool from './Tool';
import useDisplay from '../../../../utils/CustomHooks/useDisplay';
import MoreHoriz from '@mui/icons-material/MoreHoriz';
import { Popover } from '@mui/material';

const ToolBar = props => {
    const { display } = useDisplay();
    const {
        toolType,
        content,
        totalPage,
        currentPage,
        zoom,
        activeObject,
        isPlay,
        is2DMode,
        isPenDraw,
        isZoomPlusDisable,
        isArOn,
        onZoom,
        onPage,
        onUndo,
        onRedo,
        onReset,
        onPlay,
    } = props;

    const toolBarRef = React.useRef();
    const notes = useSelector(state => state.space.notes);

    const [moreOptionAnchor, setMoreOptionAnchor] = React.useState();
    const openMoreOption = Boolean(moreOptionAnchor);
    const renderRemoteCam = () => {
        let result = [];

        result.push(
            <Tool
                type={types.PEN_TOOL}
                is2DMode={is2DMode}
                isPenDraw={isPenDraw}
                key={`${content.info.id} - ${types.PEN_TOOL}`}
                isArOn={isArOn}
            />,
        );

        result.push(
            <Tool
                type={types.SHAPE_TOOL}
                isArOn={isArOn}
                key={`${content.info.id} - ${types.SHAPE_TOOL}`}
            />,
        );

        result.push(
            <Tool
                toolType={toolType}
                type={types.AR_CLEAN_TOOL}
                onReset={onReset}
                markupLength={
                    content?.markups && content.markups.length ? content.markups.length : 0
                }
                is2DMode={is2DMode}
                key={`${content.info.id} - ${types.AR_CLEAN_TOOL}`}
                isArOn={isArOn}
            />,
        );

        result.push(
            <div className="VerticalLine" key={`${content.info.id} - VerticalLine_2`}></div>,
        );

        result.push(
            <Tool
                isArOn={isArOn}
                type={types.AR_TOGGLE}
                key={`${content.info.id} - ${types.AR_TOGGLE}`}
            />,
        );
        return result;
    };

    const renderImageOrPdf = () => {
        let result = [];

        result.push(
            <Tool
                toolType={toolType}
                type={types.HAND_TOOL}
                key={`${content.info.id} - ${types.HAND_TOOL}`}
            />,
        );
        result.push(
            <Tool type={types.WAND_TOOL} key={`${content.info.id} - ${types.WAND_TOOL}`} />,
        );
        result.push(
            <Tool
                type={types.PEN_TOOL}
                is2DMode={is2DMode}
                isPenDraw={isPenDraw}
                key={`${content.info.id} - ${types.PEN_TOOL}`}
            />,
        );
        result.push(
            <Tool
                type={types.HIGHLIGHT_TOOL}
                key={`${content.info.id} - ${types.HIGHLIGHT_TOOL}`}
            />,
        );
        result.push(
            <Tool type={types.ERASER_TOOL} key={`${content.info.id} - ${types.ERASER_TOOL}`} />,
        );
        result.push(
            <Tool
                type={types.TEXT_TOOL}
                activeObject={activeObject}
                key={`${content.info.id} - ${types.TEXT_TOOL}`}
            />,
        );
        result.push(
            <div className="VerticalLine" key={`${content.info.id} - VerticalLine_2`}></div>,
        );

        if(toolType === types.PDF_TOOL){
            result.push(
                <Tool
                    type={types.PAGE_TOOL}
                    toolType={toolType}
                    totalPage={totalPage}
                    currentPage={currentPage}
                    onPage={onPage}
                    key={`${content.info.id} - ${types.PAGE_TOOL}`}
                />,
            );
        }

        result.push(
            <div className="VerticalLine" key={`${content.info.id} - VerticalLine_2`}></div>,
        );
        // mobile responsive design
        if (display === 'mobile') {
            result.push(
                <>
                    <div
                        style={{ display: 'flex' }}
                        onMouseDown={e => {
                            setMoreOptionAnchor(e.currentTarget);
                        }}
                    >
                        <MoreHoriz fontSize="medium" />
                    </div>
                    <Popover
                        open={openMoreOption}
                        anchorEl={moreOptionAnchor}
                        onClose={
                            e=>{
                                setMoreOptionAnchor(null)
                            }
                        }
                        anchorOrigin={{
                            vertical: 'top',
                            horizontal: 'right',
                        }}
                        transformOrigin={{
                            vertical: 60,
                            horizontal: 'right',
                        }}
                    >
                        <div className={styles.MoreToolbarOptions} style={{display:'flex'}}>
                            <Tool
                                type={types.ZOOM_TOOL}
                                toolType={toolType}
                                zoom={zoom}
                                onZoom={onZoom}
                                isZoomPlusDisable={isZoomPlusDisable}
                                key={`${content.info.id} - ${types.ZOOM_TOOL}`}
                            />
                            <div
                                className="VerticalLine"
                                key={`${content.info.id} - VerticalLine_3`}
                            ></div>
                            
                            <Tool
                                type={types.UNDO_TOOL}
                                toolType={toolType}
                                onUndo={onUndo}
                                key={`${content.info.id} - ${types.UNDO_TOOL}`}
                            />
                            <Tool
                                type={types.REDO_TOOL}
                                onRedo={onRedo}
                                toolType={toolType}
                                key={`${content.info.id} - ${types.REDO_TOOL}`}
                            />
                            <div
                                className="VerticalLine"
                                key={`${content.info.id} - VerticalLine_4`}
                            ></div>
                            <Tool
                                toolType={toolType}
                                type={types.CLEAN_TOOL}
                                onReset={onReset}
                                markupLength={content && content.markups && content.markups.length}
                                key={`${content.info.id} - ${types.CLEAN_TOOL}`}
                            />
                        </div>
                    </Popover>
                </>,
            );
        } else {
            result.push(
                <Tool
                    type={types.ZOOM_TOOL}
                    toolType={toolType}
                    zoom={zoom}
                    onZoom={onZoom}
                    isZoomPlusDisable={isZoomPlusDisable}
                    key={`${content.info.id} - ${types.ZOOM_TOOL}`}
                />,
            );
            result.push(
                <div className="VerticalLine" key={`${content.info.id} - VerticalLine_3`}></div>,
            );
            result.push(
                <Tool
                    type={types.UNDO_TOOL}
                    toolType={toolType}
                    onUndo={onUndo}
                    key={`${content.info.id} - ${types.UNDO_TOOL}`}
                />,
            );
            result.push(
                <Tool
                    type={types.REDO_TOOL}
                    onRedo={onRedo}
                    toolType={toolType}
                    key={`${content.info.id} - ${types.REDO_TOOL}`}
                />,
            );
            result.push(
                <div className="VerticalLine" key={`${content.info.id} - VerticalLine_4`}></div>,
            );
            result.push(
                <Tool
                    toolType={toolType}
                    type={types.CLEAN_TOOL}
                    onReset={onReset}
                    markupLength={content && content.markups && content.markups.length}
                    key={`${content.info.id} - ${types.CLEAN_TOOL}`}
                />,
            );
        }

        return result;
    };

    // const renderPdf = () => {
    //     let result = [];
    //     result.push(
    //         <Tool
    //             toolType={toolType}
    //             type={types.HAND_TOOL}
    //             key={`${content.info.id} - ${types.HAND_TOOL}`}
    //         />,
    //     );
    //     result.push(
    //         <Tool type={types.WAND_TOOL} key={`${content.info.id} - ${types.WAND_TOOL}`} />,
    //     );
    //     result.push(
    //         <Tool
    //             type={types.PEN_TOOL}
    //             is2DMode={is2DMode}
    //             isPenDraw={isPenDraw}
    //             key={`${content.info.id} - ${types.PEN_TOOL}`}
    //         />,
    //     );
    //     result.push(
    //         <Tool
    //             type={types.HIGHLIGHT_TOOL}
    //             key={`${content.info.id} - ${types.HIGHLIGHT_TOOL}`}
    //         />,
    //     );
    //     result.push(
    //         <Tool type={types.ERASER_TOOL} key={`${content.info.id} - ${types.ERASER_TOOL}`} />,
    //     );
    //     result.push(
    //         <Tool
    //             type={types.TEXT_TOOL}
    //             activeObject={activeObject}
    //             key={`${content.info.id} - ${types.TEXT_TOOL}`}
    //         />,
    //     );
    //     result.push(
    //         <div className="VerticalLine" key={`${content.info.id} - VerticalLine_2`}></div>,
    //     );
    //     result.push(
    //         <Tool
    //             type={types.PAGE_TOOL}
    //             toolType={toolType}
    //             totalPage={totalPage}
    //             currentPage={currentPage}
    //             onPage={onPage}
    //             key={`${content.info.id} - ${types.PAGE_TOOL}`}
    //         />,
    //     );
    //     result.push(
    //         <div className="VerticalLine" key={`${content.info.id} - VerticalLine_3`}></div>,
    //     );
    //     result.push(
    //         <Tool
    //             type={types.ZOOM_TOOL}
    //             toolType={toolType}
    //             zoom={zoom}
    //             onZoom={onZoom}
    //             key={`${content.info.id} - ${types.ZOOM_TOOL}`}
    //             isZoomPlusDisable={isZoomPlusDisable}
    //         />,
    //     );
    //     result.push(
    //         <div className="VerticalLine" key={`${content.info.id} - VerticalLine_4`}></div>,
    //     );
    //     result.push(
    //         <Tool
    //             type={types.UNDO_TOOL}
    //             toolType={toolType}
    //             onUndo={onUndo}
    //             key={`${content.info.id} - ${types.UNDO_TOOL}`}
    //         />,
    //     );
    //     result.push(
    //         <Tool
    //             type={types.REDO_TOOL}
    //             onRedo={onRedo}
    //             toolType={toolType}
    //             key={`${content.info.id} - ${types.REDO_TOOL}`}
    //         />,
    //     );
    //     result.push(
    //         <div className="VerticalLine" key={`${content.info.id} - VerticalLine_5`}></div>,
    //     );
    //     result.push(
    //         <Tool
    //             key={`${content.info.id} - ${types.CLEAN_TOOL}`}
    //             toolType={toolType}
    //             type={types.CLEAN_TOOL}
    //             onReset={onReset}
    //             markupLength={content && content.markups && content.markups.length}
    //         />,
    //     );
    //     return result;
    // };

    const renderVideo = () => {
        let result = [];
        result.push(
            <Tool
                type={types.PLAY_TOOL}
                onPlay={onPlay}
                isPlay={isPlay}
                moduleName={content.module_name}
                key={`${content.info.id} - ${types.PLAY_TOOL}`}
            />,
        );
        result.push(
            <Tool
                type={types.PEN_TOOL}
                is2DMode={is2DMode}
                isPenDraw={isPenDraw}
                key={`${content.info.id} - ${types.PEN_TOOL}`}
            />,
        );
        result.push(
            <Tool
                type={types.HIGHLIGHT_TOOL}
                key={`${content.info.id} - ${types.HIGHLIGHT_TOOL}`}
            />,
        );
        result.push(
            <Tool type={types.ERASER_TOOL} key={`${content.info.id} - ${types.ERASER_TOOL}`} />,
        );
        result.push(
            <div className="VerticalLine" key={`${content.info.id} - VerticalLine_1`}></div>,
        );
        result.push(
            <Tool
                type={types.UNDO_TOOL}
                toolType={toolType}
                onUndo={onUndo}
                key={`${content.info.id} - ${types.UNDO_TOOL}`}
            />,
        );
        result.push(
            <Tool
                type={types.REDO_TOOL}
                onRedo={onRedo}
                toolType={toolType}
                key={`${content.info.id} - ${types.REDO_TOOL}`}
            />,
        );
        result.push(
            <div className="VerticalLine" key={`${content.info.id} - VerticalLine_2`}></div>,
        );
        result.push(
            <Tool
                toolType={toolType}
                type={types.CLEAN_TOOL}
                onReset={onReset}
                markupLength={content && content.markups && content.markups.length}
                key={`${content.info.id} - ${types.CLEAN_TOOL}`}
            />,
        );
        return result;
    };

    const renderTools = () => {
        let result = <></>;
        if (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL) {
            result = renderRemoteCam();
        }
        if (
            toolType === types.IMAGE_TOOL ||
            toolType === types.QUICK_CAPTURE_TOOL ||
            toolType === types.QUICK_NOTE_TOOL
        ) {
            result = renderImageOrPdf();
        }
        if (toolType === types.PDF_TOOL) {
            result = renderImageOrPdf();
        }
        if (toolType === types.VIDEO_TOOL) {
            result = renderVideo();
        }
        return result;
    };

    return (
        <>
            {content && notes?.selected_note?.id ? null : (
                <div
                    className="ToolBarContainer"
                    ref={toolBarRef}
                    onClick={e => {
                        e.stopPropagation();
                    }}
                >
                    {renderTools()}
                </div>
            )}
        </>
    );
};

export default React.memo(ToolBar);
