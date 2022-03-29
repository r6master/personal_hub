import * as React from 'react';
import '../../../../Style/Spaces.css';
import { Stage, Layer, Line, Text, Image, Rect } from 'react-konva';
import useImage from 'use-image';
import * as types from '../../../type';
import ToolBar from '../ToolBar';
import { useDispatch, useSelector } from 'react-redux';
import { addMarkup, updateMarkup, removeMarkup } from '../../../socket';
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

const ImageViewer = props => {
    const { content, isControl } = props;
    const zoomTool = useSelector(state => state.spaces.zoom);
    const dispatch = useDispatch();
    const canvasRef = React.useRef();
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const contentMarkup = useSelector(state => state.content_markup_reducer);
    const contentMarkups = useSelector(state => state.content_markups_reducer);
    const [width, setWidth] = React.useState(0);
    const [height, setHeight] = React.useState(0);
    const [stageRef, setStageRef] = React.useState(null);
    const [lineRefs, setLineRefs] = React.useState(null);
    const isDrawing = React.useRef(false);
    const [isDrag, setIsDrag] = React.useState(false);
    const [image] = useImage(content.url);
    const imageViewerRef = React.useRef();
    const [inputText, setInputText] = React.useState('');
    const [isDisable, setIsDisable] = React.useState(false);
    const [line, setLine] = React.useState([]);
    const [tempLine, setTempLine] = React.useState([]);
    const [zoom, setZoom] = React.useState(100);

    React.useEffect(() => {
        handleResizeStage();
        window.addEventListener('resize', handleResizeStage);

        return () => {
            window.removeEventListener('resize', handleResizeStage);
            dispatch(resetContentMarkUps());
            dispatch(resetSpaceContentZoom());
            dispatch(ActionCreators.jumpToPast(0));
        };
    }, []);

    React.useEffect(() => {
        if (contentMarkup.content_markup.command === types.ZOOM_TOOL) {
            setZoom(contentMarkup.content_markup.zoom);
            return;
        }

        if (contentMarkup.content_markup.type === 'remove_markup') {
            dispatch(removeContentMarkUps(contentMarkup.content_markup.markup_id));
            return;
        }

        if (contentMarkup.content_markup.type === types.WAND_TOOL) {
            setLine(contentMarkup.content_markup.lines);
            // lineRefs.to({
            //     opacity: 0,
            //     duration: 0.5,
            // });
            // setTimeout(function () {
            //     if (lineRefs === null) return;
            //     lineRefs.to({
            //         opacity: 0,
            //         duration: 0.5,
            //     });
            // }, 50);
        } else {
            if (
                contentMarkup.content_markup.constructor === Object &&
                Object.keys(contentMarkup.content_markup).length === 0
            )
                return;

            if (contentMarkup.content_markup.data.movePoint) {
                let lastLine = contentMarkups.present.content_markups.find(
                    element => element.markup_id === contentMarkup.content_markup.markup_id,
                );
                dispatch(
                    updateContentMarkUps({
                        ...lastLine,
                        data: {
                            ...lastLine.data,
                            movePoint: contentMarkup.content_markup.data.movePoint,
                        },
                    }),
                );
            } else {
                dispatch(addContentMarkUps(contentMarkup.content_markup));
            }
        }
    }, [contentMarkup]);

    React.useEffect(() => {
        setIsDrag(toolBarOption.mode === types.HAND_TOOL);
    }, [toolBarOption]);

    React.useEffect(() => {
        setZoom(zoomTool);
    }, [zoomTool]);

    React.useEffect(() => {
        if (lineRefs === null) return;
        lineRefs.to({
            opacity: 0,
            duration: 0.5,
        });
    }, [line]);

    const handleChangeText = event => {
        setInputText(event.target.value);
    };

    const handleKeyPress = e => {
        if (inputText === '' || inputText === null) return;

        if (e.key === 'Enter') {
            setIsDisable(true);
        }
    };

    const handleResizeStage = () => {
        if (imageViewerRef.current) {
            setWidth(imageViewerRef.current.clientWidth);
            setHeight(imageViewerRef.current.clientHeight);
        }
    };

    const handleMouseDown = e => {
        if (toolBarOption.mode === types.HAND_TOOL || toolBarOption.mode === types.TEXT_TOOL)
            return;
        if (toolBarOption.mode === types.WAND_TOOL) {
            isDrawing.current = true;
            const pos = e.target.getStage().getPointerPosition();
            setLine([...line, { type: toolBarOption.mode, points: [pos.x, pos.y] }]);
        } else if (toolBarOption.mode === types.ERASER_TOOL) {
            isDrawing.current = true;
        } else {
            isDrawing.current = true;
            const pos = e.target.getStage().getPointerPosition();
            setTempLine([
                ...tempLine,
                {
                    markup_id: uuid(),
                    type: toolBarOption.mode,
                    points: [pos.x, pos.y],
                    option: toolBarOption.option,
                },
            ]);
        }
    };

    const handleMouseMove = e => {
        if (toolBarOption.mode === types.HAND_TOOL || toolBarOption.mode === types.TEXT_TOOL)
            return;
        // no drawing - skipping
        if (!isDrawing.current) {
            return;
        }

        if (toolBarOption.mode === types.ERASER_TOOL) {
            if (e.target.attrs.name) {
                dispatch(removeContentMarkUps(e.target.attrs.name));
                removeMarkup(e.target.attrs.name);
                sendDataDataChannel(
                    JSON.stringify({ type: 'remove_markup', markup_id: e.target.attrs.name }),
                );
            }
            return;
        }

        if (toolBarOption.mode === types.WAND_TOOL) {
            const stage = e.target.getStage();
            const point = stage.getPointerPosition();
            let lastLine = line[line.length - 1];
            // add point
            lastLine.points = lastLine.points.concat([point.x, point.y]);

            lineRefs.to({
                opacity: 0,
                duration: 0.5,
            });
            // replace last
            line.splice(line.length - 1, 1, lastLine);
            setLine(line.concat());
            sendDataDataChannel(JSON.stringify({ type: 'add_laser', markup_data: line }));
        } else {
            const stage = e.target.getStage();
            const point = stage.getPointerPosition();
            let lastLine = tempLine[tempLine.length - 1];
            lastLine.points = lastLine.points.concat([point.x, point.y]);
            tempLine.splice(tempLine.length - 1, 1, lastLine);
            setTempLine(tempLine.concat());
        }
    };

    const handleMouseUp = () => {
        if (toolBarOption.mode === types.HAND_TOOL || toolBarOption.mode === types.TEXT_TOOL)
            return;
        isDrawing.current = false;
        if (toolBarOption.mode !== types.WAND_TOOL && toolBarOption.mode !== types.ERASER_TOOL) {
            let lastLine = tempLine[tempLine.length - 1];
            let markup_data = {
                markup_id: lastLine.markup_id,
                attribute: {
                    type: lastLine.type,
                    ...lastLine.option,
                },
                data: { points: lastLine.points },
            };

            addMarkup(content.id, markup_data);
            sendDataDataChannel(JSON.stringify({ type: 'add_markup', markup_data: markup_data }));
            dispatch(addContentMarkUps(markup_data));
            setTempLine([]);
        }
    };

    const handleMouseClick = e => {
        const stage = e.target.getStage();
        const point = stage.getPointerPosition();

        if (toolBarOption.mode !== types.WAND_TOOL && toolBarOption.mode !== types.TEXT_TOOL)
            return;
        if (inputText === '') return;
        const pos = e.target.getStage().getPointerPosition();
        let markup_data = {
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
                element => element.markup_id === e.target.attrs.name,
            );
            const stage = e.target.getStage();
            const point = stage.getPointerPosition();

            let markup_data = {
                markup_id: markup.markup_id,
                attribute: markup.attribute,
                data: {
                    points: markup.data.points,
                    movePoint: { x: e.target.attrs.x, y: e.target.attrs.y },
                },
            };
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
                            name={markupArr[i].markup_id}
                            points={markupArr[i].data.points}
                            stroke={markupArr[i].attribute.color}
                            strokeWidth={markupArr[i].attribute.weight}
                            x={markupArr[i].data.movePoint && markupArr[i].data.movePoint.x}
                            y={markupArr[i].data.movePoint && markupArr[i].data.movePoint.y}
                            scaleX={1 * (zoom * 0.01)}
                            scaleY={1 * (zoom * 0.01)}
                            lineCap="round"
                            draggable={isDrag}
                            onDragEnd={handleDragEnd}
                        />
                    </>,
                );
            }

            if (markupArr[i].attribute.type === types.TEXT_TOOL) {
                if (markupArr[i].data.text) {
                    result.push(
                        <>
                            <Text
                                name={markupArr[i].markup_id}
                                text={markupArr[i].data.text}
                                x={markupArr[i].data.points[0] * (zoom * 0.01)}
                                y={markupArr[i].data.points[1] * (zoom * 0.01)}
                                fill={markupArr[i].attribute.color}
                                fontSize={30}
                                draggable={isDrag}
                                scaleX={1 * (zoom * 0.01)}
                                scaleY={1 * (zoom * 0.01)}
                                onDragEnd={handleDragEnd}
                            />
                        </>,
                    );
                }
            }
        }
        return result;
    };

    return (
        <div className="ImageViewer" ref={imageViewerRef} onChange={handleResizeStage}>
            {image && (
                <>
                    <Stage
                        width={image.naturalWidth * (zoom * 0.01)}
                        height={image.naturalHeight * (zoom * 0.01)}
                        onMouseDown={handleMouseDown}
                        onMousemove={handleMouseMove}
                        onMouseup={handleMouseUp}
                        onClick={handleMouseClick}
                        ref={node => {
                            setStageRef(node);
                        }}
                    >
                        <Layer>
                            <Image
                                width={image.naturalWidth * (zoom * 0.01)}
                                height={image.naturalHeight * (zoom * 0.01)}
                                image={image}
                                scaleX={1}
                                scaleY={1}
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
                        </Layer>
                    </Stage>
                    {isControl && <ToolBar toolType={types.IMAGE_TOOL} />}
                    {toolBarOption.mode === types.TEXT_TOOL && (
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
