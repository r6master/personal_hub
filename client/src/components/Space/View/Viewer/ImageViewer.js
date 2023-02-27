import * as React from 'react';
import '../../Style/Spaces.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import ToolBar from '../ToolBar/ToolBar';
import { v4 as uuid_v4 } from 'uuid';
import { addMarkup, updateMarkup, removeMarkup, clearMarkups, addControl } from '../../socket';
import {
    addContentMarkUps,
    updateContentMarkUps,
    resetContentMarkUps,
    removeContentMarkUps,
    setSpaceToolBarOption,
    updateSpaceContentMarkup,
    removeSpaceContentMarkup,
    resetSpaceContentMarkup,
} from '../../../../actions';
import { ActionCreators } from 'redux-undo';
import {
    coordinateToPathRatio,
    pathToCoordinateRatio,
    colorCodeToColor,
    colorTypeToColor,
} from '../../../../utils/convertDrawValue';
import PageLoading from '../../../Common/ETC/PageLoading';
import { getBasedOnLargeSizeDrawSize } from '../../../../utils/getDrawSize';
import { isMobile } from 'react-device-detect';
import InfoNotification from '../../../Common/ETC/InfoNotification';
fabric.Object.prototype.objectCaching = false;
const ImageViewer = props => {
    const { camContent, isControl, width, height, isFollow } = props;
    const dispatch = useDispatch();
    const contents = useSelector(state => state.spaces.space.contents);
    const contentMarkup = useSelector(state => state.content_markup);
    const contentMarkups = useSelector(state => state.content_markups);
    const contentControl = useSelector(state => state.content_control);
    const imageRef = React.useRef();
    const scrollRef = React.useRef();
    const originImage = React.useRef();
    const currentContent = React.useRef({});
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const currentZoom = React.useRef(100);
    const [stdRatio, setStdRatio] = React.useState(1);
    const [fabricObject, setFabricObject] = React.useState(null);
    const [isScroll, setIsScroll] = React.useState(true);
    const [isLoading, setIsLoading] = React.useState(false);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
    });
    const [scrollInfo, setScrollInfo] = React.useState({
        width: 0,
        height: 0,
    });
    const [textSubToolOption, setTextSubToolOption] = React.useState({
        isView: false,
        object: null,
    });
    let isDrag = false;
    let isRendering = false;
    const bufferSendRate = 100; //0.1sec
    let laserBuffer = {};
    const laser = React.useRef([]);
    const lastPoint = React.useRef([]);

    React.useEffect(() => {
        if (!currentContent.current.activate && fabricObject && fabricObject.getContext()) {
            fabricObject.setWidth(1);
            fabricObject.setHeight(1);
            fabricObject.getContext().clearRect(0, 0, 1, 1);
        }

        if(camContent){
            currentContent.current = camContent;
        }
        else{
            const content = contents.find(element => element.activate);
            currentContent.current = content;
        }
    }, [contents, camContent]);

    React.useEffect(() => {
        if (!camContent) {
            const content = contents.find(element => element.activate);
            currentContent.current = content; 
        }
    }, [contents, contents && contents.find(element => element.activate)]);

    React.useEffect(() => {
        return () => {
            if (!currentContent.current.activate && fabricObject && fabricObject.getContext()) {
                fabricObject.setWidth(1);
                fabricObject.setHeight(1);
                fabricObject.getContext().clearRect(0, 0, 1, 1);
            }
        };
    }, [fabricObject]);

    React.useEffect(() => {
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.WAND_TOOL,
                option: null,
            }),
        );
        setIsLoading(true);
        setFabricObject(null);
        initFabric();
        currentZoom.current = 100;
        setIsLoading(false);
        return () => {
            if (fabricObject && fabricObject.getContext()) {
                fabricObject.setWidth(1);
                fabricObject.setHeight(1);
                fabricObject.getContext().clearRect(0, 0, 1, 1);
            }
            if (document.getElementById('image-' + currentContent.current.id)) {
                document.getElementById('image-' + currentContent.current.id).remove();
            }
            historyMarkups();
        };
    }, [currentContent.current.activate]);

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
            setTextSubToolOption({ ...textSubToolOption, isView: false });
        }
    }, [fabricObject, isControl]);

    // markup 동기화 logic
    React.useEffect(() => {
        if (fabricObject === null) return;
        if (contentMarkup.content_markup.content_id !== currentContent.current.id) return;
        fabricObject.off('object:added');
        fabricObject.off('object:removed');

        if (contentMarkup.content_markup.mode !== types.TEXT_TOOL) {
            fabricObject.discardActiveObject();
        }

        if (contentMarkup.content_markup.mode === types.POINTING_TOOL) {
            drawLaser(contentMarkup.content_markup.data);
            return;
        }

        if (
            contentMarkup.content_markup.mode === types.PEN_TOOL ||
            contentMarkup.content_markup.mode === types.HIGHLIGHT_TOOL ||
            contentMarkup.content_markup.mode === types.TEXT_TOOL
        ) {
            addObject(fabricObject, contentMarkup.content_markup);
            dispatch(updateSpaceContentMarkup(contentMarkup.content_markup));
        }

        if (contentMarkup.content_markup.mode === types.CLEAN_TOOL) {
            cleanObject();
            dispatch(resetSpaceContentMarkup(currentContent.current.id));
        }

        if (contentMarkup.content_markup.mode === types.ERASER_TOOL) {
            removeObject(contentMarkup.content_markup.id);
            dispatch(removeSpaceContentMarkup(contentMarkup.content_markup));
        }

        fabricObject.on('object:added', handleAddedObject);
        fabricObject.on('object:removed', hadleRemoveObject);
        fabricObject.renderAll();
    }, [contentMarkup]);

    let pausePanning = false;
    let zoomStartScale = null;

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
                const data = {
                    content_id: currentContent.current.id,
                    id: null,
                    mode: toolBarOption.mode,
                    attribute: toolBarOption.option,
                    data: null,
                };
                addMarkup(types.MARKUP_LASER, data);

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
                // const panel = document.getElementsByClassName('pinch-zoom-container')[0];
                // panel.style.position = 'absolute';
                // panel.style.overflow = '';

                fabricObject.discardActiveObject();
            }

            if (toolBarOption.mode === types.PEN_TOOL) {
                fabricObject.isDrawingMode = true;
                fabricObject.freeDrawingBrush = new fabric.PencilBrush(fabricObject);
                let brush = fabricObject.freeDrawingBrush;
                brush.color = toolBarOption.option.color.colorCode;
                brush.width = toolBarOption.option.weight * 4 + 5;
            }

            if (toolBarOption.mode === types.HIGHLIGHT_TOOL) {
                fabricObject.isDrawingMode = true;
                fabricObject.freeDrawingBrush = new fabric.PencilBrush(fabricObject);
                let brush = fabricObject.freeDrawingBrush;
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
                // fabricObject.on('object:moving', handleTextTransform);
            }

            if (toolBarOption.mode === types.ERASER_TOOL) {
                fabricObject.freeDrawingBrush = new fabric.EraserBrush(fabricObject);
                fabricObject.freeDrawingBrush.width = 5;
                fabricObject.freeDrawingBrush.color = 'white';
                fabricObject.isDrawingMode = true;
                fabricObject.on('erasing:end', ({ targets, drawables }) => {
                    let removeMarkupIds = [];
                    for (const obj of targets) {
                        fabricObject.remove(obj);
                        removeMarkupIds.push(obj.id);
                    }
                    dispatch(removeContentMarkUps(removeMarkupIds));
                });
            }
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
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
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [toolBarOption.option]);

    // control 동기화 logic
    React.useEffect(() => {
        if (!fabricObject || !isFollow) return;
        if (contentControl.control.content_id !== currentContent.current.id) return;

        if (contentControl.control.mode === types.ZOOM_TOOL) {
            const zoom = contentControl.control.data.ratio * stdRatio * 100;
            changeZoom(fabricObject, zoom);
        }

        if (!isControl)
            if (contentControl.control.mode === types.PAN_TOOL) {
                const point_ratio = contentControl.control.data.point_ratio;

                const rtCenterW = imageRef.current.clientWidth / imageRef.current.scrollWidth / 2;
                const rtCenterH = imageRef.current.clientHeight / imageRef.current.scrollHeight / 2;

                imageRef.current.scrollTop =
                    (point_ratio.y - rtCenterH) * imageRef.current.scrollHeight;
                imageRef.current.scrollLeft =
                    (point_ratio.x - rtCenterW) * imageRef.current.scrollWidth;
            }
    }, [contentControl]);

    const renderingManager = object => {
        if (object.data && !isRendering) {
            drawLaser(object.data);
        } else {
            console.log('currently something is rendering, skipping it');
        }
    };

    const initLaserBuffer = (contentID, mode) => {
        laserBuffer = {};

        //init
        laserBuffer.data = [];
        laserBuffer.lastPoint = null;
        laserBuffer.sendIntervalObject = null;

        //set additional info
        if (contentID && mode) {
            laserBuffer.content_id = contentID;
            laserBuffer.mode = mode;
        }
    };

    const setLaserBufferData = data => {
        if (data) {
            if (!laserBuffer.data) {
                laserBuffer.data = [];
            }

            laserBuffer.data.push(data);
        } else {
            if (laserBuffer.data.length > 0) {
                const lastPoint = laserBuffer.data[laserBuffer.data.length - 1];
                laserBuffer.lastPoint = lastPoint;
            }

            laserBuffer.data = [];
        }
    };

    const startLaserBufferSender = (contentID, mode) => {
        initLaserBuffer(contentID, mode);

        //repeat interval init
        laserBuffer.sendIntervalObject = setInterval(() => {
            if (laserBuffer.data.length > 1) {
                const { lastPoint, sendIntervalObject, ...sendData } = laserBuffer;

                console.log(`${sendData.data.length} points sent`);

                //send data
                addMarkup(types.POINTING_TOOL, sendData);

                //clear sent window buffer
                setLaserBufferData();
            }
        }, bufferSendRate);
    };

    const quitLaserBufferSender = () => {
        //release interval object
        clearInterval(laserBuffer.sendIntervalObject);

        initLaserBuffer();
    };

    const historyMarkups = () => {
        dispatch(resetContentMarkUps());
        initTextSubToolOption();
        dispatch(ActionCreators.clearHistory());
        if (fabricObject !== null) fabricObject.discardActiveObject();
        delete window.laser;
        delete window.lastPoint;
    };

    //eventOff
    const eventOff = () => {
        if (!fabricObject) return;
        fabricObject.defaultCursor = 'default';
        fabricObject.off('mouse:up');
        fabricObject.off('mouse:down');
        fabricObject.off('mouse:move');
        fabricObject.off('erasing:end');
        fabricObject.off('object:added');
        fabricObject.off('object:removed');
        //fabricObject.off('touch:gesture')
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

    const drawResizeImage = img => {
        const canvas = document.createElement('canvas');

        let convertWidth = (img.width / img.height) * img.height;
        let convertHeight = Math.sqrt(2560000 / (img.width / img.height));

        const size = getBasedOnLargeSizeDrawSize(
            { width: convertWidth, height: convertHeight },
            { width: img.width, height: img.height },
        );

        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);

        canvas.width = size.width;
        canvas.height = size.height;

        canvas.getContext('2d').drawImage(img, 0, 0, size.width, size.height);
        return canvas.toDataURL();
    };

    // fabric canvas render
    const initFabric = () => {
        if (document.getElementById('image-' + currentContent.current.id)) {
            document.getElementById('image-' + currentContent.current.id).remove();
        }

        let div = document.createElement('div');
        div.className = `image-canvas image-canvas-${currentContent.current.id}`;
        div.id = 'image-' + currentContent.current.id;
        imageRef.current.appendChild(div);
        const originCanvas = document.createElement('canvas');
        originCanvas.id = 'image-' + currentContent.current.id + '-canvas';
        div.appendChild(originCanvas);
        const canvas = new fabric.Canvas(originCanvas.id);
        setFabricObject(canvas);

        canvas.on('touch:gesture', function (e) {
            if (e.e.touches && e.e.touches.length == 2) {
                eventOff();
                pausePanning = true;
                if (e.self.state == 'start') {
                    zoomStartScale = canvas.getZoom();
                }
                var delta = zoomStartScale * e.self.scale;
                handleZoom(delta * 100);
                pausePanning = false;
            }
        });

        // let img = new Image();
        // img.crossOrigin = 'anonymous';
        // img.onload = async () => {
        fabric.Image.fromURL(
            currentContent.current.url,
            function (image) {
                canvas.off('object:added');
                image.set('selectable', false);
                image.set('evented', false);
                image.set('erasable', false);
                image.set('temporary', false);

                let saveRatio;
                let savePan;
                if (currentContent.current.controls && currentContent.current.controls.length > 0) {
                    for (let i = 0; i < currentContent.current.controls.length; i++) {
                        const control = currentContent.current.controls[i];

                        if (control.mode === types.ZOOM_TOOL) {
                            saveRatio = control.data.ratio;
                        }

                        if (control.mode === types.PAN_TOOL) {
                            savePan = control.data.point_ratio;
                        }
                    }
                }

                let ratio = 1;
                if (image.width > width || image.height > height) {
                    if (image.width > image.height) {
                        ratio = width / image.width;
                        if (image.height * ratio > height) {
                            ratio = height / image.height;
                        }
                    }
                    if (image.height > image.width) {
                        ratio = height / image.height;
                        if (image.width * ratio > width) {
                            ratio = width / image.width;
                        }
                    }
                }

                originImage.current = {
                    width: image.width,
                    height: image.height,
                };

                canvas.setWidth(image.width * ratio);
                canvas.setHeight(image.height * ratio);
                setScrollInfo({
                    width: image.width * ratio,
                    height: image.height * ratio,
                });

                canvas.add(image);
                dispatch(resetContentMarkUps());
                if (currentContent.current.markups && currentContent.current.markups.length !== 0) {
                    currentContent.current.markups.map(element => {
                        dispatch(addContentMarkUps(element));
                        addObject(canvas, element);
                    });
                }

                setStdRatio(ratio);
                currentZoom.current = ratio * 100;
                if (saveRatio) {
                    if (isMobile) {
                        const maxRatio =
                            Math.sqrt((4096 * 4096 * image.height) / image.width) /
                            2 /
                            image.height;
                        if (saveRatio * ratio > maxRatio) {
                            changeZoom(canvas, maxRatio * 100);
                        } else {
                            changeZoom(canvas, saveRatio * ratio * 100);
                        }
                    } else {
                        changeZoom(canvas, saveRatio * ratio * 100);
                    }
                } else {
                    changeZoom(canvas, ratio * 100);
                }

                canvas.renderAll();

                if (savePan &&imageRef.current) {
                    const rtCenterW =
                        imageRef.current.clientWidth / imageRef.current.scrollWidth / 2;
                    const rtCenterH =
                        imageRef.current.clientHeight / imageRef.current.scrollHeight / 2;

                    imageRef.current.scrollTop =
                        (savePan.y - rtCenterH) * imageRef.current.scrollHeight;
                    imageRef.current.scrollLeft =
                        (savePan.x - rtCenterW) * imageRef.current.scrollWidth;
                }

                dispatch(ActionCreators.clearHistory());
            },
            { crossOrigin: 'anonymous' },
        );
        canvas.renderAll();
        // };
        // img.src = content.url;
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
        addMarkup(types.MARKUP_LINE, markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    /**local object add function */
    const handleObjectTransform = e => {
        let target = e.target;
        let markup_data = {
            content_id: currentContent.current.id,
            id: target.id,
            mode: toolBarOption.mode,
            attribute: {
                color: colorCodeToColor(target.fill).type,
                align: target.textAlign,
            },
            data: {
                x: target.left / originImage.current.width,
                y: target.top / originImage.current.height,
                text: target.text.split('\n'),
                pt: target.fontSize * target.scaleX,
            },
        };
        updateMarkup(types.MARKUP_TEXT, { ...markup_data, mode: target.type });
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
        let size = this.cornerSize;
        ctx.save();
        ctx.translate(left, top);
        ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
        ctx.drawImage(img, -size / 2, -size / 2, size, size);
        ctx.restore();
    }

    function renderDeleteIcon(ctx, left, top, styleOverride, fabricObject) {
        let img = document.createElement('img');
        img.src = '/icon/DeleteRound.png';
        let size = this.cornerSize;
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
        });
    };

    const hadleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            content_id: currentContent.current.id,
            id: e.target.id,
            mode: types.ERASER_TOOL,
            attribute: null,
            data: null,
        };
        removeMarkup(types.MARKUP_REMOVE, markup_data);
    };

    const eventConvertData = e => {
        if (!colorCodeToColor(e.target.stroke) || !colorCodeToColor(e.target.stroke).type) return;
        let result = null;
        if (e.target.type === types.PEN_TOOL) {
            result = {
                content_id: currentContent.current.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    weight: (e.target.strokeWidth - 5) / 4,
                    color: colorCodeToColor(e.target.stroke).type,
                },
                data: {
                    points: pathToCoordinateRatio(
                        e.target.path,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                },
            };
        }
        if (e.target.type === types.HIGHLIGHT_TOOL) {
            result = {
                content_id: currentContent.current.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    weight: (e.target.strokeWidth - 15) / 4,
                    color: colorCodeToColor(e.target.stroke).type,
                },
                data: {
                    points: pathToCoordinateRatio(
                        e.target.path,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                },
            };
        }
        return result;
    };

    /**laser fade out 기능 개발중*/
    const drawLaserStart = (x, y) => {
        lastPoint.current = [];
        laser.current = [];
        laser.current.push(x);
        laser.current.push(y);
    };

    const drawLaser = pathArray => {
        try {
            if (!fabricObject) return;

            if (!laser.current) laser.current = [];

            laser.current = pathArray.flat();

            if (laser.current.length > 2) {
                isRendering = true;

                let arrPoint = lastPoint.current.concat(laser.current);

                let path = null;

                path = new fabric.Path(
                    coordinateToPathRatio(
                        arrPoint,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                    {
                        id: uuid_v4,
                        type: types.WAND_TOOL,
                        strokeWidth: 5,
                        stroke: 'red',
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        temporary: true,
                    },
                );
                fabricObject.add(path);
                path.animate('opacity', '0', {
                    duration: 200,
                    onChange: fabricObject.renderAll.bind(fabricObject),
                    onComplete: function () {
                        if (path.temporary === true) fabricObject.remove(path);
                    },
                });
                fabricObject.renderAll();

                lastPoint.current = pathArray[pathArray.length - 1];
                console.log(
                    `handed path ${pathArray.toString()}, stored path ${lastPoint.current.toString()}\n path ${arrPoint.toString()}`,
                );

                laser.current = [];
                isRendering = false;
            }
        } catch (error) {
            isRendering = false;
            console.log(error.message);
        }
    };

    const drawLaserEnd = () => {
        lastPoint.current = [];
        laser.current = [];
    };

    const handleLaserStart = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        isDrag = true;
        let eventType = types.POINTING.find(element => element.type === 'mousedown');
        const data = {
            content_id: currentContent.current.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x / originImage.current.width,
                    y: event.absolutePointer.y / originImage.current.height,
                },
            },
        };
        addMarkup(types.POINTING_TOOL, data);
    };

    const handleLaser = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        if (!isDrag) return;
        let eventType = types.POINTING.find(element => element.type === 'mousemove');
        const data = {
            content_id: currentContent.current.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x / originImage.current.width,
                    y: event.absolutePointer.y / originImage.current.height,
                },
            },
        };
        addMarkup(types.POINTING_TOOL, data);
    };

    const handleLaserEnd = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        isDrag = false;
        let eventType = types.POINTING.find(element => element.type === 'mouseup');
        const data = {
            content_id: currentContent.current.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x / originImage.current.width,
                    y: event.absolutePointer.y / originImage.current.height,
                },
            },
        };
        addMarkup(types.POINTING_TOOL, data);
    };
    /** end laser fade out 기능 개발중 */

    const handleTextTransform = event => {
        setTextSubToolOption({
            ...textSubToolOption,
            isView: true,
            object: event.target,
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
            temporary: true,
        });

        renderObjectConrol(target);
        fabricObject.add(target);
        fabricObject.setActiveObject(target);
        target.enterEditing();

        target.on('editing:exited', () => {
            if (target.text !== '' && target.text !== null) {
                let markup_data = {
                    content_id: currentContent.current.id,
                    id: target.id,
                    mode: toolBarOption.mode,
                    attribute: {
                        color: colorCodeToColor(target.fill).type,
                        align: target.textAlign,
                    },
                    data: {
                        x: target.left / originImage.current.width,
                        y: target.top / originImage.current.height,
                        text: target.text.split('\n'),
                        pt: target.fontSize * target.scaleX,
                    },
                };
                addMarkup(types.MARKUP_TEXT, markup_data);
                dispatch(addContentMarkUps(markup_data));
            } else {
                fabricObject.remove(target);
            }
            fabricObject.renderAll();
        });
    };
    /**End local object add function */

    /** remote object control */
    const addObject = (canvas, markup) => {
        let object = null;
        canvas.getObjects().forEach(function (o) {
            if (o.id === markup.id) {
                canvas.remove(o);
            }
        });

        if (object === null) {
            if (markup.mode === types.WAND_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(
                        markup.data.points,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                    {
                        id: markup.id,
                        type: markup.mode,
                        strokeWidth: 5,
                        stroke: 'red',
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        selectable: false,
                        temporary: true,
                    },
                );
                object.animate('opacity', '0', {
                    duration: 1000,
                    onChange: canvas.renderAll.bind(canvas),
                    onComplete: function () {
                        canvas.remove(object);
                    },
                });
            }

            if (markup.mode === types.PEN_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(
                        markup.data.points,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                    {
                        id: markup.id,
                        type: markup.mode,
                        strokeWidth: markup.attribute.weight * 4 + 5,
                        stroke: colorTypeToColor(markup.attribute.color).colorCode,
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        selectable: false,
                        temporary: true,
                    },
                );
            }

            if (markup.mode === types.HIGHLIGHT_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(
                        markup.data.points,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                    {
                        id: markup.id,
                        type: markup.mode,
                        strokeWidth: markup.attribute.weight * 4 + 15,
                        stroke: colorTypeToColor(markup.attribute.color).colorACode,
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        selectable: false,
                        temporary: true,
                    },
                );
            }

            if (markup.mode === types.TEXT_TOOL) {
                object = new fabric.Text(markup.data.text.join('\n'), {
                    id: markup.id,
                    type: markup.mode,
                    fill: colorTypeToColor(markup.attribute.color).colorCode,
                    top: markup.data.y * originImage.current.height,
                    left: markup.data.x * originImage.current.width,
                    borderColor: '#ffffff',
                    textAlign: markup.attribute.align,
                    lockScalingFlip: true,
                    selectable: isControl,
                    fontFamily: 'Noto Sans',
                    temporary: true,
                });
                renderObjectConrol(object);
            }
            canvas.add(object);
        }

        object.setCoords();

        object.set({
            scaleX: markup.data.pt === undefined ? 1 : markup.data.pt / 40,
        });

        object.set({
            scaleY: markup.data.pt === undefined ? 1 : markup.data.pt / 40,
        });

        if (isControl && toolBarOption.mode === types.TEXT_TOOL) {
            object.set('selectable', true);
            renderObjectConrol(object);
            canvas.setActiveObject(object);
            canvas.renderAll();
        } else {
            canvas.renderAll();
        }
    };

    const removeObject = id => {
        initTextSubToolOption();
        fabricObject.getObjects().forEach(function (o) {
            if (o.temporary && o.id === id) {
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
                if (o.temporary === false) return;
                fabricObject.remove(o);
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const objectCompareProcess = (sourceArray, targetArray) => {
        fabricObject.off('object:added');
        fabricObject.off('object:removed');
        fabricObject.discardActiveObject();
        if (
            (sourceArray.length === 0 && sourceArray.length < targetArray.length) ||
            sourceArray.length < targetArray.length
        ) {
            targetArray.filter(element => {
                if (sourceArray.filter(item => item.id === element.id).length > 0) return;
                let event = types.MARKUP_LINE;
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                addMarkup(event, element);
                addObject(fabricObject, element);
            });
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            removeArray.forEach(element => {
                removeMarkup(types.MARKUP_REMOVE, {
                    ...element,
                    mode: types.ERASER_TOOL,
                });
                removeObject(element.id);
            });
        } else if (sourceArray.length === targetArray.length) {
            targetArray.forEach(element => {
                let event = types.MARKUP_LINE;
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                updateMarkup(event, element);
                addObject(fabricObject, element);
            });
        }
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
    };

    const handleReset = () => {
        clearMarkups(types.MARKUP_REMOVE_ALL, {
            content_id: currentContent.current.id,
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
        let control_data = {
            content_id: currentContent.current.id,
            mode: types.ZOOM_TOOL,
            data: { ratio: (zoom * 0.01) / stdRatio },
        };

        addControl(types.ZOOM, control_data);

        if (!isFollow) {
            changeZoom(fabricObject, zoom);
        }
    };

    const handleNotificationStatus = isOpen => {
        setNotification({
            ...notification,
            open: isOpen,
        });
    };

    const changeZoom = (canvas, changeZoom) => {
        try {
            let width = originImage.current.width * changeZoom * 0.01;
            let height = originImage.current.height * changeZoom * 0.01;

            if (
                isMobile &&
                width * window.devicePixelRatio * height * window.devicePixelRatio >= 4098 * 4098
            ) {
                setNotification({
                    open: true,
                    isSuccess: false,
                    message: 'The maximum zoom size has been exceeded.',
                });
                return;
            }

            canvas.setWidth(width);
            canvas.setHeight(height);

            canvas.zoomToPoint(
                {
                    x: 0,
                    y: 0,
                },
                changeZoom * 0.01,
            );
            canvas.renderAll();

            setScrollInfo({
                width: width,
                height: height,
            });

            imageRef.current.scrollLeft =
                imageRef.current.scrollLeft +
                (width - originImage.current.width * (currentZoom.current * 0.01)) / 2;

            imageRef.current.scrollTop =
                imageRef.current.scrollTop +
                (height - originImage.current.height * (currentZoom.current * 0.01)) / 2;

            currentZoom.current = changeZoom;
        } catch (e) {
            console.log('[Error] ' + e.message);
        }
    };

    let pos = React.useRef({ top: 0, left: 0, x: 0, y: 0 });

    const mouseDownHandler = function (e) {
        scrollRef.current.style.cursor = 'grabbing';

        if (e.type === 'touchstart') {
            pos.current = {
                // The current scroll
                left: imageRef.current.scrollLeft,
                top: imageRef.current.scrollTop,
                // Get the current mouse position
                x: e.targetTouches[0].clientX,
                y: e.targetTouches[0].clientY,
            };
            document.addEventListener('touchmove', mouseMoveHandler, false);
            document.addEventListener('touchend', mouseUpHandler, false);
        } else {
            pos.current = {
                // The current scroll
                left: imageRef.current.scrollLeft,
                top: imageRef.current.scrollTop,
                // Get the current mouse position
                x: e.clientX,
                y: e.clientY,
            };
            document.addEventListener('mousemove', mouseMoveHandler);
            document.addEventListener('mouseup', mouseUpHandler);
        }
        //handleZoom(currentZoom.current);
    };

    const mouseMoveHandler = function (e) {
        let dx = 0;
        let dy = 0;

        if (e.type === 'touchmove') {
            dx = e.targetTouches[0].clientX - pos.current.x;
            dy = e.targetTouches[0].clientY - pos.current.y;
        } else {
            dx = e.clientX - pos.current.x;
            dy = e.clientY - pos.current.y;
        }
        imageRef.current.scrollTop = pos.current.top - dy;
        imageRef.current.scrollLeft = pos.current.left - dx;

        // Scroll the element
        sendPanData();
    };

    const sendPanData = () => {
        const rtCenterW = imageRef.current.clientWidth / imageRef.current.scrollWidth / 2;
        const rtCenterH = imageRef.current.clientHeight / imageRef.current.scrollHeight / 2;

        let control_data = {
            content_id: currentContent.current.id,
            mode: types.PAN_TOOL,
            data: {
                point_ratio: {
                    x: imageRef.current.scrollLeft / imageRef.current.scrollWidth + rtCenterW,
                    y: imageRef.current.scrollTop / imageRef.current.scrollHeight + rtCenterH,
                },
            },
        };
        addControl(types.PAN, control_data);
    };

    const mouseUpHandler = function () {
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);
        document.removeEventListener('touchmove', mouseMoveHandler);
        document.removeEventListener('touchend', mouseUpHandler);

        scrollRef.current.style.cursor = 'grab';
    };

    const handleScrollPage = e => {
        if (!isScroll) {
            setIsScroll(true);
            return;
        }

        if (isControl) {
            sendPanData();
        }
    };

    return (
        <>
            <div
                className="ImageViewer"
                ref={imageRef}
                style={{
                    'align-items':
                        imageRef &&
                        imageRef.current &&
                        scrollRef &&
                        scrollRef.current &&
                        imageRef.current.clientHeight <
                            document.getElementsByClassName('ContentsScreen')[0] &&
                        document.getElementsByClassName('ContentsScreen')[0].clientHeight
                            ? 'flex-start'
                            : 'center',
                    'justify-content':
                        imageRef &&
                        imageRef.current &&
                        scrollRef &&
                        scrollRef.current &&
                        imageRef.current.clientWidth <
                            document.getElementsByClassName('ContentsScreen')[0] &&
                        document.getElementsByClassName('ContentsScreen')[0].clientWidth
                            ? 'flex-start'
                            : 'center',
                }}
                onScroll={handleScrollPage}
            >
                <div
                    className="ScrollFrame"
                    id={'ScrollFrame_' + currentContent.current.id}
                    ref={scrollRef}
                    style={{
                        width: scrollInfo.width,
                        height: scrollInfo.height,
                        zIndex: toolBarOption.mode === types.HAND_TOOL ? 2 : 0,
                    }}
                    onMouseDown={mouseDownHandler}
                    onTouchStart={mouseDownHandler}
                ></div>
                {Object.keys(toolBarOption).length !== 0 && isControl && (
                    <div className="BottomFrame">
                        <ToolBar
                            toolType={currentContent.current.type}
                            content={currentContent.current}
                            zoom={currentZoom.current}
                            onZoom={handleZoom}
                            onUndo={handleUndo}
                            onRedo={handleRedo}
                            onReset={handleReset}
                        />
                    </div>
                )}
            </div>
            {isLoading && <PageLoading />}
            <InfoNotification
                isOpen={notification.open}
                text={notification.message}
                onOpen={handleNotificationStatus}
                isSuccess={notification.isSuccess}
            />
        </>
    );
};

export default ImageViewer;
