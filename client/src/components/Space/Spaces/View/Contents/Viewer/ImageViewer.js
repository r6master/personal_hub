import * as React from 'react';
import '../../../../Style/Spaces.css';
import { Stage, Layer, Line, Text, Image } from 'react-konva';
import useImage from 'use-image';
import * as types from '../../../type';
import ToolBar from '../ToolBar';
import { useDispatch, useSelector } from 'react-redux';
import { addMarkup } from '../../../socket';
import { sendDataDataChannel } from '../../../webrtcSocket';

const ImageViewer = props => {
    const { content } = props;
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const [width, setWidth] = React.useState(0);
    const [height, setHeight] = React.useState(0);
    const [lines, setLines] = React.useState([]);
    const isDrawing = React.useRef(false);
    const [image] = useImage(content.url);
    const imageViewerRef = React.useRef();

    React.useEffect(() => {
        handleResizeStage();
        window.addEventListener('resize', handleResizeStage);
        return () => {
            window.removeEventListener('resize', handleResizeStage);
        };
    }, []);

    React.useEffect(() => {
        if (toolBarOption.mode === types.PEN_TOOL) {
        } else if (toolBarOption.mode === types.HIGHLIGHT_TOOL) {
        }
    }, [toolBarOption]);

    const handleResizeStage = () => {
        if (imageViewerRef.current) {
            setWidth(imageViewerRef.current.clientWidth);
            setHeight(imageViewerRef.current.clientHeight);
        }
    };

    const handleMouseDown = e => {
        isDrawing.current = true;
        const pos = e.target.getStage().getPointerPosition();
        setLines([
            ...lines,
            { type: toolBarOption.mode, points: [pos.x, pos.y], option: toolBarOption.option },
        ]);
    };

    const handleMouseMove = e => {
        // no drawing - skipping
        if (!isDrawing.current) {
            return;
        }
        const stage = e.target.getStage();
        const point = stage.getPointerPosition();
        let lastLine = lines[lines.length - 1];
        // add point
        lastLine.points = lastLine.points.concat([point.x, point.y]);

        // replace last
        lines.splice(lines.length - 1, 1, lastLine);
        setLines(lines.concat());
    };

    const handleMouseUp = () => {
        isDrawing.current = false;
        let lastLine = lines[lines.length - 1];

        let markup_data = {
            attribute: {
                type: lastLine.type,
                ...lastLine.option,
            },
            data: { points: lastLine.points },
        };
        addMarkup(content.id, markup_data);
        sendDataDataChannel({ type:"add_markup", markup_data });
    };

    return (
        <div className="ImageViewer" ref={imageViewerRef} onChange={handleResizeStage}>
            <Stage
                width={width}
                height={height}
                onMouseDown={handleMouseDown}
                onMousemove={handleMouseMove}
                onMouseup={handleMouseUp}
            >
                <Layer>
                    <Text text="Just start drawing" x={5} y={30} />
                    <Image width={width} height={height} image={image} />
                    {lines.map((line, i) => (
                        <Line
                            key={i}
                            points={line.points}
                            stroke={line.option.color}
                            strokeWidth={line.option.weight}
                            lineCap="round"
                        />
                    ))}
                </Layer>
            </Stage>
            <ToolBar toolType={types.IMAGE_TOOL} />
        </div>
    );
};

export default ImageViewer;
