import * as React from 'react';
import '../../../../Style/Spaces.css';
import { Stage, Layer, Line, Text, Image, Rect } from 'react-konva';
import useImage from 'use-image';
import * as types from '../../../type';
import ToolBar from '../ToolBar';
import { useDispatch, useSelector } from 'react-redux';
import { addMarkup } from '../../../socket';
import { sendDataDataChannel } from '../../../webrtcSocket';
import { addContentMarkUps, updateContentMarkUps } from '../../../../../../actions';
import { ActionCreators } from 'redux-undo';

const ImageViewer = props => {
    const { content, isControl } = props;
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

    React.useEffect(() => {
        handleResizeStage();
        window.addEventListener('resize', handleResizeStage);

        return () => {
            window.removeEventListener('resize', handleResizeStage);
            dispatch(ActionCreators.jumpToPast(0));
        };
    }, []);

    React.useEffect(() => {
        if (contentMarkup.content_markup.type === types.WAND_TOOL) {
            setLine(contentMarkup.content_markup.lines);
            setTimeout(function () {
                if (lineRefs === null) return;
                lineRefs.to({
                    opacity: 0,
                    duration: 1,
                });
            }, 50);
        } else {
            if (
                contentMarkup.content_markup.constructor === Object &&
                Object.keys(contentMarkup.content_markup).length === 0
            )
                return;

            if (contentMarkup.content_markup.movePoint) {
                let lastLine = contentMarkups.present.content_markups[contentMarkup.content_markup.key];
                lastLine.movePoint = originPointsToSendPoints(
                    contentMarkup.content_markup.movePoint,
                );
                dispatch(updateContentMarkUps(lastLine));
            } else {
                dispatch(addContentMarkUps(contentMarkup.content_markup));
            }
        }
    }, [contentMarkup]);

    React.useEffect(() => {
        setIsDrag(toolBarOption.mode === types.HAND_TOOL);
    }, [toolBarOption]);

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
        if (toolBarOption.mode === types.HAND_TOOL) return;
        if (toolBarOption.mode === types.WAND_TOOL) {
            isDrawing.current = true;
            const pos = e.target.getStage().getPointerPosition();
            setLine([...line, { type: toolBarOption.mode, points: [pos.x, pos.y] }]);
        } else {
            isDrawing.current = true;
            const pos = e.target.getStage().getPointerPosition();
            setTempLine([
                ...tempLine,
                {
                    key: contentMarkups.present.content_markups.length,
                    type: toolBarOption.mode,
                    points: [pos.x, pos.y],
                    option: toolBarOption.option,
                },
            ]);
        }
    };

    const handleMouseMove = e => {
        if (toolBarOption.mode === types.HAND_TOOL) return;
        // no drawing - skipping
        if (!isDrawing.current) {
            return;
        }

        if (toolBarOption.mode === types.WAND_TOOL) {
            const stage = e.target.getStage();
            const point = stage.getPointerPosition();
            let lastLine = line[line.length - 1];
            // add point
            lastLine.points = lastLine.points.concat([point.x, point.y]);

            // replace last
            line.splice(line.length - 1, 1, lastLine);
            setLine(line.concat());
            setTimeout(function () {
                sendDataDataChannel(JSON.stringify({ type: 'add_laser', markup_data: line }));
            }, 1000);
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
        if (toolBarOption.mode === types.HAND_TOOL) return;
        isDrawing.current = false;
        if (toolBarOption.mode === types.WAND_TOOL) {
            lineRefs.to({
                opacity: 0,
                duration: 1,
            });
        } else {
            let lastLine = tempLine[tempLine.length - 1];
            let markup_data = {
                attribute: {
                    type: lastLine.type,
                    ...lastLine.option,
                },
                data: { points: lastLine.points },
            };

            addMarkup(content.id, markup_data);
            sendDataDataChannel(JSON.stringify({ type: 'add_markup', markup_data: lastLine }));
            dispatch(addContentMarkUps(lastLine));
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

        dispatch(
            addContentMarkUps({
                type: toolBarOption.mode,
                points: [pos.x, pos.y],
                option: toolBarOption.option,
                text: inputText,
            }),
        );

        let markup_data = {
            attribute: {
                type: toolBarOption.mode,
                ...toolBarOption.option,
            },
            data: { points: [pos.x, pos.y], text: inputText },
        };
        addMarkup(content.id, markup_data);
        sendDataDataChannel(
            JSON.stringify({
                type: 'add_markup',
                markup_data: {
                    key: contentMarkups.present.content_markups.length,
                    type: toolBarOption.mode,
                    points: [pos.x, pos.y],
                    option: toolBarOption.option,
                    text: inputText,
                },
            }),
        );
        setInputText('');
        setIsDisable(false);
    };

    const handleDragEnd = e => {
        if (isDrag) {
            let markupArr = contentMarkups.present.content_markups;
            const stage = e.target.getStage();
            const point = stage.getPointerPosition();
            console.log(point);
            console.log(sendPointsToOriginPoints(point));
            console.log(originPointsToSendPoints(sendPointsToOriginPoints(point)));
            dispatch(
                updateContentMarkUps({
                    ...markupArr[e.target.attrs.name],
                    key: e.target.attrs.name,
                    movePoint: { x: e.target.attrs.x, y: e.target.attrs.y },
                }),
            );

            sendDataDataChannel(
                JSON.stringify({
                    type: 'move_markup',
                    markup_data: {
                        ...markupArr[e.target.attrs.name],
                        key: e.target.attrs.name,
                        movePoint: sendPointsToOriginPoints({
                            x: e.target.attrs.x,
                            y: e.target.attrs.y,
                        }),
                    },
                }),
            );
        }
    };

    const sendPointsToOriginPoints = originPoint => {
        let x = originPoint.x / stageRef.attrs.width;
        let y = originPoint.y / stageRef.attrs.height;
        return { x: x, y: y };
    };

    const originPointsToSendPoints = sendPoint => {
        let x = sendPoint.x * stageRef.attrs.width;
        let y = sendPoint.y * stageRef.attrs.height;
        return { x: x, y: y };
    };

    const renderMarkup = () => {
        let markupArr = contentMarkups.present.content_markups;
        let result = [];
        for (let i = 0; i < markupArr.length; i++) {
            if (
                markupArr[i].type === types.PEN_TOOL ||
                markupArr[i].type === types.HIGHLIGHT_TOOL
            ) {
                result.push(
                    <>
                        <Line
                            name={markupArr[i].key}
                            points={markupArr[i].points}
                            stroke={markupArr[i].option.color}
                            strokeWidth={markupArr[i].option.weight}
                            x={markupArr[i].movePoint && markupArr[i].movePoint.x}
                            y={markupArr[i].movePoint && markupArr[i].movePoint.y}
                            lineCap="round"
                            draggable={isDrag}
                            onDragEnd={handleDragEnd}
                        />
                    </>,
                );
            }

            if (markupArr[i].type === types.TEXT_TOOL) {
                if (markupArr[i].text) {
                    result.push(
                        <>
                            <Text
                                name={i}
                                text={markupArr[i].text}
                                x={markupArr[i].points[0]}
                                y={markupArr[i].points[1]}
                                fill={markupArr[i].option.color}
                                fontSize={30}
                                draggable={isDrag}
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
            <Stage
                width={width}
                height={height}
                onMouseDown={handleMouseDown}
                onMousemove={handleMouseMove}
                onMouseup={handleMouseUp}
                onClick={handleMouseClick}
                ref={node => {
                    setStageRef(node);
                }}
            >
                <Layer>
                    <Image width={width} height={height} image={image} />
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
            <canvas id="canvas" ref={canvasRef}></canvas>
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
        </div>
    );
};

export default ImageViewer;
