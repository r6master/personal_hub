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

const Rectangle = ({ shapeProps, isSelected, onSelect, onChange }) => {
    const shapeRef = React.useRef();
    const trRef = React.useRef();

    React.useEffect(() => {
        if (isSelected) {
            // we need to attach transformer manually
            trRef.current.nodes([shapeRef.current]);
            trRef.current.getLayer().batchDraw();
        }
    }, [isSelected]);

    return (
        <React.Fragment>
            <Line
                onClick={onSelect}
                onTap={onSelect}
                ref={shapeRef}
                {...shapeProps}
                draggable
                onDragEnd={e => {
                    onChange({
                        ...shapeProps,
                        x: e.target.x(),
                        y: e.target.y(),
                    });
                }}
                onTransformEnd={e => {
                    // transformer is changing scale of the node
                    // and NOT its width or height
                    // but in the store we have only width and height
                    // to match the data better we will reset scale on transform end
                    const node = shapeRef.current;
                    const scaleX = node.scaleX();
                    const scaleY = node.scaleY();

                    // we will reset it back
                    node.scaleX(1);
                    node.scaleY(1);
                    onChange({
                        ...shapeProps,
                        x: node.x(),
                        y: node.y(),
                        // set minimal value
                        width: Math.max(5, node.width() * scaleX),
                        height: Math.max(node.height() * scaleY),
                    });
                }}
            />
            {isSelected && (
                <Transformer
                    ref={trRef}
                    boundBoxFunc={(oldBox, newBox) => {
                        // limit resize
                        if (newBox.width < 5 || newBox.height < 5) {
                            return oldBox;
                        }
                        return newBox;
                    }}
                />
            )}
        </React.Fragment>
    );
};

const initialRectangles = [
    {
        x: 10,
        y: 10,
        width: 100,
        height: 100,
        fill: 'red',
        id: 'rect1',
    },
    {
        x: 150,
        y: 150,
        width: 100,
        height: 100,
        fill: 'green',
        id: 'rect2',
    },
];

