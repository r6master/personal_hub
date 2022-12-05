import * as React from 'react';
import '../../Style/Space.css';
import * as types from '../../type';
import { useDispatch, useSelector } from 'react-redux';
import Tool from './Tool';

const ToolBar = props => {
    const dispatch = useDispatch();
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
    } = props;

    const toolBarRef = React.useRef();
    const contentMarkup = useSelector(state => state.content_markup);

    React.useEffect(() => {
        if (contentMarkup.content_markup.type === 'pause') {
            if (contentMarkup.content_markup.content_id !== content.id) return;
        }

        if (contentMarkup.content_markup.type === 'resume') {
            if (contentMarkup.content_markup.content_id !== content.id) return;
        }
    }, [contentMarkup]);

    const renderRemoteCam = () => {
        let result = [];
        if (content.module_name === 'zinnoGLASS') {
            result.push(
                <Tool
                    type={types.PLAY_TOOL}
                    onPlay={onPlay}
                    isPlay={isPlay}
                    moduleName={content.module_name}
                />,
            );
        }

        if (
            content.module_name === 'zinnoGLASS' ||
            (content.module_name !== 'zinnoGLASS' && !is2DMode)
        ) {
            result.push(<Tool type={types.WAND_TOOL} />);
            result.push(<Tool toolType={toolType} type={types.HAND_TOOL} />);
            result.push(<div className="VerticalLine"></div>);
        }

        result.push(<Tool type={types.PEN_TOOL} is2DMode={is2DMode} isPenDraw={isPenDraw} />);

        if (
            content.module_name === 'zinnoGLASS' ||
            (content.module_name !== 'zinnoGLASS' && !is2DMode)
        ) {
            result.push(<Tool type={types.STAMP_TOOL} />);
        } else {
            result.push(<Tool type={types.HIGHLIGHT_TOOL} />);
        }

        result.push(<Tool type={types.ERASER_TOOL} />);

        if (content.module_name !== 'zinnoGLASS' && !is2DMode) {
            result.push(<div className="VerticalLine"></div>);
            result.push(
                <Tool type={types.ZOOM_TOOL} toolType={toolType} zoom={zoom} onZoom={onZoom} />,
            );
        }

        if (
            content.module_name === 'zinnoGLASS' ||
            (content.module_name !== 'zinnoGLASS' && !is2DMode)
        ) {
            result.push(<div className="VerticalLine"></div>);
            result.push(<Tool type={types.UNDO_TOOL} toolType={toolType} onUndo={onUndo} />);
            result.push(<Tool type={types.REDO_TOOL} onRedo={onRedo} toolType={toolType} />);
            result.push(<div className="VerticalLine"></div>);
            result.push(
                <Tool
                    toolType={toolType}
                    type={types.CLEAN_TOOL}
                    onReset={onReset}
                    markupLength={content && content.markups && content.markups.length}
                />,
            );
        }

        return result;
    };
    const renderImage = () => {
        let result = [];
        result.push(<Tool type={types.WAND_TOOL} />);
        result.push(<Tool toolType={toolType} type={types.HAND_TOOL} />);
        result.push(<div className="VerticalLine"></div>);
        result.push(<Tool type={types.PEN_TOOL} is2DMode={is2DMode} isPenDraw={isPenDraw} />);
        result.push(<Tool type={types.HIGHLIGHT_TOOL} />);
        result.push(<Tool type={types.ERASER_TOOL} />);
        result.push(<Tool type={types.TEXT_TOOL} />);
        result.push(<div className="VerticalLine"></div>);
        result.push(
            <Tool type={types.ZOOM_TOOL} toolType={toolType} zoom={zoom} onZoom={onZoom} />,
        );
        result.push(<div className="VerticalLine"></div>);
        result.push(<Tool type={types.UNDO_TOOL} toolType={toolType} onUndo={onUndo} />);
        result.push(<Tool type={types.REDO_TOOL} onRedo={onRedo} toolType={toolType} />);
        result.push(<div className="VerticalLine"></div>);
        result.push(
            <Tool
                toolType={toolType}
                type={types.CLEAN_TOOL}
                onReset={onReset}
                markupLength={content && content.markups && content.markups.length}
            />,
        );
        return result;
    };
    const renderPdf = () => {
        let result = [];
        result.push(<Tool type={types.WAND_TOOL} />);
        result.push(<Tool toolType={toolType} type={types.HAND_TOOL} />);
        result.push(<div className="VerticalLine"></div>);
        result.push(<Tool type={types.PEN_TOOL} is2DMode={is2DMode} isPenDraw={isPenDraw} />);
        result.push(<Tool type={types.HIGHLIGHT_TOOL} />);
        result.push(<Tool type={types.ERASER_TOOL} />);
        result.push(<Tool type={types.TEXT_TOOL} />);
        result.push(<div className="VerticalLine"></div>);
        result.push(
            <Tool
                type={types.PAGE_TOOL}
                toolType={toolType}
                totalPage={totalPage}
                currentPage={currentPage}
                onPage={onPage}
            />,
        );
        result.push(<div className="VerticalLine"></div>);
        result.push(
            <Tool type={types.ZOOM_TOOL} toolType={toolType} zoom={zoom} onZoom={onZoom} />,
        );
        result.push(<div className="VerticalLine"></div>);
        result.push(<Tool type={types.UNDO_TOOL} toolType={toolType} onUndo={onUndo} />);
        result.push(<Tool type={types.REDO_TOOL} onRedo={onRedo} toolType={toolType} />);
        result.push(<div className="VerticalLine"></div>);
        result.push(
            <Tool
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
            />,
        );
        result.push(<Tool type={types.PEN_TOOL} is2DMode={is2DMode} isPenDraw={isPenDraw} />);
        result.push(<Tool type={types.HIGHLIGHT_TOOL} />);
        result.push(<Tool type={types.ERASER_TOOL} />);
        result.push(<div className="VerticalLine"></div>);
        result.push(<Tool type={types.UNDO_TOOL} toolType={toolType} onUndo={onUndo} />);
        result.push(<Tool type={types.REDO_TOOL} onRedo={onRedo} toolType={toolType} />);
        result.push(<div className="VerticalLine"></div>);
        result.push(
            <Tool
                toolType={toolType}
                type={types.CLEAN_TOOL}
                onReset={onReset}
                markupLength={content && content.markups && content.markups.length}
            />,
        );
        return result;
    };

    const renderTools = () => {
        let result = <></>;
        if (toolType === types.AR_CAM_TOOL || toolType === types.MODEL_TOOL) {
            result = renderRemoteCam();
        }
        if (toolType === types.IMAGE_TOOL) {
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
            <div
                className="ToolBarContainer"
                ref={toolBarRef}
                onClick={e => {
                    e.stopPropagation();
                }}
            >
                {renderTools()}
            </div>
        </>
    );
};

export default ToolBar;
