import * as React from 'react';
import '../../../../Style/Spaces.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import ToolBar from '../ToolBar/ToolBar';
import SubTextToolBar from '../ToolBar/SubTextToolBar';
import { v4 as uuid_v4 } from 'uuid';
import { addMarkup, updateMarkup, removeMarkup, clearMarkups } from '../../../socket';
import { sendDataDataChannel } from '../../../webrtcSocket';
import {
    addContentMarkUps,
    updateContentMarkUps,
    resetContentMarkUps,
    removeContentMarkUps,
    setSpaceToolBarOption,
    updateSpaceContentMarkup,
    removeSpaceContentMarkup,
    resetSpaceContentMarkup,
} from '../../../../../../actions';
import { ActionCreators } from 'redux-undo';
import {
    coordinateToPath,
    pathToCoordinate,
    colorCodeToColor,
    colorTypeToColor,
} from '../../../../../../utils/convertDrawValue';
import PageLoading from '../../../../../Common/ETC/PageLoading';

const ImageViewer = props => {
    const { content, isControl } = props;
    const dispatch = useDispatch();
    const contentMarkup = useSelector(state => state.content_markup);
    const contentMarkups = useSelector(state => state.content_markups);
    const canvasRef = React.useRef();
    const imageViewerRef = React.useRef();
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const [zoom, setZoom] = React.useState(100);
    const [fabricObject, setFabricObject] = React.useState(null);
    const [isLoading, setIsLoading] = React.useState(false);
    const [originImage, setOriginImage] = React.useState(null);
    const [textSubToolOption, setTextSubToolOption] = React.useState({
        isView: false,
        object: null,
        optionToolX: 0,
        optionToolY: 0,
    });
    let lastClientX;
    let lastClientY;
    let isDrag = false;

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
            initTextSubToolOption();
            dispatch(resetContentMarkUps());
            dispatch(ActionCreators.clearHistory());
            window.removeEventListener('resize', windowResizeCanvas);
            if (fabricObject !== null) fabricObject.discardActiveObject();
            delete window.laser;
            delete window.lastPoint;
        };
    }, []);

    React.useEffect(() => {
        if (!fabricObject) return;
        window.addEventListener('resize', () => windowResizeCanvas(fabricObject));
        return () => {
            window.removeEventListener('resize', windowResizeCanvas);
        };
    }, [fabricObject]);

    // 초기 canvas가 생성되거나 control권한이 바뀌었을때 toolbar 초기화
    React.useEffect(() => {
        if (fabricObject === null) return;
        if (isControl) {
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: types.WAND_TOOL,
                    option: null,
                }),
            );
        } else {
            eventOff();
            fabricObject.discardActiveObject();
        }
    }, [fabricObject, isControl]);

    // markup 동기화 logic
    React.useEffect(() => {
        if (fabricObject === null) return;
        if (contentMarkup.content_markup.content_id !== content.id) return;
        fabricObject.off('object:added');
        fabricObject.off('object:removed');

        if (contentMarkup.content_markup.mode !== types.TEXT_TOOL) {
            fabricObject.discardActiveObject();
        }

        if (contentMarkup.content_markup.mode === types.POINTING_TOOL) {
            switch (contentMarkup.content_markup.data.event) {
                case 'StartMove':
                    drawLaserStart(
                        contentMarkup.content_markup.data.point.x,
                        contentMarkup.content_markup.data.point.y,
                    );
                    break;

                case 'Moving':
                    drawLaser(
                        contentMarkup.content_markup.data.point.x,
                        contentMarkup.content_markup.data.point.y,
                        window.offset,
                    );
                    break;

                case 'MoveDone':
                    drawLaserEnd(
                        contentMarkup.content_markup.data.point.x,
                        contentMarkup.content_markup.data.point.y,
                    );
                    break;
            }
            return;
        }

        if (
            contentMarkup.content_markup.mode === types.PEN_TOOL ||
            contentMarkup.content_markup.mode === types.HIGHLIGHT_TOOL ||
            contentMarkup.content_markup.mode === types.TEXT_TOOL
        ) {
            addObject(
                fabricObject,
                contentMarkup.content_markup,
                window.offset,
                zoom * 0.01,
                originImage.width,
                originImage.height,
            );
            dispatch(updateSpaceContentMarkup(contentMarkup.content_markup));
        }

        if (contentMarkup.content_markup.mode === types.CLEAN_TOOL) {
            cleanObject();
            dispatch(resetSpaceContentMarkup(content.id));
        }

        if (contentMarkup.content_markup.mode === types.ERASER_TOOL) {
            removeObject(contentMarkup.content_markup.id);
            dispatch(removeSpaceContentMarkup(contentMarkup.content_markup));
        }

        fabricObject.on('object:added', handleAddedObject);
        fabricObject.on('object:removed', hadleRemoveObject);
        fabricObject.renderAll();
    }, [contentMarkup]);

    //toolbar option이 변경되었을때 tool option 설정
    React.useEffect(() => {
        if (fabricObject === null || !isControl) return;
        try {
            eventOff();
            if (toolBarOption.mode !== types.TEXT_TOOL) {
                initTextSubToolOption();
                fabricObject.discardActiveObject();
            }

            if (toolBarOption.mode === types.WAND_TOOL) {
                let data = {
                    content_id: content.id,
                    id: null,
                    mode: types.WAND_TOOL,
                    attribute: null,
                    data: null,
                };
                sendDataDataChannel(JSON.stringify(data));

                //laser fade out 기능 개발중
                fabricObject.defaultCursor = 'crosshair';
                fabricObject.selection = false;
                fabricObject.on('mouse:up', handleLaserEnd);
                fabricObject.on('mouse:down', handleLaserStart);
                fabricObject.on('mouse:move', handleLaser);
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
                brush.color = toolBarOption.option.color.colorCode;
                brush.width = toolBarOption.option.weight * 4 + 5;
            }

            if (toolBarOption.mode === types.HIGHLIGHT_TOOL) {
                fabricObject.isDrawingMode = true;
                fabricObject.freeDrawingBrush = new fabric.PencilBrush(fabricObject);
                var brush = fabricObject.freeDrawingBrush;
                brush.color = toolBarOption.option.color.colorACode;
                brush.width = toolBarOption.option.weight * 4 + 15;
            }

            if (toolBarOption.mode === types.TEXT_TOOL) {
                fabricObject.off('object:added');
                fabricObject.off('object:removed');
                fabricObject.getObjects().forEach(function (o) {
                    if (o.type === types.TEXT_TOOL) {
                        o.set({
                            defaultCursor: 'move',
                            selectable: true,
                        });
                        fabricObject.renderAll(fabricObject);
                    }
                });
                fabricObject.on('mouse:up', handleAddText);
                fabricObject.on('object:moving', handleTextTransform);
            }

            if (toolBarOption.mode === types.ERASER_TOOL) {
                fabricObject.freeDrawingBrush = new fabric.EraserBrush(fabricObject);
                fabricObject.freeDrawingBrush.width = 5;
                fabricObject.freeDrawingBrush.color = 'white';
                fabricObject.isDrawingMode = true;
                fabricObject.on('erasing:end', ({ targets, drawables }) => {
                    targets.forEach(obj => {
                        fabricObject.remove(obj);
                    });
                });
            }
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    }, [toolBarOption]);

    React.useEffect(() => {
        if (textSubToolOption === null || textSubToolOption.object === null) return;
        try {
            if (toolBarOption.mode === types.TEXT_TOOL) {
                if (
                    textSubToolOption.object.fill !== toolBarOption.option.color.colorCode ||
                    textSubToolOption.object.textAlign !== toolBarOption.option.align
                ) {
                    textSubToolOption.object.set({
                        fill: toolBarOption.option.color.colorCode,
                        textAlign: toolBarOption.option.align,
                    });
                    fabricObject.renderAll();
                    handleObjectTransform({ target: textSubToolOption.object });
                }
            }
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    }, [toolBarOption.option]);

    //eventOff
    const eventOff = () => {
        fabricObject.defaultCursor = 'default';
        fabricObject.off('mouse:up');
        fabricObject.off('mouse:down');
        fabricObject.off('mouse:move');
        fabricObject.off('erasing:end');
        fabricObject.off('object:added');
        fabricObject.off('object:removed');
        fabricObject.requestRenderAll();
        fabricObject.isDrawingMode = false;
        fabricObject.selection = false;
        fabricObject.getObjects().forEach(function (o) {
            o.set({
                defaultCursor: 'default',
                selectable: false,
            });
        });
    };

    // fabric canvas render
    const initFabric = () => {
        const canvas = new fabric.Canvas(canvasRef.current.id, {
            width: imageViewerRef.current.clientWidth,
            height: imageViewerRef.current.clientHeight,
        });
        setFabricObject(canvas);

        fabric.Image.fromURL(
            content.url,
            function (img) {
                canvas.off('object:added');
                let image = img;
                setOriginImage({
                    width: image.width,
                    height: image.height,
                });

                window.originImageWidth = image.width;
                window.originImageHeight = image.height;

                image.set('selectable', false);
                image.set('evented', false);
                image.set('erasable', false);

                let ratio = 1;
                if (
                    image.width > imageViewerRef.current.clientWidth ||
                    image.height > imageViewerRef.current.clientHeight
                ) {
                    if (image.width > image.height) {
                        ratio = imageViewerRef.current.clientWidth / image.width;
                        if (image.height * ratio > imageViewerRef.current.clientHeight) {
                            ratio = imageViewerRef.current.clientHeight / image.height;
                        }
                    }
                    if (image.height > image.width) {
                        ratio = imageViewerRef.current.clientHeight / image.height;
                        if (image.width * ratio > imageViewerRef.current.clientWidth) {
                            ratio = imageViewerRef.current.clientWidth / image.width;
                        }
                    }
                }

                setZoom(ratio * 100);

                canvas.add(image);

                let x = (imageViewerRef.current.clientWidth - image.width * ratio) / 2;
                let y = (imageViewerRef.current.clientHeight - image.height * ratio) / 2;

                window.offset = {
                    x: x,
                    y: y,
                };

                canvas.zoomToPoint(
                    {
                        x: x,
                        y: y,
                    },
                    ratio,
                );
                image.set({
                    left: image.left + x,
                    top: image.top + y,
                });
                dispatch(resetContentMarkUps());
                if (content.markups.length !== 0) {
                    content.markups.map(element => {
                        let markup = JSON.parse(element);
                        let markup_data = {
                            content_id: content.id,
                            id: markup.id,
                            mode: markup.mode,
                            attribute: markup.attribute,
                            data: markup.data,
                        };
                        dispatch(addContentMarkUps(markup_data));
                        addObject(
                            canvas,
                            markup_data,
                            { x: x, y: y },
                            ratio,
                            image.width,
                            image.height,
                        );
                    });
                }

                canvas.renderAll();
                dispatch(ActionCreators.clearHistory());
            },
            { crossOrigin: 'anonymous' },
        );

        canvas.renderAll();
    };

    const windowResizeCanvas = canvas => {
        try {
            if (!canvas || imageViewerRef.current === null) return;
            canvas.off('object:added');
            let ratio = 1;
            if (
                window.originImageWidth > imageViewerRef.current.clientWidth ||
                window.originImageHeight > imageViewerRef.current.clientHeight
            ) {
                if (window.originImageWidth > window.originImageHeight) {
                    ratio = imageViewerRef.current.clientWidth / window.originImageWidth;
                    if (window.originImageHeight * ratio > imageViewerRef.current.clientHeight) {
                        ratio = imageViewerRef.current.clientHeight / window.originImageHeight;
                    }
                }
                if (window.originImageHeight > window.originImageWidth) {
                    ratio = imageViewerRef.current.clientHeight / window.originImageHeight;
                    if (window.originImageWidth * ratio > imageViewerRef.current.clientWidth) {
                        ratio = imageViewerRef.current.clientWidth / window.originImageWidth;
                    }
                }
            }

            if (ratio * 100 < 10) return;

            setZoom(ratio * 100);

            canvas.set({
                width: imageViewerRef.current.clientWidth,
                height: imageViewerRef.current.clientHeight,
            });

            canvas.zoomToPoint(
                {
                    x: window.offset.x,
                    y: window.offset.y,
                },
                ratio,
            );

            canvas.renderAll();
        } catch (ex) {
            console.log('[ERROR] ' + ex.message);
        }
    };

    //object 등록 event
    const handleAddedObject = e => {
        if (toolBarOption.mode === types.TEXT_TOOL) return;

        e.target.set({
            id: uuid_v4(),
            type: toolBarOption.mode,
            selectable: false,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            absolutePositioned: true,
        });

        fabricObject.renderAll();

        let markup_data = eventConvertData(e);
        addMarkup(markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    /**local object add function */
    const handleObjectTransform = e => {
        let target = e.target;
        let markup_data = {
            content_id: content.id,
            id: target.id,
            mode: toolBarOption.mode,
            attribute: {
                color: colorCodeToColor(target.fill).type,
                align: target.textAlign,
            },
            data: {
                x: target.left - window.offset.x,
                y: target.top - window.offset.y,
                text: target.text.split('\n'),
                pt: target.fontSize * target.scaleX,
            },
        };
        updateMarkup({ ...markup_data, mode: target.type });
        dispatch(updateContentMarkUps(markup_data));
    };

    /** text transform control ui mapping */
    const renderObjectConrol = object => {
        object.controls.tr = new fabric.Control({
            x: object.controls.tr.x,
            y: object.controls.tr.y,
            mouseUpHandler: deleteObject,
            render: renderDeleteIcon,
            cornerSize: 32,
            cursorStyle: 'pointer',
        });

        object.controls.br = new fabric.Control({
            ...object.controls.br,
            border: '2px',
            render: renderScaleIcon,
            cornerSize: 32,
        });

        object.setControlsVisibility({
            tl: false, //top-left
            mt: false, // middle-top
            tr: true,
            ml: false, //middle-left
            mr: false, //middle-right
            bl: false, // bottom-left
            mb: false, //middle-bottom
            br: true, //bottom-right
            mtr: false,
        });
    };

    function renderScaleIcon(ctx, left, top, styleOverride, fabricObject) {
        let img = document.createElement('img');
        img.src = '/icon/Scale.png';
        var size = this.cornerSize;
        ctx.save();
        ctx.translate(left, top);
        ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.restore();
    }

    function renderDeleteIcon(ctx, left, top, styleOverride, fabricObject) {
        let img = document.createElement('img');
        img.src = '/icon/DeleteRound.png';
        var size = this.cornerSize;
        ctx.save();
        ctx.translate(left, top);
        ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.restore();
    }

    function deleteObject(eventData, transform) {
        const target = transform.target;
        target.off('mouseup');
        fabricObject.off('mouse:up');
        hadleRemoveObject({ target: target });
    }

    const initTextSubToolOption = () => {
        setTextSubToolOption({
            ...textSubToolOption,
            isView: false,
            object: null,
            optionToolX: 0,
            optionToolY: 0,
        });
    };

    const hadleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            content_id: content.id,
            id: e.target.id,
            mode: types.ERASER_TOOL,
            attribute: null,
            data: null,
        };
        removeMarkup(markup_data);
        dispatch(removeContentMarkUps(markup_data.id));
    };

    const eventConvertData = e => {
        let result = null;
        if (e.target.type === types.PEN_TOOL) {
            result = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    weight: (e.target.strokeWidth - 5) / 4,
                    color: colorCodeToColor(e.target.stroke).type,
                },
                data: {
                    points: pathToCoordinate(e.target.path, window.offset),
                },
            };
        }
        if (e.target.type === types.HIGHLIGHT_TOOL) {
            result = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    weight: (e.target.strokeWidth - 15) / 4,
                    color: colorCodeToColor(e.target.stroke).type,
                },
                data: {
                    points: pathToCoordinate(e.target.path, window.offset),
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

    /**laser fade out 기능 개발중*/
    const drawLaserStart = (x, y) => {
        window.lastPoint = [];
        window.laser = [];
        window.laser.push(x);
        window.laser.push(y);
    };

    const drawLaser = (x, y, offset) => {
        window.laser.push(x);
        window.laser.push(y);
        setTimeout(() => {
            let arrPoint = [];
            window.lastPoint.forEach(element => {
                arrPoint.push(element);
            });
            window.laser.forEach(element => {
                arrPoint.push(element);
            });

            let path = null;
            path = new fabric.Path(coordinateToPath(arrPoint, offset), {
                id: uuid_v4,
                type: types.WAND_TOOL,
                strokeWidth: 5,
                stroke: 'red',
                strokeLineCap: 'round',
                strokeLineJoin: 'round',
                fill: null,
            });
            fabricObject.add(path);
            path.animate('opacity', '0', {
                duration: types.LASER_ANIMATION_DURATION,
                onChange: fabricObject.renderAll.bind(fabricObject),
                onComplete: function () {
                    fabricObject.remove(path);
                },
            });
            fabricObject.renderAll();
            window.lastPoint = [x, y];
            window.laser = [];
        }, types.LASER_DRAW_DURATION);
    };

    const drawLaserEnd = () => {
        window.lastPoint = [];
        window.laser = [];
    };

    const handleLaserStart = event => {
        isDrag = true;
        drawLaserStart(event.absolutePointer.x, event.absolutePointer.y);

        let eventType = types.POINTING.find(element => element.type === 'mousedown');
        let data = {
            content_id: content.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x - window.offset.x,
                    y: event.absolutePointer.y - window.offset.y,
                },
            },
        };
        sendDataDataChannel(JSON.stringify(data));
    };

    const handleLaser = event => {
        if (!isDrag) return;
        drawLaser(event.absolutePointer.x, event.absolutePointer.y, { x: 0, y: 0 });

        let eventType = types.POINTING.find(element => element.type === 'mousemove');
        let data = {
            content_id: content.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x - window.offset.x,
                    y: event.absolutePointer.y - window.offset.y,
                },
            },
        };
        sendDataDataChannel(JSON.stringify(data));
    };

    const handleLaserEnd = event => {
        isDrag = false;
        drawLaserEnd();

        let eventType = types.POINTING.find(element => element.type === 'mouseup');
        let data = {
            content_id: content.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x - window.offset.x,
                    y: event.absolutePointer.y - window.offset.y,
                },
            },
        };
        sendDataDataChannel(JSON.stringify(data));
    };
    /** end laser fade out 기능 개발중 */

    const handleTextTransform = event => {
        setTextSubToolOption({
            ...textSubToolOption,
            isView: true,
            object: event.target,
            optionToolX: event.target.left * zoom * 0.01,
            optionToolY: event.target.top * zoom * 0.01,
        });
    };

    const handleAddText = event => {
        if (event.target !== null) {
            if (event.target.type !== types.TEXT_TOOL) {
                initTextSubToolOption();
                return;
            }
            handleTextTransform(event);
            handleObjectTransform(event);
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: toolBarOption.mode,
                    option: {
                        align: event.target.textAlign,
                        color: colorCodeToColor(event.target.fill),
                    },
                }),
            );

            return;
        }
        initTextSubToolOption();
        let target = new fabric.IText('', {
            id: uuid_v4(),
            type: toolBarOption.mode,
            selectable: true,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            left: event.absolutePointer.x,
            top: event.absolutePointer.y,
            fill: toolBarOption.option.color.colorCode,
            type: toolBarOption.mode,
            borderColor: '#ffffff',
            textAlign: toolBarOption.option.align,
            editingBorderColor: '#ffffff',
            fontFamily: 'Noto Sans',
            lockScalingFlip: true,
        });

        renderObjectConrol(target);
        fabricObject.add(target);
        fabricObject.setActiveObject(target);
        target.enterEditing();

        target.on('editing:exited', () => {
            if (target.text !== '' && target.text !== null) {
                let markup_data = {
                    content_id: content.id,
                    id: target.id,
                    mode: toolBarOption.mode,
                    attribute: {
                        color: colorCodeToColor(target.fill).type,
                        align: target.textAlign,
                    },
                    data: {
                        x: target.left - window.offset.x,
                        y: target.top - window.offset.y,
                        text: target.text.split('\n'),
                        pt: target.fontSize * target.scaleX,
                    },
                };
                addMarkup(markup_data);
                dispatch(addContentMarkUps(markup_data));
                fabricObject.discardActiveObject();
            } else {
                fabricObject.remove(target);
            }
            fabricObject.renderAll();
        });
    };
    /**End local object add function */

    /** remote object control */
    const addObject = (canvas, markup, offset, ratio, originImageWidth, originImageHeight) => {
        //canvas object position init
        canvas.forEachObject(function (obj) {
            if (obj.type === types.IMAGE_TOOL) {
                canvas.zoomToPoint(
                    {
                        x: offset.x,
                        y: offset.y,
                    },
                    1,
                );

                if (
                    imageViewerRef.current.clientWidth < originImageWidth ||
                    imageViewerRef.current.clientHeight < originImageHeight
                ) {
                    obj.set({
                        left: obj.left - offset.x,
                        top: obj.top - offset.y,
                    });
                }
                obj.set({
                    width: originImageWidth,
                    height: originImageHeight,
                });
            }
        });

        let object = null;
        canvas.getObjects().forEach(function (o) {
            if (o.id === markup.id) {
                canvas.remove(o);
            }
        });

        if (object === null) {
            if (markup.mode === types.WAND_TOOL) {
                object = new fabric.Path(coordinateToPath(markup.data.points, offset), {
                    id: markup.id,
                    type: markup.mode,
                    strokeWidth: 5,
                    stroke: 'red',
                    strokeLineCap: 'round',
                    strokeLineJoin: 'round',
                    fill: null,
                    selectable: false,
                });
                object.animate('opacity', '0', {
                    duration: 1000,
                    onChange: canvas.renderAll.bind(canvas),
                    onComplete: function () {
                        canvas.remove(object);
                    },
                });
            }

            if (markup.mode === types.PEN_TOOL) {
                object = new fabric.Path(coordinateToPath(markup.data.points, offset), {
                    id: markup.id,
                    type: markup.mode,
                    strokeWidth: markup.attribute.weight * 4 + 5,
                    stroke: colorTypeToColor(markup.attribute.color).colorCode,
                    strokeLineCap: 'round',
                    strokeLineJoin: 'round',
                    fill: null,
                    selectable: false,
                });
            }

            if (markup.mode === types.HIGHLIGHT_TOOL) {
                object = new fabric.Path(coordinateToPath(markup.data.points, offset), {
                    id: markup.id,
                    type: markup.mode,
                    strokeWidth: markup.attribute.weight * 4 + 15,
                    stroke: colorTypeToColor(markup.attribute.color).colorACode,
                    strokeLineCap: 'round',
                    strokeLineJoin: 'round',
                    fill: null,
                    selectable: false,
                });
            }

            if (markup.mode === types.TEXT_TOOL) {
                object = new fabric.Text(markup.data.text.join().replaceAll(',', '\n'), {
                    id: markup.id,
                    type: markup.mode,
                    fill: colorTypeToColor(markup.attribute.color).colorCode,
                    top: markup.data.y + offset.y,
                    left: markup.data.x + offset.x,
                    borderColor: '#ffffff',
                    textAlign: markup.attribute.align,
                    lockScalingFlip: true,
                    selectable: isControl,
                    fontFamily: 'Noto Sans',
                });
                renderObjectConrol(object);
            }
            canvas.add(object);
        }

        if (toolBarOption.mode === types.TEXT_TOOL) {
            object.set('selectable', true);
            canvas.setActiveObject(object);
        }

        object.setCoords();

        object.set({
            scaleX: markup.data.pt === undefined ? 1 : markup.data.pt / 40,
        });

        object.set({
            scaleY: markup.data.pt === undefined ? 1 : markup.data.pt / 40,
        });

        canvas.zoomToPoint(
            {
                x: offset.x,
                y: offset.y,
            },
            ratio,
        );

        canvas.forEachObject(function (obj) {
            if (obj.type === types.IMAGE_TOOL) {
                if (
                    imageViewerRef.current.clientWidth < originImageWidth ||
                    imageViewerRef.current.clientHeight < originImageHeight
                ) {
                    obj.set({
                        left: obj.left + offset.x,
                        top: obj.top + offset.y,
                    });
                }
            }
        });

        canvas.renderAll();
    };

    const removeObject = id => {
        initTextSubToolOption();
        fabricObject.getObjects().forEach(function (o) {
            if (o.id === id) {
                fabricObject.remove(o);
                fabricObject.renderAll();
            }
        });
    };
    /** remote object control */

    /** undo, redo, clean */
    const cleanObject = () => {
        try {
            fabricObject.getObjects().forEach(function (o) {
                if (o.type !== types.IMAGE_TOOL) fabricObject.remove(o);
            });
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    };

    const objectCompareProcess = (sourceArray, targetArray, mode) => {
        fabricObject.off('object:added');
        fabricObject.off('object:removed');
        if (
            (sourceArray.length === 0 && sourceArray.length < targetArray.length) ||
            sourceArray.length < targetArray.length
        ) {
            targetArray.forEach(element => {
                addMarkup(element);
                addObject(
                    fabricObject,
                    element,
                    window.offset,
                    zoom * 0.01,
                    originImage.width,
                    originImage.height,
                );
            });
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            removeArray.forEach(element => {
                removeMarkup({ ...element, mode: types.ERASER_TOOL });
                removeObject(element.id);
            });
        } else if (sourceArray.length === targetArray.length) {
            targetArray.forEach(element => {
                updateMarkup(element);
                addObject(
                    fabricObject,
                    element,
                    window.offset,
                    zoom * 0.01,
                    originImage.width,
                    originImage.height,
                );
            });
        }
        fabricObject.on('object:added', handleAddedObject);
        fabricObject.on('object:removed', hadleRemoveObject);
    };

    const handleUndo = () => {
        dispatch(ActionCreators.undo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const PastMarkups = contentMarkups.past[contentMarkups.past.length - 1].content_markups;
        objectCompareProcess(PresentMarkups, PastMarkups, types.UNDO_TOOL);
        initTextSubToolOption();
        fabricObject.discardActiveObject();
    };

    const handleRedo = () => {
        dispatch(ActionCreators.redo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const FutureMarkups = contentMarkups.future[0].content_markups;
        objectCompareProcess(PresentMarkups, FutureMarkups, types.REDO_TOOL);
        initTextSubToolOption();
        fabricObject.discardActiveObject();
    };

    const handleReset = () => {
        clearMarkups({
            content_id: content.id,
            id: null,
            mode: types.CLEAN_TOOL,
            attribute: null,
            data: null,
        });
        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());
    };
    /** End undo, redo, clean */

    //zoom option 변경
    const handleZoom = zoom => {
        setZoom(zoom);
        fabricObject.zoomToPoint(
            {
                x: fabricObject.getCenter().left,
                y: fabricObject.getCenter().top,
            },
            zoom * 0.01,
        );

        fabricObject.renderAll.bind(fabricObject);
    };

    return (
        <>
            <div className="ImageViewer" ref={imageViewerRef}>
                <canvas id="fabricCanvas" ref={canvasRef}></canvas>
            </div>
            {toolBarOption.mode === types.TEXT_TOOL && textSubToolOption.isView && (
                <SubTextToolBar
                    optionToolX={textSubToolOption.optionToolX}
                    optionToolY={textSubToolOption.optionToolY}
                />
            )}
            {Object.keys(toolBarOption).length !== 0 && isControl && (
                <ToolBar
                    toolType={types.IMAGE_TOOL}
                    content={content}
                    zoom={zoom}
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

export default ImageViewer;
