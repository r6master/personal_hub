import * as React from 'react';
import '../../../../Style/Spaces.css';
import { Stage, Layer, Line, Text, Image, Transformer, Rect } from 'react-konva';
import useImage from 'use-image';
import * as types from '../../../type';
import ToolBar from '../ToolBar';
import { useDispatch, useSelector } from 'react-redux';
import { addMarkup, updateMarkup, removeMarkup, clearMarkups } from '../../../socket';
import { sendDataDataChannel } from '../../../webrtcSocket';
import {
    addContentMarkUps,
    updateContentMarkUps,
    resetContentMarkUps,
    resetSpaceContentZoom,
    removeContentMarkUps,
} from '../../../../../../actions';
import { ActionCreators } from 'redux-undo';
import { uuid } from 'uuidv4';
import Konva from 'konva';
import { convertHexToRGBA } from '../../../../../../utils/convertColor';

function ResizableText({
    id,
    x,
    y,
    text,
    width,
    fill,
    fontSize,
    onDragEnd,
    onTextTransform,
    draggable,
    align,
    onMousemove,
    scaleX,
    scaleY,
    rotation,
}) {
    const textRef = React.useRef(null);
    const transformerRef = React.useRef(null);

    React.useEffect(() => {
        if (draggable && transformerRef.current !== null) {
            transformerRef.current.nodes([textRef.current]);
            transformerRef.current.getLayer().batchDraw();
        }
    }, [draggable]);

    const transformer = draggable ? (
        <Transformer
            ref={transformerRef}
            rotateEnabled={true}
            flipEnabled={false}
            boundBoxFunc={(oldBox, newBox) => {
                return newBox;
            }}
        />
    ) : null;

    return (
        <>
            <Text
                id={id}
                x={x}
                y={y}
                ref={textRef}
                text={text}
                fill={fill}
                fontSize={fontSize}
                perfectDrawEnabled={false}
                width={width}
                onTransform={onTextTransform}
                onDragEnd={onDragEnd}
                draggable={draggable}
                wrap="char"
                align={align}
                onMousemove={onMousemove}
                scaleX={scaleX}
                scaleY={scaleY}
                rotation={rotation}
            />
            {transformer}
        </>
    );
}

