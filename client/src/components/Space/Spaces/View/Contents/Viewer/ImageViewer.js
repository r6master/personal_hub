import * as React from 'react';
import '../../../../Style/Spaces.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import ToolBar from '../ToolBar';
import { v4 as uuid_v4 } from 'uuid';
import { addMarkup, updateMarkup, removeMarkup, clearMarkups } from '../../../socket';
import { sendDataDataChannel } from '../../../webrtcSocket';
import {
    addContentMarkUps,
    updateContentMarkUps,
    resetContentMarkUps,
    removeContentMarkUps,
    setSpaceToolBarOption,
} from '../../../../../../actions';
import { ActionCreators } from 'redux-undo';
import { coordinateToPath, pathToCoordinate } from '../../../../../../utils/convertDrawValue';
import PageLoading from '../../../../../Common/ETC/PageLoading';

const PDFViewer = props => {
    const { content, isControl } = props;
    const dispatch = useDispatch();
    const contentMarkup = useSelector(state => state.content_markup_reducer);
    const contentMarkups = useSelector(state => state.content_markups_reducer);
    const canvasRef = React.useRef();
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const [zoom, setZoom] = React.useState(100);
    const [fabricObject, setFabricObject] = React.useState(null);
    const [isLoading, setIsLoading] = React.useState(false);
    let lastClientX;
    let lastClientY;
    var isDrag = false;
    let rect;
    let startPosition = {};

    // initialize
    React.useEffect(() => {
        if (!canvasRef) return;
        setIsLoading(true);
        initFabric();
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.WAND_TOOL,
                option: null,
            }),
        );
        setIsLoading(false);
        return () => {
            dispatch(resetContentMarkUps());
            dispatch(ActionCreators.clearHistory());
        };
    }, []);

    // 초기 canvas가 생성되거나 control권한이 바뀌었을때 toolbar 초기화
    React.useEffect(() => {
        if (fabricObject === null) return;
        if (isControl) {
            fabricObject.isDrawingMode = true;
            fabricObject.defaultCursor = 'crosshair';
            fabricObject.freeDrawingBrush = new fabric.PencilBrush(fabricObject);
            let brush = fabricObject.freeDrawingBrush;
            brush.color = 'red';
            brush.width = 5;
            fabricObject.on('object:added', handleAddedLaserObject);
        } else {
            eventOff();
        }
    }, [fabricObject, isControl]);

    // markup 동기화 logic
    React.useEffect(() => {
        if (contentMarkup.content_markup.content_id !== content.id) return;
        fabricObject.off('object:added');
        fabricObject.off('object:removed');

        if (contentMarkup.content_markup.mode === types.WAND_TOOL) {
            addObject(fabricObject, contentMarkup.content_markup);
        }

        if (
            contentMarkup.content_markup.mode === types.PEN_TOOL ||
            contentMarkup.content_markup.mode === types.HIGHLIGHT_TOOL ||
            contentMarkup.content_markup.mode === types.TEXT_TOOL
        ) {
            addObject(fabricObject, contentMarkup.content_markup);
            dispatch(addContentMarkUps(contentMarkup.content_markup));
        }

        if (contentMarkup.content_markup.mode === types.CLEAN_TOOL) {
            dispatch(resetContentMarkUps());
            handleReset();
        }

        if (contentMarkup.content_markup.mode === types.UNDO_TOOL) {
            dispatch(ActionCreators.undo());
            handleUndo();
        }

        if (contentMarkup.content_markup.mode === types.REDO_TOOL) {
            dispatch(ActionCreators.redo());
            handleRedo();
        }

        if (contentMarkup.content_markup.mode === types.ERASER_TOOL) {
            removeObject(contentMarkup.content_markup.id);
            dispatch(removeContentMarkUps(contentMarkup.content_markup.id));
        }

        if (contentMarkup.content_markup.mode === types.CURSOR_TOOL) {
            addObject(fabricObject, contentMarkup.content_markup);
            dispatch(updateContentMarkUps(contentMarkup.content_markup));
        }

        if (contentMarkup.content_markup.mode === types.WAND_TOOL) {
        }
    }, [contentMarkup]);

    //toolbar option이 변경되었을때 tool option 설정
    React.useEffect(() => {
        if (fabricObject === null || !isControl) return;
        try {
            eventOff();
            if (toolBarOption.mode === types.WAND_TOOL) {
                fabricObject.isDrawingMode = true;
                fabricObject.defaultCursor = 'crosshair';
                fabricObject.freeDrawingBrush = new fabric.PencilBrush(fabricObject);
                let brush = fabricObject.freeDrawingBrush;
                brush.color = 'red';
                brush.width = 5;
                fabricObject.isDrawingMode = true;
                fabricObject.on('object:added', handleAddedLaserObject);
            } else {
                fabricObject.on('object:added', handleAddedObject);
                fabricObject.on('object:removed', hadleRemoveObject);
            }

            if (toolBarOption.mode === types.HAND_TOOL) {
                fabricObject.discardActiveObject();
                fabricObject.defaultCursor = 'move';
                fabricObject.selection = false;

                fabricObject.on('mouse:up', handlePanEnd);
                fabricObject.on('mouse:down', handlePanStart);
                fabricObject.on('mouse:move', handlePan);
            }

            if (toolBarOption.mode === types.PEN_TOOL) {
                fabricObject.isDrawingMode = true;
                fabricObject.freeDrawingBrush = new fabric.PencilBrush(fabricObject);
                var brush = fabricObject.freeDrawingBrush;
                brush.color = toolBarOption.option.color;
                brush.width = toolBarOption.option.weight * 4 + 5;
            }

            if (toolBarOption.mode === types.HIGHLIGHT_TOOL) {
                fabricObject.defaultCursor = 'crosshair';
                fabricObject.selection = true;
                fabricObject.on('mouse:down', handleHighlightStart);
                fabricObject.on('mouse:move', handleHighlight);
                fabricObject.on('mouse:up', handleHighlightEnd);
            }

            if (toolBarOption.mode === types.TEXT_TOOL) {
                fabricObject.on('mouse:up', handlePDFAddText);
            }

            if (toolBarOption.mode === types.CURSOR_TOOL) {
                fabricObject.getObjects().forEach(function (o) {
                    o.set({
                        defaultCursor: 'move',
                        selectable: true,
                    });
                    o.on('mouseup', handleObjectTransform);
                });
            }

            if (toolBarOption.mode === types.ERASER_TOOL) {
                fabricObject.freeDrawingBrush = new fabric.EraserBrush(fabricObject);
                fabricObject.freeDrawingBrush.width = 5;
                fabricObject.freeDrawingBrush.inverted = true;
                fabricObject.isDrawingMode = true;
                fabricObject.on('erasing:end', ({ targets, drawables }) => {
                    targets.forEach(obj => {
                        console.log(obj);
                        fabricObject.remove(obj);
                    });
                });
            }
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    }, [toolBarOption]);

    //zoom이 값이 변경되었을때 zoom 설정
    React.useEffect(() => {
        if (fabricObject === null) return;
        fabricObject.zoomToPoint(
            {
                x: fabricObject.getCenter().left,
                y: fabricObject.getCenter().top,
            },
            zoom * 0.01,
        );

        fabricObject.renderAll.bind(fabricObject);
    }, [zoom]);

    //eventOff
    const eventOff = () => {
        fabricObject.defaultCursor = 'default';
        fabricObject.off('mouse:up');
        fabricObject.off('mouse:down');
        fabricObject.off('mouse:move');
        fabricObject.off('erasing:end');
        fabricObject.off('object:added');
        fabricObject.off('object:removed');
        fabricObject.discardActiveObject();
        fabricObject.requestRenderAll();
        fabricObject.isDrawingMode = false;
        fabricObject.selection = false;
        fabricObject.getObjects().forEach(function (o) {
            o.set({
                defaultCursor: 'default',
                selectable: false,
            });
            o.off('mouseup');
        });
    };

    /** pdf render logic */
    // fabric canvas render
    const initFabric = () => {
        const canvas = new fabric.Canvas(canvasRef.current.id);
        setFabricObject(canvas);

        fabric.Image.fromURL(
            content.url,
            function (image) {
                canvas.setWidth(image.width);
                canvas.setHeight(image.height);
            },
            { crossOrigin: 'anonymous' },
        );

        canvas.setBackgroundImage(content.url, canvas.renderAll.bind(canvas));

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
                addObject(canvas, markup_data);
            });
        }
        dispatch(ActionCreators.clearHistory());

        canvas.renderAll();
    };
    /**End pdf render logic */

    //laser effect
    const handleAddedLaserObject = e => {
        e.target.animate('opacity', '0', {
            duration: 1000,
            onChange: fabricObject.renderAll.bind(fabricObject),
            onComplete: function () {
                fabricObject.remove(e.target);
            },
        });

        let markup_data = {
            content_id: content.id,
            id: uuid_v4(),
            mode: types.WAND_TOOL,
            attribute: null,
            data: {
                points: coordinateToPath(e.target.path),
                y: e.target.top,
                x: e.target.left,
            },
        };

        sendDataDataChannel(JSON.stringify(markup_data));
    };

    //object 등록 event
    const handleAddedObject = e => {
        if (
            toolBarOption.mode === types.REDO_TOOL ||
            toolBarOption.mode === types.UNDO_TOOL ||
            toolBarOption.mode === types.CLEAN_TOOL
        )
            return;
        e.target.set({
            id: uuid_v4(),
            type: toolBarOption.mode,
            selectable: false,
            defaultCursor: 'default',
        });
        fabricObject.renderAll();

        let markup_data = eventConvertData(e);

        dispatch(addContentMarkUps(markup_data));
        addMarkup(markup_data);
        sendDataDataChannel(JSON.stringify(markup_data));
    };

    /**local object add function */
    const handleObjectTransform = e => {
        let markup_data = null;
        if (toolBarOption.mode === types.CURSOR_TOOL) {
            markup_data = eventConvertData(e);
            markup_data = {
                ...markup_data,
                data: {
                    ...markup_data.data,
                    x: e.target.left,
                    y: e.target.top,
                    scaleX: e.target.scaleX,
                    scaleY: e.target.scaleY,
                    angle: e.target.angle,
                    flipX: e.target.flipX,
                    flipY: e.target.flipY,
                },
            };
            sendDataDataChannel(JSON.stringify(markup_data));
            dispatch(updateContentMarkUps(markup_data));
            updateMarkup({ ...markup_data, mode: e.target.type });
        }
    };

    const hadleRemoveObject = e => {
        let markup_data = null;
        if (toolBarOption.mode === types.ERASER_TOOL) {
            markup_data = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: null,
                data: null,
            };
            dispatch(removeContentMarkUps(e.target.id));
            removeMarkup(markup_data);
            sendDataDataChannel(JSON.stringify(markup_data));
        }
    };

    const eventConvertData = e => {
        let result = null;
        if (e.target.type === types.PEN_TOOL) {
            result = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    weight: e.target.strokeWidth,
                    color: e.target.stroke,
                },
                data: {
                    points: coordinateToPath(e.target.path),
                    x: e.target.left,
                    y: e.target.top,
                },
            };
        }
        if (e.target.type === types.HIGHLIGHT_TOOL) {
            result = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    color: e.target.fill,
                },
                data: {
                    x: e.target.left,
                    y: e.target.top,
                    width: e.target.width,
                    height: e.target.height,
                },
            };
        }
        if (e.target.type === types.TEXT_TOOL) {
            result = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    color: e.target.fill,
                },
                data: {
                    x: e.target.left,
                    y: e.target.top,
                    text: e.target.text,
                },
            };
        }
        return result;
    };

    const handlePanStart = e => {
        isDrag = true;
        lastClientX = e.e.clientX;
        lastClientY = e.e.clientY;
    };

    const handlePan = e => {
        if (isDrag && e && e.e) {
            let deltaX = 0;
            let deltaY = 0;
            if (lastClientX) {
                deltaX = e.e.clientX - lastClientX;
            }
            if (lastClientY) {
                deltaY = e.e.clientY - lastClientY;
            }

            lastClientX = e.e.clientX;
            lastClientY = e.e.clientY;

            let delta = new fabric.Point(deltaX, deltaY);
            fabricObject.relativePan(delta);
            if (fabricObject.trigger) {
                fabricObject.trigger('moved');
            }
        }
    };

    const handlePanEnd = () => {
        isDrag = false;
    };

    const handleHighlightStart = event => {
        isDrag = true;
        startPosition.x = event.absolutePointer.x;
        startPosition.y = event.absolutePointer.y;
        rect = new fabric.Rect({
            left: event.absolutePointer.x,
            top: event.absolutePointer.y,
            width: 0,
            height: 0,
            fill: toolBarOption.option.color,
            type: toolBarOption.mode,
        });
    };

    const handleHighlight = event => {
        if (!isDrag) return;
        let width = 0;
        let height = 0;
        if (event.absolutePointer.x > startPosition.x) {
            width = event.absolutePointer.x - startPosition.x;
        } else {
            width = startPosition.x - event.absolutePointer.x;
        }

        if (event.absolutePointer.y > startPosition.y) {
            height = event.absolutePointer.y - startPosition.y;
        } else {
            height = startPosition.y - event.absolutePointer.y;
        }

        rect.width = width;
        rect.height = height;
    };

    const handleHighlightEnd = event => {
        isDrag = false;
        if (rect.width === 0) {
            rect = null;
            return;
        }

        if (event.absolutePointer.x < startPosition.x) {
            rect.set({
                left: event.absolutePointer.x,
            });
        }

        if (event.absolutePointer.y < startPosition.y) {
            rect.set({
                top: event.absolutePointer.y,
            });
        }

        fabricObject.add(rect);
        rect = null;
    };

    const handlePDFAddText = event => {
        if (toolBarOption.option.text === '' || toolBarOption.option.text === undefined) return;

        let text = new fabric.Text(toolBarOption.option.text, {
            left: event.absolutePointer.x,
            top: event.absolutePointer.y,
            fill: toolBarOption.option.color,
            type: toolBarOption.mode,
        });
        fabricObject.add(text);
        dispatch(
            setSpaceToolBarOption({
                ...toolBarOption,
                option: {
                    ...toolBarOption.option,
                    text: '',
                },
            }),
        );
    };
    /**End local object add function */

    /** remote object control */
    const addObject = (canvas, markup) => {
        let object = null;
        canvas.getObjects().forEach(function (o) {
            if (o.id === markup.id) {
                object = o;
            }
        });

        if (object === null) {
            if (markup.mode === types.WAND_TOOL) {
                object = new fabric.Path(pathToCoordinate(markup.data.points), {
                    id: markup.id,
                    type: markup.mode,
                    strokeWidth: 5,
                    stroke: 'red',
                    strokeLineCap: 'round',
                    strokeLineJoin: 'round',
                    top: markup.data.y,
                    left: markup.data.x,
                    fill: null,
                    selectable: false,
                });
                object.animate('opacity', '0', {
                    duration: 1000,
                    onChange: fabricObject.renderAll.bind(fabricObject),
                    onComplete: function () {
                        fabricObject.remove(object);
                    },
                });
            }

            if (markup.mode === types.PEN_TOOL) {
                object = new fabric.Path(pathToCoordinate(markup.data.points), {
                    id: markup.id,
                    type: markup.mode,
                    strokeWidth: markup.attribute.weight,
                    stroke: markup.attribute.color,
                    strokeLineCap: 'round',
                    strokeLineJoin: 'round',
                    top: markup.data.y,
                    left: markup.data.x,
                    fill: null,
                    selectable: false,
                });
            }

            if (markup.mode === types.HIGHLIGHT_TOOL) {
                object = new fabric.Rect({
                    id: markup.id,
                    type: markup.mode,
                    width: markup.data.width,
                    height: markup.data.height,
                    fill: markup.attribute.color,
                    top: markup.data.y,
                    left: markup.data.x,
                    selectable: false,
                });
            }

            if (markup.mode === types.TEXT_TOOL) {
                object = new fabric.Text(markup.data.text, {
                    id: markup.id,
                    type: markup.mode,
                    fill: markup.attribute.color,
                    top: markup.data.y,
                    left: markup.data.x,
                    selectable: false,
                });
            }
            canvas.add(object);
        }

        object.set('left', markup.data.x);
        object.set('top', markup.data.y);
        object.setCoords();

        object.set({
            scaleX: markup.data.scaleX === undefined ? 1 : markup.data.scaleX,
        });

        object.set({
            scaleY: markup.data.scaleY === undefined ? 1 : markup.data.scaleY,
        });

        object.set({
            angle: markup.data.angle === undefined ? 0 : markup.data.angle,
        });

        object.set({
            flipX: markup.data.flipX,
        });

        object.set({
            flipY: markup.data.flipY,
        });

        canvas.renderAll();
    };

    const removeObject = id => {
        fabricObject.getObjects().forEach(function (o) {
            if (o.id === id) {
                fabricObject.remove(o);
            }
        });
    };
    /** remote object control */

    /** undo, redo, clean */
    const cleanObject = () => {
        fabricObject.getObjects().forEach(function (o) {
            fabricObject.remove(o);
        });
    };

    const handleUndo = () => {
        fabricObject.off('object:added');
        fabricObject.off('object:removed');
        const PresentMarkups = contentMarkups.present.content_markups;
        const PastMarkups = contentMarkups.past[contentMarkups.past.length - 1].content_markups;
        if (PresentMarkups.length === 0 && PresentMarkups.length < PastMarkups.length) {
            PastMarkups.forEach(element => {
                addMarkup(element);
                addObject(fabricObject, element);
            });
        } else if (PresentMarkups.length > PastMarkups.length && PastMarkups.length === 0) {
            clearMarkups({
                content_id: content.id,
                id: null,
                mode: types.CLEAN_TOOL,
                attribute: null,
                data: null,
            });
            cleanObject();
        } else if (PresentMarkups.length > PastMarkups.length) {
            const removeArray = PresentMarkups.filter(x => !PastMarkups.includes(x));
            removeArray.forEach(element => {
                removeMarkup({
                    content_id: content.id,
                    id: element.id,
                    mode: types.ERASER_TOOL,
                    attribute: null,
                    data: null,
                });
                removeObject(element.id);
            });
        } else if (
            PresentMarkups.length < PastMarkups.length ||
            PresentMarkups.length === PastMarkups.length
        ) {
            PastMarkups.forEach(element => {
                updateMarkup(element);
                addObject(fabricObject, element);
            });
        }
        fabricObject.on('object:added', handleAddedObject);
        fabricObject.on('object:removed', hadleRemoveObject);
    };

    const handleRedo = () => {
        fabricObject.off('object:added');
        fabricObject.off('object:removed');
        const PresentMarkups = contentMarkups.present.content_markups;
        const FutureMarkups = contentMarkups.future[0].content_markups;

        if (PresentMarkups.length === 0 && PresentMarkups.length < FutureMarkups.length) {
            FutureMarkups.forEach(element => {
                addMarkup(element);
                addObject(fabricObject, element);
            });
        } else if (PresentMarkups.length > FutureMarkups.length && FutureMarkups.length === 0) {
            clearMarkups({
                content_id: content.id,
                id: null,
                mode: types.CLEAN_TOOL,
                attribute: null,
                data: null,
            });
            cleanObject();
        } else if (PresentMarkups.length > FutureMarkups.length) {
            const removeArray = PresentMarkups.filter(x => !FutureMarkups.includes(x));
            removeArray.forEach(element => {
                removeMarkup({
                    content_id: content.id,
                    id: element.id,
                    mode: types.ERASER_TOOL,
                    attribute: null,
                    data: null,
                });
                removeObject(element.id);
            });
        } else if (
            PresentMarkups.length < FutureMarkups.length ||
            PresentMarkups.length === FutureMarkups.length
        ) {
            FutureMarkups.forEach(element => {
                updateMarkup(element);
                addObject(fabricObject, element);
            });
        }

        fabricObject.on('object:added', handleAddedObject);
        fabricObject.on('object:removed', hadleRemoveObject);
    };

    const handleReset = () => {
        clearMarkups({
            content_id: content.id,
            id: null,
            mode: types.CLEAN_TOOL,
            attribute: null,
            data: null,
        });
        cleanObject();
    };
    /** End undo, redo, clean */

    const handleZoom = zoom => {
        setZoom(zoom);
    };

    return (
        <>
            <div className="ImageViewer">
                <canvas id="fabricCanvas" ref={canvasRef}></canvas>
            </div>

            {isControl && (
                <ToolBar
                    toolType={types.IMAGE_TOOL}
                    content={content}
                    onZoom={handleZoom}
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                    onReset={handleReset}
                />
            )}
            {isLoading && <PageLoading />}
        </>
    );
};

export default PDFViewer;
