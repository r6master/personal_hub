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
    setSpaceToolBar,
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
import FollowIcon from '../../../Common/Icon/Follow';
import UnFollowIcon from '../../../Common/Icon/UnFollow';

const ImageViewer = props => {
    const { content, isControl } = props;
    const dispatch = useDispatch();
    const contentMarkups = useSelector(state => state.content_markups);
    const toolbar = useSelector(state => state.space.toolbar);

    const imageRef = React.useRef();
    const scrollRef = React.useRef();
    const originImage = React.useRef();
    const zoom = React.useRef(null);
    const pan = React.useRef({
        x: 0,
        y: 0,
    });

    const [stdRatio, setStdRatio] = React.useState(1);
    const [fabricObject, setFabricObject] = React.useState(null);
    const [isFollow, setIsFollow] = React.useState(true);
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

    //image가 열렸을 때 initialize image
    React.useEffect(async () => {
        //1.page scroll 생성 및 총 page 정보 가져오기
        await initFabric();
        setIsFollow(true);
        if (content.control.pan) {
            syncPan(content.control.pan, content.control.zoom * 0.01);
        }
    }, []);

    //control 동기화
    React.useEffect(() => {
        if (!isFollow || isControl) return;

        if (zoom.current !== content.control.zoom) {
            changeZoom(fabricObject, content.control.zoom);
        }

        if (pan.current.x !== content.control.pan.x || pan.current.y !== content.control.pan.y) {
            syncPan(content.control.pan, zoom.current * 0.01);
            pan.current = content.control.pan;
        }
    }, [content.control]);

    //pdf가 activate 되었을때
    React.useEffect(() => {
        if (isControl) {
            //1. default toolbar 설정
            dispatch(
                setSpaceToolBar({
                    mode: types.WAND_TOOL,
                    option: null,
                }),
            );

            //2.zoom, pan값 sync
            zoom.current = content.control.zoom;
            pan.current = content.control.pan;
        }

        initFabric();
    }, [content.isActivated]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
        //1.event handler
        setToolEventHandler(toolbar, fabricObject);
    }, [toolbar]);

    //markup 변경이 일어났을때
    React.useEffect(() => {
        if (isControl || !fabricObject) return;
        fabricObject.off('object:added');
        fabricObject.off('object:removed');
        if (content.markups.length === 0) {
            cleanObject();
        } else {
            const markups = fabricObject.getObjects().filter(element => element.temporary === true);

            for (let markup of markups) {
                let data = content.markups.find(element => element.id === markup.id);
                if (!data) {
                    removeObject(markup.id);
                }
            }

            for (let markup of content.markups) {
                addObject(fabricObject, markup);
            }
        }
        fabricObject.on('object:added', handleAddedObject);
        fabricObject.on('object:removed', handleRemoveObject);
    }, [content.markups]);

    //laser 변경이 일어났을때
    React.useEffect(() => {
        if (isControl || !content.tempData || !content.tempData.laser) return;
        drawLaser(content.tempData.laser.data);
    }, [content.tempData && content.tempData.laser]);

    // fabric canvas render
    const initFabric = () => {
        if (!imageRef || !imageRef.current) return;
        setIsLoading(true);
        if (document.getElementById('image-' + content.id)) {
            document.getElementById('image-' + content.id).remove();
        }

        let div = document.createElement('div');
        div.className = `image-canvas`;
        div.id = 'image-' + content.id;
        imageRef.current.appendChild(div);
        const originCanvas = document.createElement('canvas');
        originCanvas.id = 'image-' + content.id + '-canvas';
        div.appendChild(originCanvas);

        const canvas = new fabric.Canvas(originCanvas.id);
        setFabricObject(canvas);

        fabric.Image.fromURL(
            content.info.url,
            function (image) {
                canvas.off('object:added');
                image.set('selectable', false);
                image.set('evented', false);
                image.set('erasable', false);
                image.set('temporary', false);

                let saveRatio;
                if (content.control.zoom) {
                    saveRatio = content.control.zoom * 0.01;
                }

                let ratio = 1;
                let width =
                    document.getElementsByClassName('ContentsScreen')[0] &&
                    document.getElementsByClassName('ContentsScreen')[0].clientWidth;
                let height =
                    document.getElementsByClassName('ContentsScreen')[0] &&
                    document.getElementsByClassName('ContentsScreen')[0].clientHeight;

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
                if (content.markups && content.markups.length !== 0) {
                    content.markups.map(element => {
                        dispatch(addContentMarkUps(element));
                        addObject(canvas, element);
                    });
                }

                setStdRatio(ratio);
                zoom.current = ratio * 100;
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

                canvas.on('object:added', handleAddedObject);
                canvas.on('object:removed', handleRemoveObject);
                canvas.renderAll();

                setToolEventHandler({ mode: types.WAND_TOOL }, canvas);
                dispatch(ActionCreators.clearHistory());
                setIsLoading(false);
            },
            { crossOrigin: 'anonymous' },
        );
        canvas.renderAll();
    };

    const syncPan = (point_ratio, ratio) => {
        if (imageRef.current.clientWidth === 0 || imageRef.current.clientHeight === 0) return;
        const rtCenterW = imageRef.current.clientWidth / imageRef.current.scrollWidth / 2;

        let scrollTop =
            originImage.current.height * ratio + point_ratio.y * originImage.current.height * ratio;

        if (scrollTop < 0) {
            scrollTop = 0;
        }

        imageRef.current.scrollTop = scrollTop;
        imageRef.current.scrollLeft = (point_ratio.x - rtCenterW) * imageRef.current.scrollWidth;
    };

    const setToolEventHandler = (tool, fCanvas) => {
        try {
            eventOff(fCanvas);

            if (tool.mode !== types.TEXT_TOOL) {
                fCanvas.discardActiveObject();
            }

            if (tool.mode === types.WAND_TOOL) {
                fCanvas.defaultCursor = 'crosshair';
                fCanvas.selection = false;
                fCanvas.on('mouse:up', handleLaserEnd);
                fCanvas.on('mouse:down', handleLaserStart);
                fCanvas.on('mouse:move', handleLaser);
            } else {
                fCanvas.on('object:added', handleAddedObject);
                fCanvas.on('object:removed', handleRemoveObject);
            }

            if (tool.mode === types.HAND_TOOL) {
                fCanvas.discardActiveObject();
                document.getElementById(`scroll-${content.id}`).style.zIndex =
                    toolbar.mode === types.HAND_TOOL ? 2 : 0;
                document.getElementById(`scroll-${content.id}`).onmousedown = mouseDownHandler;
                document.getElementById(`scroll-${content.id}`).ontouchstart = mouseDownHandler;
            }

            if (tool.mode === types.PEN_TOOL) {
                fCanvas.isDrawingMode = true;
                fCanvas.freeDrawingBrush = new fabric.PencilBrush(fCanvas);
                let brush = fCanvas.freeDrawingBrush;
                brush.color = tool.option.color.colorCode;
                brush.width = tool.option.weight * 4 + 5;
            }

            if (tool.mode === types.HIGHLIGHT_TOOL) {
                fCanvas.isDrawingMode = true;
                fCanvas.freeDrawingBrush = new fabric.PencilBrush(fCanvas);
                let brush = fCanvas.freeDrawingBrush;
                brush.color = tool.option.color.colorACode;
                brush.width = tool.option.weight * 4 + 15;
            }

            if (tool.mode === types.TEXT_TOOL) {
                fCanvas.off('object:added');
                fCanvas.off('object:removed');
                fCanvas.getObjects().forEach(function (o) {
                    if (o.type === types.TEXT_TOOL) {
                        o.set({
                            defaultCursor: 'move',
                            selectable: true,
                        });
                        fCanvas.renderAll(fCanvas);
                    }
                });
                fCanvas.on('mouse:up', handleAddText);
            }

            if (tool.mode === types.ERASER_TOOL) {
                fCanvas.freeDrawingBrush = new fabric.EraserBrush(fCanvas);
                fCanvas.freeDrawingBrush.width = 5;
                fCanvas.isDrawingMode = true;
                fCanvas.freeDrawingBrush.globalCompositeOperation = 'destination-out';
                fCanvas.on('erasing:end', ({ targets, drawables }) => {
                    let removeMarkupIds = [];
                    for (const obj of targets) {
                        fCanvas.remove(obj);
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
    };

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

    //object 등록 event
    const handleAddedObject = e => {
        if (toolbar.mode === types.TEXT_TOOL) return;

        e.target.set({
            id: uuid_v4(),
            type: toolbar.mode,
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
            content_id: content.id,
            id: target.id,
            mode: toolbar.mode,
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
        handleRemoveObject({ target: target });
    }

    const handleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            content_id: content.id,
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
                content_id: content.id,
                id: e.target.id,
                mode: toolbar.mode,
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
                content_id: content.id,
                id: e.target.id,
                mode: toolbar.mode,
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

            if (laser.current.length >= 2) {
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

        const x = event.absolutePointer.x / originImage.current.width;
        const y = event.absolutePointer.y / originImage.current.height;

        drawLaserStart(x, y);

        startLaserBufferSender(content.id, types.POINTING_TOOL);
    };

    const handleLaser = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        if (!isDrag) return;

        const x = event.absolutePointer.x / originImage.current.width;
        const y = event.absolutePointer.y / originImage.current.height;

        renderingManager({ data: [[x, y]] });

        setLaserBufferData([x, y]);
    };

    const handleLaserEnd = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        isDrag = false;

        drawLaserEnd();

        quitLaserBufferSender();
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
            handleTextTransform(event);
            handleObjectTransform(event);
            return;
        }
        let target = new fabric.IText('', {
            id: uuid_v4(),
            type: toolbar.mode,
            selectable: true,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            left: event.absolutePointer.x,
            top: event.absolutePointer.y,
            fill: toolbar.option.color.colorCode,
            type: toolbar.mode,
            borderColor: '#ffffff',
            textAlign: toolbar.option.align,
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
                    content_id: content.id,
                    id: target.id,
                    mode: toolbar.mode,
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

        if (isControl && toolbar.mode === types.TEXT_TOOL) {
            object.set('selectable', true);
            renderObjectConrol(object);
            canvas.setActiveObject(object);
            canvas.renderAll();
        } else {
            canvas.renderAll();
        }
    };

    const removeObject = id => {
        fabricObject.getObjects().forEach(function (o) {
            if (o.temporary !== false && o.id === id) {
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
            for (let element of targetArray) {
                let event = types.MARKUP_LINE;
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                addMarkup(event, element);
                addObject(fabricObject, element);
            }
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            for (let element of removeArray) {
                removeMarkup(types.MARKUP_REMOVE, {
                    ...element,
                    mode: types.ERASER_TOOL,
                });
                removeObject(element.id);
            }
        } else if (sourceArray.length === targetArray.length) {
            for (let element of targetArray) {
                let event = types.MARKUP_LINE;
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                updateMarkup(event, element);
                addObject(fabricObject, element);
            }
        }
        fabricObject.on('object:added', handleAddedObject);
        fabricObject.on('object:removed', handleRemoveObject);
        fabricObject.renderAll();
    };

    const handleUndo = () => {
        dispatch(ActionCreators.undo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const PastMarkups = contentMarkups.past[contentMarkups.past.length - 1].content_markups;
        objectCompareProcess(PresentMarkups, PastMarkups, types.UNDO_TOOL);
        fabricObject.discardActiveObject();
    };

    const handleRedo = () => {
        dispatch(ActionCreators.redo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const FutureMarkups = contentMarkups.future[0].content_markups;
        objectCompareProcess(PresentMarkups, FutureMarkups, types.REDO_TOOL);
    };

    const handleReset = () => {
        cleanObject();
        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());
        clearMarkups(types.MARKUP_REMOVE_ALL, {
            content_id: content.id,
            id: null,
            mode: types.CLEAN_TOOL,
            attribute: null,
            data: null,
        });
    };
    /** End undo, redo, clean */

    const handleNotificationStatus = isOpen => {
        setNotification({
            ...notification,
            open: isOpen,
        });
    };

    //zoom option 변경
    const handleZoom = zoom => {
        let control_data = {
            content_id: content.id,
            mode: types.ZOOM_TOOL,
            data: { ratio: (zoom * 0.01) / stdRatio },
        };

        addControl(types.ZOOM, control_data);

        if (isControl || (!isControl && !isFollow)) {
            changeZoom(fabricObject, zoom);
        }
    };

    const changeZoom = (canvas, result) => {
        try {
            let width = originImage.current.width * result * 0.01;
            let height = originImage.current.height * result * 0.01;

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
                result * 0.01,
            );
            canvas.renderAll();

            setScrollInfo({
                width: width,
                height: height,
            });

            let transform = '';
            if (
                document.getElementsByClassName('ContentsScreen')[0] &&
                document.getElementsByClassName('ContentsScreen')[0].clientWidth <= width
            ) {
                scrollRef.current.style.left = '0px';
                imageRef.current.style.alignItem = 'flex-start';
            }

            if (
                document.getElementsByClassName('ContentsScreen')[0] &&
                document.getElementsByClassName('ContentsScreen')[0].clientWidth > width
            ) {
                scrollRef.current.style.left = '50%';
                transform += 'translateX(-50%) ';
                imageRef.current.style.alignItem = 'center';
            }

            if (
                document.getElementsByClassName('ContentsScreen')[0] &&
                document.getElementsByClassName('ContentsScreen')[0].clientHeight <= height
            ) {
                scrollRef.current.style.top = '0px';
                imageRef.current.style.justifyContent = 'flex-start';
            }

            if (
                document.getElementsByClassName('ContentsScreen')[0] &&
                document.getElementsByClassName('ContentsScreen')[0].clientHeight > height
            ) {
                scrollRef.current.style.top = '50%';
                transform += 'translateY(-50%)';
                imageRef.current.style.justifyContent = 'center';
            }

            scrollRef.current.style.transform = transform;

            imageRef.current.scrollLeft =
                imageRef.current.scrollLeft +
                (width - originImage.current.width * (zoom.current * 0.01)) / 2;

            imageRef.current.scrollTop =
                imageRef.current.scrollTop +
                (height - originImage.current.height * (zoom.current * 0.01)) / 2;

            zoom.current = result;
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
            content_id: content.id,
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
            <div className="ImageViewer" ref={imageRef} onScroll={handleScrollPage}>
                <div
                    className="ScrollFrame"
                    id={'ScrollFrame_' + content.id}
                    ref={scrollRef}
                    style={{
                        width: scrollInfo.width,
                        height: scrollInfo.height,
                        zIndex: toolbar.mode === types.HAND_TOOL ? 2 : 0,
                    }}
                    onMouseDown={mouseDownHandler}
                    onTouchStart={mouseDownHandler}
                ></div>
                {Object.keys(toolbar).length !== 0 && isControl && (
                    <div className="BottomFrame">
                        <ToolBar
                            toolType={content.info.type}
                            content={content}
                            zoom={zoom.current}
                            onZoom={handleZoom}
                            onUndo={handleUndo}
                            onRedo={handleRedo}
                            onReset={handleReset}
                        />
                    </div>
                )}
            </div>
            {!isControl && (
                <button
                    className="FollowButton"
                    onClick={() => {
                        setIsFollow(!isFollow);
                    }}
                >
                    {isFollow ? <UnFollowIcon /> : <FollowIcon />}
                </button>
            )}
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