const ImageViewer = props => {
    const { content, isControl } = props;
    const dispatch = useDispatch();
    const shapeRef = React.useRef();
    const trRef = React.useRef();
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const contentMarkup = useSelector(state => state.content_markup_reducer);
    const contentMarkups = useSelector(state => state.content_markups_reducer);
    const [lineRefs, setLineRefs] = React.useState(null);
    const [stageRef, setStageRef] = React.useState(null);
    const isDrawing = React.useRef(false);
    const [isDrag, setIsDrag] = React.useState(false);
    const [image] = useImage(content.url);
    const imageViewerRef = React.useRef();
    const [inputText, setInputText] = React.useState('');
    const [isDisable, setIsDisable] = React.useState(false);
    const [line, setLine] = React.useState([]);
    const [tempLine, setTempLine] = React.useState([]);
    const [zoom, setZoom] = React.useState(100);
    const [width, setWidth] = React.useState(0);
    const [height, setHeight] = React.useState(0);

    React.useEffect(() => {
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
            dispatch(resetContentMarkUps());
            dispatch(resetSpaceContentZoom());
            dispatch(ActionCreators.jumpToPast(0));
        };
    }, []);

    React.useEffect(() => {
        setWidth(imageViewerRef.current.clientWidth);
        setHeight(imageViewerRef.current.clientHeight);
    }, [stageRef]);

    React.useEffect(() => {
        if (contentMarkup.content_markup.content_id !== content.id) return;

        if (contentMarkup.content_markup.mode === types.CLEAN_TOOL) {
            dispatch(resetContentMarkUps());
            return;
        }

        if (contentMarkup.content_markup.mode === types.UNDO_TOOL) {
            dispatch(ActionCreators.undo());
            return;
        }

        if (contentMarkup.content_markup.mode === types.REDO_TOOL) {
            dispatch(ActionCreators.redo());
            return;
        }

        if (contentMarkup.content_markup.mode === types.ERASER_TOOL) {
            dispatch(removeContentMarkUps(contentMarkup.content_markup.id));
            return;
        }

        if (contentMarkup.content_markup.mode === types.CURSOR_TOOL) {
            dispatch(updateContentMarkUps(contentMarkup.content_markup));
            return;
        }

        if (
            contentMarkup.content_markup.mode === types.PEN_TOOL ||
            contentMarkup.content_markup.mode === types.HIGHLIGHT_TOOL ||
            contentMarkup.content_markup.mode === types.TEXT_TOOL
        ) {
            dispatch(updateContentMarkUps(contentMarkup.content_markup));
            return;
        }

        if (contentMarkup.content_markup.mode === types.WAND_TOOL) {
            setLine(contentMarkup.content_markup.data.line);
            setTimeout(() => {
                if (lineRefs === null) return;
                lineRefs.to({
                    opacity: 0,
                    duration: 0.5,
                });
            }, 2000);

            return;
        }
    }, [contentMarkup]);

    React.useEffect(() => {
        setIsDrag(toolBarOption.mode === types.CURSOR_TOOL);
    }, [toolBarOption]);

    React.useEffect(() => {
        if (lineRefs === null) return;
        lineRefs.to({
            opacity: 0,
            duration: 0.5,
        });
    }, [line]);

    React.useEffect(() => {
        if (stageRef === null) return;

        let oldScale = stageRef.scaleX();

        var center = {
            x: stageRef.width() / 2,
            y: stageRef.height() / 2,
        };

        var relatedTo = {
            x: (center.x - stageRef.x()) / oldScale,
            y: (center.y - stageRef.y()) / oldScale,
        };

        var newScale = 1 * (zoom * 0.01);

        stageRef.scale({
            x: newScale,
            y: newScale,
        });

        var newPos = {
            x: center.x - relatedTo.x * newScale,
            y: 0,
        };
        stageRef.position(newPos);
        stageRef.batchDraw();
    }, [zoom]);

    React.useEffect(() => {
        dispatch(resetContentMarkUps());
        if (content.markups.length !== 0) {
            content.markups.map(element => {
                let markup_data = {
                    content_id: content.id,
                    id: element.id,
                    mode: element.mode,
                    attribute: element.attribute,
                    data: element.data,
                };
                dispatch(addContentMarkUps(markup_data));
            });
        }
        dispatch(ActionCreators.clearHistory());
    }, [content.markups]);

    const handleResize = () => {
        setWidth(imageViewerRef.current.clientWidth);
        setHeight(imageViewerRef.current.clientHeight);
    };

    const handleChangeText = event => {
        setInputText(event.target.value);
    };

    const handleKeyPress = e => {
        if (inputText === '' || inputText === null) return;

        if (e.key === 'Enter') {
            setIsDisable(true);
        }
    };

    const handleZoom = zoom => {
        setZoom(zoom);
    };

    function getRelativePointerPosition(node) {
        // the function will return pointer position relative to the passed node
        var transform = node.getAbsoluteTransform().copy();
        // to detect relative position we need to invert transform
        transform.invert();

        // get pointer (say mouse or touch) position
        var pos = node.getStage().getPointerPosition();

        // now we find a relative point
        return transform.point(pos);
    }

    const handleMouseDown = e => {
        if (
            toolBarOption.mode === types.CURSOR_TOOL ||
            toolBarOption.mode === types.HAND_TOOL ||
            toolBarOption.mode === types.TEXT_TOOL
        )
            return;
        // const pos = e.target.getStage().getPointerPosition();
        const pos = getRelativePointerPosition(e.target);
        if (toolBarOption.mode === types.WAND_TOOL) {
            isDrawing.current = true;
            setLine([...line, { type: toolBarOption.mode, points: [pos.x, pos.y] }]);
        } else if (toolBarOption.mode === types.ERASER_TOOL) {
            isDrawing.current = true;
        } else {
            isDrawing.current = true;

            setTempLine([
                ...tempLine,
                {
                    id: uuid(),
                    type: toolBarOption.mode,
                    points: [pos.x, pos.y],
                    movePoint: { x: null, y: null },
                    option: {
                        color: toolBarOption.option.color,
                        weight:
                            toolBarOption.mode === types.PEN_TOOL
                                ? toolBarOption.option.weight * 10 + 5
                                : toolBarOption.option.weight * 10 + 10,
                    },
                },
            ]);
        }
    };

    const handleMouseMove = async e => {
        if (
            toolBarOption.mode === types.CURSOR_TOOL ||
            toolBarOption.mode === types.HAND_TOOL ||
            toolBarOption.mode === types.TEXT_TOOL ||
            toolBarOption.mode === types.ERASER_TOOL
        )
            return;
        // no drawing - skipping
        if (!isDrawing.current) {
            return;
        }

        const pos = getRelativePointerPosition(e.target);

        if (toolBarOption.mode === types.WAND_TOOL) {
            let lastLine = line[line.length - 1];
            // add point
            lastLine.points = lastLine.points.concat([pos.x, pos.y]);

            // replace last
            line.splice(line.length - 1, 1, lastLine);
            setLine(line.concat());
            setTimeout(
                sendDataDataChannel(
                    JSON.stringify({
                        content_id: content.id,
                        id: null,
                        mode: toolBarOption.mode,
                        attribute: null,
                        data: { points: lastLine.points, line },
                    }),
                ),
                2000,
            );
        } else {
            let lastLine = tempLine[tempLine.length - 1];

            if (!lastLine) {
                return;
            }
            lastLine.points = lastLine.points.concat([pos.x, pos.y]);
            tempLine.splice(tempLine.length - 1, 1, lastLine);
            setTempLine(tempLine.concat());
        }
    };

    const handleMouseUp = async e => {
        if (
            toolBarOption.mode === types.CURSOR_TOOL ||
            toolBarOption.mode === types.HAND_TOOL ||
            toolBarOption.mode === types.TEXT_TOOL
        )
            return;
        isDrawing.current = false;

        if (toolBarOption.mode !== types.WAND_TOOL && toolBarOption.mode !== types.ERASER_TOOL) {
            let lastLine = tempLine[tempLine.length - 1];

            if (!lastLine) {
                return;
            }

            let markup_data = {
                content_id: content.id,
                id: lastLine.id,
                mode: toolBarOption.mode,
                attribute: lastLine.option,
                data: {
                    points: lastLine.points,
                    movePoint: { x: 0, y: 0 },
                },
            };

            addMarkup(content.id, markup_data);
            sendDataDataChannel(JSON.stringify(markup_data));
            dispatch(addContentMarkUps(markup_data));
            setTempLine([]);
        }
    };

    const handleMouseClick = e => {
        if (toolBarOption.mode !== types.WAND_TOOL && toolBarOption.mode !== types.TEXT_TOOL) {
            return;
        }

        if (inputText === '') return;
        const pos = getRelativePointerPosition(e.target);
        let markup_data = {
            content_id: content.id,
            id: uuid(),
            mode: toolBarOption.mode,
            attribute: toolBarOption.option,
            data: {
                points: [pos.x, pos.y],
                text: inputText,
                size: 30,
                width: 300,
                scaleX: 1,
                scaleY: 1,
                rotation: 0,
            },
        };

        dispatch(addContentMarkUps(markup_data));

        addMarkup(content.id, markup_data);
        sendDataDataChannel(JSON.stringify(markup_data));
        setInputText('');
        setIsDisable(false);
    };

    const handleDragEnd = (id, e) => {
        if (isDrag) {
            console.log(id);
            console.log(e);


            let markup = contentMarkups.present.content_markups.find(
                element => element.id === id,
            );

            let markup_data = markup;
            if (markup.mode !== types.TEXT_TOOL) {
                markup_data = {
                    content_id: content.id,
                    id: markup.id,
                    mode: toolBarOption.mode,
                    attribute: markup.attribute,
                    data: {
                        points: markup.data.points,
                        movePoint: { x: e.target.attrs.x, y: e.target.attrs.y },
                    },
                };
            } else {
                markup_data = {
                    content_id: content.id,
                    id: markup.id,
                    mode: toolBarOption.mode,
                    attribute: markup.attribute,
                    data: { ...markup.data, points: [e.target.attrs.x, e.target.attrs.y] },
                };
            }

            sendDataDataChannel(JSON.stringify(markup_data));
            dispatch(updateContentMarkUps(markup_data));
            updateMarkup(content.id, { ...markup_data, mode: markup.mode });
        }
    };

    const handleObjectMouseMove = id => {
        if (!isDrawing.current) {
            return;
        }

        if (toolBarOption.mode === types.ERASER_TOOL) {
            if (toolBarOption.mode === types.ERASER_TOOL) {
                const markup_data = {
                    content_id: content.id,
                    id: id,
                    mode: toolBarOption.mode,
                    attribute: null,
                    data: null,
                };
                dispatch(removeContentMarkUps(id));
                removeMarkup(id);
                sendDataDataChannel(JSON.stringify(markup_data));
            }
        }
    };

    const handleTextTransform = e => {
        let markup = contentMarkups.present.content_markups.find(
            element => element.id === e.target.attrs.id,
        );

        let markup_data = {
            content_id: content.id,
            id: markup.id,
            mode: toolBarOption.mode,
            attribute: markup.attribute,
            data: {
                ...markup.data,
                points: [e.target.attrs.x, e.target.attrs.y],
                scaleX: e.target.attrs.scaleX,
                scaleY: e.target.attrs.scaleY,
                rotation: e.target.attrs.rotation,
            },
        };

        sendDataDataChannel(JSON.stringify(markup_data));
        dispatch(updateContentMarkUps(markup_data));
        updateMarkup(content.id, { ...markup_data, mode: markup.mode });
    };

    const renderMarkup = () => {
        let markupArr = contentMarkups.present.content_markups;
        let result = [];
        for (let i = 0; i < markupArr.length; i++) {
            if (
                markupArr[i].mode === types.PEN_TOOL ||
                markupArr[i].mode === types.HIGHLIGHT_TOOL
            ) {
                result.push(
                    <>
                        <Line
                            id={markupArr[i].id}
                            points={markupArr[i].data.points}
                            stroke={markupArr[i].attribute.color}
                            strokeWidth={markupArr[i].attribute.weight}
                            x={markupArr[i].data.movePoint.x}
                            y={markupArr[i].data.movePoint.y}
                            lineCap="round"
                            draggable={toolBarOption.mode === types.CURSOR_TOOL}
                            onDragEnd={(e)=>handleDragEnd(markupArr[i].id, e)}
                            onMousemove={() => {
                                isControl && handleObjectMouseMove(markupArr[i].id);
                            }}
                        />
                    </>,
                );
            }

            if (markupArr[i].mode === types.TEXT_TOOL) {
                if (markupArr[i].data.text) {
                    result.push(
                        <>
                            <ResizableText
                                id={markupArr[i].id}
                                x={markupArr[i].data.points[0]}
                                y={markupArr[i].data.points[1]}
                                text={markupArr[i].data.text}
                                width={markupArr[i].data.width}
                                fill={markupArr[i].attribute.color}
                                fontSize={markupArr[i].data.size}
                                onDragEnd={()=>handleDragEnd(markupArr[i].id)}
                                onTextTransform={handleTextTransform}
                                draggable={toolBarOption.mode === types.CURSOR_TOOL}
                                align={markupArr[i].attribute.align}
                                onMousemove={() => {
                                    isControl && handleObjectMouseMove(markupArr[i].id);
                                }}
                                scaleX={markupArr[i].data.scaleX}
                                scaleY={markupArr[i].data.scaleY}
                                rotation={markupArr[i].data.rotation}
                            />
                        </>,
                    );
                }
            }
        }
        return result;
    };

    return (
        <div className="ImageViewer" ref={imageViewerRef}>
            {image && (
                <>
                    <Stage
                        width={width}
                        height={height}
                        onMouseDown={isControl && handleMouseDown}
                        onMousemove={isControl && handleMouseMove}
                        onMouseup={isControl && handleMouseUp}
                        onClick={isControl && handleMouseClick}
                        onTouchStart={isControl && handleMouseDown}
                        onTouchMove={isControl && handleMouseMove}
                        onTouchEnd={isControl && handleMouseUp}
                        onTap={isControl && handleMouseClick}
                        onBlur={isControl && handleMouseUp}
                        ref={node => {
                            setStageRef(node);
                        }}
                        draggable={toolBarOption.mode === types.HAND_TOOL}
                    >
                        <Layer>
                            <Image
                                width={image.naturalWidth}
                                height={image.naturalHeight}
                                image={image}
                                x={0}
                                y={0}
                            />
                            {contentMarkups.present.content_markups.length !== 0 && renderMarkup()}
                            {line.map((line, i) => (
                                <Line
                                    points={line.points}
                                    stroke="red"
                                    strokeWidth={5}
                                    lineCap="round"
                                    ref={node => {
                                        setLineRefs(node);
                                    }}
                                />
                            ))}
                            {tempLine.map((line, i) => (
                                <Line
                                    points={line.points}
                                    stroke={line.option.color}
                                    strokeWidth={line.option.weight}
                                    lineCap="round"
                                />
                            ))}
                        </Layer>
                    </Stage>
                    {isControl && (
                        <ToolBar
                            toolType={types.IMAGE_TOOL}
                            content={content}
                            onZoom={handleZoom}
                        />
                    )}
                    {toolBarOption.mode === types.TEXT_TOOL && isControl && (
                        <div className="inputLayout">
                            <div className="inputContainer">
                                <input
                                    disabled={isDisable}
                                    value={inputText}
                                    onChange={handleChangeText}
                                    onKeyPress={handleKeyPress}
                                ></input>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ImageViewer;
