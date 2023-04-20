import * as React from 'react';
import '../../Style/Space.css';
import * as types from '../../type';
import Tool from './Tool';

const ToolBar = props => {
    const {
        toolType,
        content,
        onZoom,
        totalPage,
        currentPage,
        onPage,
        zoom,
        isPlay,
        is2DMode,
        isPenDraw,
        onUndo,
        onRedo,
        onReset,
        onPlay,
        activeObject,
    } = props;

    const toolBarRef = React.useRef();

    const renderRemoteCam = () => {
        let result = [];
        result.push(<Tool type={types.WAND_TOOL} key={`${content.info.id} - ${types.WAND_TOOL}`} />);

        result.push(
            <Tool
                toolType={toolType}
                type={types.HAND_TOOL}
                key={`${content.info.id} - ${types.HAND_TOOL}`}
            />,
        );
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_1`}></div>);

        result.push(
            <Tool
                type={types.PEN_TOOL}
                is2DMode={is2DMode}
                isPenDraw={isPenDraw}
                key={`${content.info.id} - ${types.PEN_TOOL}`}
            />,
        );

        if (content.module_name === 'zinnoGLASS') {
            result.push(
                <Tool type={types.STAMP_TOOL} key={`${content.info.id} - ${types.STAMP_TOOL}`} />,
            );
        } else {
            result.push(
                <Tool
                    type={types.HIGHLIGHT_TOOL}
                    key={`${content.info.id} - ${types.HIGHLIGHT_TOOL}`}
                />,
            );
        }

        result.push(<Tool type={types.ERASER_TOOL} key={`${content.info.id} - ${types.ERASER_TOOL}`} />);

        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_2`}></div>);
        result.push(
            <Tool
                type={types.ZOOM_TOOL}
                toolType={toolType}
                zoom={zoom}
                onZoom={onZoom}
                key={`${content.info.id} - ${types.ZOOM_TOOL}`}
            />,
        );

        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_3`}></div>);
        result.push(
            <Tool
                type={types.UNDO_TOOL}
                toolType={toolType}
                onUndo={onUndo}
                is2DMode={is2DMode}
                key={`${content.info.id} - ${types.UNDO_TOOL}`}
            />,
        );
        result.push(
            <Tool
                type={types.REDO_TOOL}
                onRedo={onRedo}
                toolType={toolType}
                is2DMode={is2DMode}
                key={`${content.info.id} - ${types.REDO_TOOL}`}
            />,
        );
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_4`}></div>);
        result.push(
            <Tool
                toolType={toolType}
                type={types.CLEAN_TOOL}
                onReset={onReset}
                markupLength={content && content.markups && content.markups.length}
                is2DMode={is2DMode}
                key={`${content.info.id} - ${types.CLEAN_TOOL}`}
            />,
        );

        return result;
    };

    const renderImage = () => {
        let result = [];

        result.push(
            <Tool
                toolType={toolType}
                type={types.HAND_TOOL}
                key={`${content.info.id} - ${types.HAND_TOOL}`}
            />,
        );
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_1`}></div>);
        result.push(<Tool type={types.WAND_TOOL} key={`${content.info.id} - ${types.WAND_TOOL}`} />);
        result.push(
            <Tool
                type={types.PEN_TOOL}
                is2DMode={is2DMode}
                isPenDraw={isPenDraw}
                key={`${content.info.id} - ${types.PEN_TOOL}`}
            />,
        );
        result.push(
            <Tool type={types.HIGHLIGHT_TOOL} key={`${content.info.id} - ${types.HIGHLIGHT_TOOL}`} />,
        );
        result.push(<Tool type={types.ERASER_TOOL} key={`${content.info.id} - ${types.ERASER_TOOL}`} />);
        result.push(
            <Tool
                type={types.TEXT_TOOL}
                activeObject={activeObject}
                key={`${content.info.id} - ${types.TEXT_TOOL}`}
            />,
        );
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_2`}></div>);
        result.push(
            <Tool
                type={types.ZOOM_TOOL}
                toolType={toolType}
                zoom={zoom}
                onZoom={onZoom}
                key={`${content.info.id} - ${types.ZOOM_TOOL}`}
            />,
        );
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_3`}></div>);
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
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_4`}></div>);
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

    const renderPdf = () => {
        let result = [];
        result.push(<Tool type={types.WAND_TOOL} key={`${content.info.id} - ${types.WAND_TOOL}`} />);
        result.push(
            <Tool
                toolType={toolType}
                type={types.HAND_TOOL}
                key={`${content.info.id} - ${types.HAND_TOOL}`}
            />,
        );
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_1`}></div>);
        result.push(
            <Tool
                type={types.PEN_TOOL}
                is2DMode={is2DMode}
                isPenDraw={isPenDraw}
                key={`${content.info.id} - ${types.PEN_TOOL}`}
            />,
        );
        result.push(
            <Tool type={types.HIGHLIGHT_TOOL} key={`${content.info.id} - ${types.HIGHLIGHT_TOOL}`} />,
        );
        result.push(<Tool type={types.ERASER_TOOL} key={`${content.info.id} - ${types.ERASER_TOOL}`} />);
        result.push(
            <Tool
                type={types.TEXT_TOOL}
                activeObject={activeObject}
                key={`${content.info.id} - ${types.TEXT_TOOL}`}
            />,
        );
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_2`}></div>);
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
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_3`}></div>);
        result.push(
            <Tool
                type={types.ZOOM_TOOL}
                toolType={toolType}
                zoom={zoom}
                onZoom={onZoom}
                key={`${content.info.id} - ${types.ZOOM_TOOL}`}
            />,
        );
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_4`}></div>);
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
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_5`}></div>);
        result.push(
            <Tool
                key={`${content.info.id} - ${types.CLEAN_TOOL}`}
                toolType={toolType}
                type={types.CLEAN_TOOL}
                onReset={onReset}
                markupLength={content && content.markups && content.markups.length}
            />,
        );
        return result;
    };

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
            <Tool type={types.HIGHLIGHT_TOOL} key={`${content.info.id} - ${types.HIGHLIGHT_TOOL}`} />,
        );
        result.push(<Tool type={types.ERASER_TOOL} key={`${content.info.id} - ${types.ERASER_TOOL}`} />);
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_1`}></div>);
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
        result.push(<div className="VerticalLine" key={`${content.info.id} - VerticalLine_2`}></div>);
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
        if (toolType === types.IMAGE_TOOL || toolType === types.QUICK_CAPTURE_TOOL) {
            result = renderImage();
        }
        if (toolType === types.PDF_TOOL) {
            result = renderPdf();
        }
        if (toolType === types.VIDEO_TOOL) {
            result = renderVideo();
        }
        return result;
    };

    return (
        <>
            {content &&
            content.tempData?.selectedObject &&
            (content.tempData.selectedObject.selectedNote ||
                content.tempData.selectedObject.threadNote) ? null : (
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

export default ToolBar;