const ImageViewer = props => {
    const { content, isControl } = props;
    const dispatch = useDispatch();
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

    const [rectangles, setRectangles] = React.useState(initialRectangles);
    const [selectedId, selectShape] = React.useState(null);

    const checkDeselect = e => {
        // deselect when clicked on empty area
        const clickedOnEmpty = e.target === e.target.getStage();
        if (clickedOnEmpty) {
            selectShape(null);
        }
    };

    React.useEffect(() => {
        return () => {
            dispatch(resetContentMarkUps());
            dispatch(resetSpaceContentZoom());
            dispatch(ActionCreators.jumpToPast(0));
        };
    }, []);

    React.useEffect(() => {
        if (contentMarkup.content_markup.type === 'clean') {
            if (contentMarkup.content_markup.content_id !== content.id) return;
            dispatch(resetContentMarkUps());
            return;
        }

        if (contentMarkup.content_markup.type === 'undo') {
            if (contentMarkup.content_markup.content_id !== content.id) return;
            dispatch(ActionCreators.undo());
            return;
        }

        if (contentMarkup.content_markup.type === 'redo') {
            if (contentMarkup.content_markup.content_id !== content.id) return;
            dispatch(ActionCreators.redo());
            return;
        }

        if (contentMarkup.content_markup.type === 'remove_markup') {
            if (contentMarkup.content_markup.markup_data.content_id !== content.id) return;
            dispatch(removeContentMarkUps(contentMarkup.content_markup.markup_data.markup_id));
            return;
        }

        if (contentMarkup.content_markup.type === 'move_markup') {
            if (contentMarkup.content_markup.markup_data.content_id !== content.id) return;
            dispatch(updateContentMarkUps(contentMarkup.content_markup.markup_data));
            return;
        }

        if (contentMarkup.content_markup.type === 'add_markup') {
            if (contentMarkup.content_markup.markup_data.content_id !== content.id) return;
            dispatch(updateContentMarkUps(contentMarkup.content_markup.markup_data));
            return;
        }

        if (contentMarkup.content_markup.type === 'add_laser') {
            if (contentMarkup.content_markup.markup_data.content_id !== content.id) return;
            setLine(contentMarkup.content_markup.markup_data.lines);
            return;
        }
    }, [contentMarkup]);

    React.useEffect(() => {
        setIsDrag(toolBarOption.mode === types.HAND_TOOL);
    }, [toolBarOption]);

    React.useEffect(() => {
        if (lineRefs === null) return;
        lineRefs.to({
            opacity: 0,
            easing: Konva.Easings.EaseIn,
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
                    markup_id: element.id,
                    attribute: element.attribute,
                    data: element.data,
                };
                dispatch(addContentMarkUps(markup_data));
            });
        }
        dispatch(ActionCreators.clearHistory());
    }, [content.markups]);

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
        if (toolBarOption.mode === types.HAND_TOOL || toolBarOption.mode === types.TEXT_TOOL)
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
                    markup_id: uuid(),
                    type: toolBarOption.mode,
                    points: [pos.x, pos.y],
                    movePoint: { x: null, y: null },
                    option: {
                        color: toolBarOption.option.color,
                        weight: toolBarOption.option.weight * 2,
                    },
                },
            ]);
        }
    };

    const handleMouseMove = async e => {
        if (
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
                sendDataDataChannel(JSON.stringify({ type: 'add_laser', markup_data: line })),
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
        if (toolBarOption.mode === types.HAND_TOOL || toolBarOption.mode === types.TEXT_TOOL)
            return;
        isDrawing.current = false;

        if (toolBarOption.mode !== types.WAND_TOOL && toolBarOption.mode !== types.ERASER_TOOL) {
            let lastLine = tempLine[tempLine.length - 1];
            let markup_data = {
                content_id: content.id,
                markup_id: lastLine.markup_id,
                attribute: {
                    type: lastLine.type,
                    ...lastLine.option,
                },
                data: {
                    points: lastLine.points,
                    movePoint: { x: 0, y: 0 },
                },
            };

            addMarkup(content.id, markup_data);
            sendDataDataChannel(JSON.stringify({ type: 'add_markup', markup_data: markup_data }));
            dispatch(addContentMarkUps(markup_data));
            setTempLine([]);
        }
    };

    const handleMouseClick = e => {
        if (toolBarOption.mode !== types.WAND_TOOL && toolBarOption.mode !== types.TEXT_TOOL)
            return;
        if (inputText === '') return;
        const pos = getRelativePointerPosition(e.target);
        let markup_data = {
            content_id: content.id,
            markup_id: uuid(),
            attribute: {
                type: toolBarOption.mode,
                ...toolBarOption.option,
            },
            data: { points: [pos.x, pos.y], text: inputText },
        };

        dispatch(addContentMarkUps(markup_data));

        addMarkup(content.id, markup_data);
        sendDataDataChannel(
            JSON.stringify({
                type: 'add_markup',
                markup_data: markup_data,
            }),
        );
        setInputText('');
        setIsDisable(false);
    };

    const handleDragEnd = e => {
        if (isDrag) {
            let markup = contentMarkups.present.content_markups.find(
                element => element.markup_id === e.target.attrs.id,
            );

            let markup_data = markup;
            if (markup.attribute.type !== types.TEXT_TOOL) {
                markup_data = {
                    content_id: content.id,
                    markup_id: markup.markup_id,
                    attribute: markup.attribute,
                    data: {
                        points: markup.data.points,
                        movePoint: { x: e.target.attrs.x, y: e.target.attrs.y },
                    },
                };
            } else {
                markup_data = {
                    markup_id: markup.markup_id,
                    attribute: markup.attribute,
                    data: { points: [e.target.attrs.x, e.target.attrs.y], text: markup.data.text },
                };
            }

            dispatch(updateContentMarkUps(markup_data));
            updateMarkup(content.id, markup_data);
            sendDataDataChannel(
                JSON.stringify({
                    type: 'move_markup',
                    markup_data: markup_data,
                }),
            );
        }
    };

    const handleObjectMouseMove = markup_id => {
        if (!isDrawing.current) {
            return;
        }

        if (toolBarOption.mode === types.ERASER_TOOL) {
            if (toolBarOption.mode === types.ERASER_TOOL) {
                dispatch(removeContentMarkUps(markup_id));
                removeMarkup(markup_id);
                sendDataDataChannel(
                    JSON.stringify({
                        type: 'remove_markup',
                        markup_data: {
                            content_id: content.id,
                            markup_id: markup_id,
                        },
                    }),
                );
            }
        }
    };

    const renderMarkup = () => {
        let markupArr = contentMarkups.present.content_markups;
        let result = [];
        for (let i = 0; i < markupArr.length; i++) {
            if (
                markupArr[i].attribute.type === types.PEN_TOOL ||
                markupArr[i].attribute.type === types.HIGHLIGHT_TOOL
            ) {
                result.push(
                    <>
                        <Line
                            id={markupArr[i].markup_id}
                            points={markupArr[i].data.points}
                            stroke={markupArr[i].attribute.color}
                            strokeWidth={markupArr[i].attribute.weight}
                            x={markupArr[i].data.movePoint.x}
                            y={markupArr[i].data.movePoint.y}
                            lineCap="round"
                            draggable={isDrag}
                            onDragEnd={handleDragEnd}
                            onMousemove={() => {
                                isControl && handleObjectMouseMove(markupArr[i].markup_id);
                            }}
                        />
                    </>,
                );
            }

            if (markupArr[i].attribute.type === types.TEXT_TOOL) {
                if (markupArr[i].data.text) {
                    result.push(
                        <>
                            <Text
                                id={markupArr[i].markup_id}
                                text={markupArr[i].data.text}
                                x={markupArr[i].data.points[0]}
                                y={markupArr[i].data.points[1]}
                                fill={markupArr[i].attribute.color}
                                fontSize={30}
                                draggable={isDrag}
                                onDragEnd={handleDragEnd}
                                onMousemove={() => {
                                    isControl && handleObjectMouseMove(markupArr[i].markup_id);
                                }}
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
                        width={image.naturalWidth}
                        height={image.naturalHeight}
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
                    >
                        <Layer>
                            <Image
                                width={image.naturalWidth}
                                height={image.naturalHeight}
                                image={image}
                                on
                            />
                            {contentMarkups.present.content_markups.length !== 0 && renderMarkup()}
                            {line.map((line, i) => (
                                <Line
                                    key={i}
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
                            {rectangles.map((rect, i) => {
                                return (
                                    <Rectangle
                                        key={i}
                                        shapeProps={rect}
                                        isSelected={rect.id === selectedId}
                                        onSelect={() => {
                                            selectShape(rect.id);
                                        }}
                                        onChange={newAttrs => {
                                            const rects = rectangles.slice();
                                            rects[i] = newAttrs;
                                            setRectangles(rects);
                                        }}
                                    />
                                );
                            })}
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
