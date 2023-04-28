import * as React from 'react';
import axios from 'axios';
import '../../Style/Spaces.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import ToolBar from '../ToolBar/ToolBar';
import { formatTimeYYMMDDHHmmss } from '../../../../utils/formatTime';
import { v4 as uuid_v4 } from 'uuid';
import {
    notifyAddMarkup,
    notifyRemoveMarkup,
    notifyClearMarkups,
    notifyUpdateNavigation,
    notifyOpenContent,
} from '../../socket';
import {
    addContentMarkUps,
    updateContentMarkUps,
    resetContentMarkUps,
    removeContentMarkUps,
    setSpaceToolBar,
    updateSpaceTempNote,
    updateSpaceContentMarkup,
    removeSpaceContentMarkup,
    cleanSpaceContentMarkup,
    setSpaceContentControlZoom,
    setSpaceContentControlPan,
} from '../../../../actions';
import { ActionCreators } from 'redux-undo';
import {
    coordinateToPathRatio,
    pathToCoordinateRatio,
    colorCodeToColor,
    colorTypeToColor,
} from '../../../../utils/convertDrawValue';
import PageLoading from '../../../Common/ETC/PageLoading';
import { isMobile } from 'react-device-detect';
import html2canvas from 'html2canvas';
import { checkTokenExpire } from '../../../../utils/auth';
import { convertResizeThumbnail } from '../../../../utils/convertResizeThumbnail';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const ImageViewer = props => {
    const {
        content,
        isControl,
        isQuickCapture,
        setIsQuickCapture,
        currentUserID,
        isNoteCapture,
        setNotificationStatus,
        notificationStatus,
        splitScreenId,
        isActiveSplitContent,
    } = props;
    const dispatch = useDispatch();
    const contentMarkups = useSelector(state => state.content_markups);
    const toolbar = useSelector(state => state.space.toolbar);
    const space = useSelector(state => state.space.info);

    const isEventControl = React.useRef(false);
    const imageRef = React.useRef();
    const fabricObject = React.useRef();
    const originImage = React.useRef();
    const zoom = React.useRef(null);
    const [printZoom, setPrintZoom] = React.useState(0);
    const pan = React.useRef({
        x: 0,
        y: 0,
    });

    const [stdRatio, setStdRatio] = React.useState(1);
    const [isScroll, setIsScroll] = React.useState(true);
    const [isLoading, setIsLoading] = React.useState(false);
    const [targetText, setTargetText] = React.useState(null);
    const [textSubToolOption, setTextSubToolOption] = React.useState({
        isView: false,
        object: null,
    });
    const [activeFabricObject, setActiveFabricObject] = React.useState(null);
    let isDrag = false;
    let isRendering = React.useRef(false);
    const bufferSendRate = 500; //0.5sec
    const laserBuffer = React.useRef({});
    const laser = React.useRef([]);
    const lastPoint = React.useRef([]);

    //image가 열렸을 때 initialize image
    React.useEffect(() => {
        //1.page scroll 생성 및 총 page 정보 가져오기
        initFabric();
        isEventControl.current = isControl;
        return () => {
            clearIntervals();
        };
    }, [imageRef.current]);
    // }, [imageRef.current]);

    // viewer의 크기가 변하면 컨텐츠 위치 재조정
    React.useEffect(() => {
        const observer = new ResizeObserver(() => {
            resizePosition();
        });

        if (imageRef.current) {
            observer.observe(imageRef.current);
        }

        return () => {
            if (imageRef.current) {
                observer.unobserve(imageRef.current);
            }
        };
    }, []);

    React.useEffect(() => {
        isEventControl.current = isControl;
        if (fabricObject && fabricObject.current) fabricObject.current.discardActiveObject();
        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());
    }, [isControl]);

    React.useEffect(() => {
        if (textSubToolOption === null || textSubToolOption.object === null || activeFabricObject)
            return;
        try {
            if (toolbar.mode === types.TEXT_TOOL) {
                if (
                    textSubToolOption.object.fill !== toolbar.option.color.colorCode ||
                    textSubToolOption.object.textAlign !== toolbar.option.align
                ) {
                    textSubToolOption.object.set({
                        fill: toolbar.option.color.colorCode,
                        textAlign: toolbar.option.align,
                    });
                    fabricObject.current.renderAll();
                    handleObjectTransform({ target: textSubToolOption.object });
                }
            }
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [toolbar.option]);

    //control 동기화
    React.useEffect(() => {
        if (!content.isFollow || isControl || !fabricObject.current || !originImage.current) return;
        console.log(
            'img',
            content.info.title,
            '\n isFollow:',
            content.isFollow,
            '\n isControl:',
            isControl,
        );

        if (zoom.current !== content.control.zoom) {
            changeZoom(fabricObject.current, content.control.zoom * stdRatio);
        }
    }, [content.control.zoom]);

    React.useEffect(() => {
        if (!content.isFollow || isControl || !fabricObject.current || !originImage.current) return;
        if (pan.current.x !== content.control.pan.x || pan.current.y !== content.control.pan.y) {
            syncPan(content.control.pan, zoom.current * 0.01);
            pan.current = content.control.pan;
        }
    }, [content.control.pan]);

    //image가 activate 되었을때
    React.useEffect(() => {
        if (!fabricObject.current || !originImage.current || !toolbar.mode) return;

        if (content.isActivated) {
            if (isControl) {
                //1. default toolbar 설정
                dispatch(
                    setSpaceToolBar({
                        mode: types.WAND_TOOL,
                        option: null,
                    }),
                );
            }

            if (content.control.zoom) {
                zoom.current = content.control.zoom
                    ? content.control.zoom * stdRatio
                    : stdRatio * 100;
                setPrintZoom(zoom.current);
                changeZoom(fabricObject.current, zoom.current);
            }

            if (content.control.pan) {
                pan.current = content.control.pan;
                syncPan(pan.current, zoom.current * 0.01);
            }

            syncMarkups(fabricObject.current);

            if (isControl) {
                setToolEventHandler({ mode: types.WAND_TOOL }, fabricObject.current);
            }
        } else {
            clearIntervals();
        }
    }, [content.isActivated]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
        if (!fabricObject.current || !toolbar.mode) return;
        //1.event handler
        setToolEventHandler(toolbar, fabricObject.current);
    }, [toolbar]);

    //markup 변경이 일어났을때
    React.useEffect(() => {
        if (isControl || !fabricObject.current || !content.markups || !originImage.current) return;
        fabricObject.current.off('object:added');
        fabricObject.current.off('object:removed');

        if (content.markups.length === 0) {
            cleanObject();
        } else {
            const markups = fabricObject.current
                .getObjects()
                .filter(element => element.temporary !== false);

            for (let markup of markups) {
                let data = content.markups.find(element => element.id === markup.id);
                if (!data) {
                    removeObject(markup.id);
                }
            }

            for (let markup of content.markups) {
                addObject(fabricObject.current, markup);
            }
        }

        fabricObject.current.on('object:added', handleAddedObject);
        fabricObject.current.on('object:removed', handleRemoveObject);
    }, [content.markups]);

    React.useEffect(() => {
        if (!fabricObject.current) return;
        if (isControl) {
            setToolEventHandler({ mode: types.WAND_TOOL }, fabricObject.current);
            dispatch(
                setSpaceToolBar({
                    mode: types.WAND_TOOL,
                    option: null,
                }),
            );
        } else {
            eventOff();
        }
    }, [isControl]);

    //laser 변경이 일어났을때
    React.useEffect(() => {
        if (isControl || !content.tempData || !content.tempData.laser) return;
        lastPoint.current = [];
        drawLaser(content.tempData.laser.data);
    }, [content.tempData && content.tempData.laser]);

    React.useEffect(() => {
        if (content.isActivated && (isQuickCapture || isNoteCapture)) {
            html2canvas(imageRef.current).then(function (canvas) {
                canvas.toBlob(async function (blob) {
                    const date = new Date();

                    const result = await handleUploadContent({
                        title: `qc-${content.info.title}-${formatTimeYYMMDDHHmmss(date)}`,
                        size: blob.size,
                        blob: blob,
                    });
                    if (result.success) {
                        if (isQuickCapture) {
                            notifyOpenContent(result.contentId);
                            setIsQuickCapture(false);
                            setNotificationStatus({
                                ...notificationStatus,
                                open: true,
                                success: true,
                                successText: 'Capture completed!',
                                progress: 100,
                            });
                        }

                        if (isNoteCapture) {
                            dispatch(
                                updateSpaceTempNote({
                                    contentId: content.info.id,
                                    imageContentId: result.imageContentId,
                                    url: result.url,
                                }),
                            );
                            setNotificationStatus({
                                ...notificationStatus,
                                open: true,
                                success: true,
                                successText: 'Uploaded!',
                                progress: 100,
                            });
                        }
                    } else {
                        let content = '';
                        if (isQuickCapture) content = 'Quick Capture';
                        if (isNoteCapture) content = 'Note';
                        setNotificationStatus({
                            ...notificationStatus,
                            open: true,
                            text: `${content} could not be added`,
                            success: false,
                        });
                    }
                });
            });
        }
    }, [isQuickCapture, isNoteCapture]);

    // fabric canvas render
    const initFabric = async () => {
        if (!imageRef || !imageRef.current) return;
        setIsLoading(true);
        if (document.getElementById('image-' + content.info.id)) {
            document.getElementById('image-' + content.info.id).remove();
        }

        let scrollDiv = document.createElement('div');
        scrollDiv.className = `ScrollFrame`;
        scrollDiv.id = `scroll-${content.info.id}`;
        imageRef.current.appendChild(scrollDiv);

        let div = document.createElement('div');
        div.className = `image-canvas`;
        div.id = 'image-' + content.info.id;
        imageRef.current.appendChild(div);

        const originCanvas = document.createElement('canvas');
        originCanvas.id = 'image-' + content.info.id + '-canvas';
        div.appendChild(originCanvas);

        const canvas = new fabric.Canvas(originCanvas.id);
        fabricObject.current = canvas;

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
                let width = !splitScreenId
                    ? document.getElementsByClassName('ContentsScreen')[0] &&
                      document.getElementsByClassName('ContentsScreen')[0].clientWidth
                    : document.getElementById(`${splitScreenId}`) &&
                      document.getElementById(`${splitScreenId}`).clientWidth;

                let height = !splitScreenId
                    ? document.getElementsByClassName('ContentsScreen')[0] &&
                      document.getElementsByClassName('ContentsScreen')[0].clientWidth
                    : document.getElementById(`${splitScreenId}`) &&
                      document.getElementById(`${splitScreenId}`).clientHeight;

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

                setStdRatio(ratio);

                originImage.current = {
                    width: image.width,
                    height: image.height,
                };

                canvas.setWidth(image.width * ratio);
                canvas.setHeight(image.height * ratio);
                canvas.add(image);

                if (content.control.zoom) {
                    ratio = ratio * (content.control.zoom * 0.01);
                }

                scrollDiv.style.width = image.width * ratio + 'px';
                scrollDiv.style.height = image.height * ratio + 'px';
                scrollDiv.style.zIndex = 0;
                zoom.current = ratio * 100;
                setPrintZoom(zoom.current);

                canvas.on('object:added', handleAddedObject);
                canvas.on('object:removed', handleRemoveObject);
                canvas.renderAll();

                changeZoom(canvas, zoom.current);
                if (content.control.pan) {
                    syncPan(content.control.pan, zoom.current * 0.01);
                }
                syncMarkups(canvas);

                if (isControl) {
                    dispatch(
                        setSpaceToolBar({
                            mode: types.WAND_TOOL,
                            option: null,
                        }),
                    );
                    setToolEventHandler({ mode: types.WAND_TOOL }, canvas);
                }

                setIsLoading(false);
            },
            { crossOrigin: 'anonymous' },
        );
        canvas.renderAll();
    };

    function clearIntervals() {
        if (laserBuffer.current.sendIntervalObject) {
            clearInterval(laserBuffer.current.sendIntervalObject);
            laserBuffer.current.sendIntervalObject = null;
        }
    }

    const syncMarkups = canvas => {
        canvas.off('object:added');
        canvas.off('object:removed');
        dispatch(resetContentMarkUps());
        if (content.markups && content.markups.length !== 0) {
            for (let element of content.markups) {
                dispatch(addContentMarkUps(element));
                addObject(canvas, element);
            }
        }
        dispatch(ActionCreators.clearHistory());
        canvas.on('object:added', handleAddedObject);
        canvas.on('object:removed', handleRemoveObject);
    };

    const syncPan = (point_ratio, ratio) => {
        if (
            !imageRef ||
            !imageRef.current ||
            imageRef.current.clientWidth === 0 ||
            imageRef.current.clientHeight === 0
        )
            return;
        const rtCenterW = imageRef.current.clientWidth / imageRef.current.scrollWidth / 2;
        const rtCenterH = imageRef.current.clientHeight / imageRef.current.scrollHeight / 2;

        imageRef.current.scrollTop = (point_ratio.y - rtCenterH) * imageRef.current.scrollHeight;
        imageRef.current.scrollLeft = (point_ratio.x - rtCenterW) * imageRef.current.scrollWidth;
    };

    const setToolEventHandler = (tool, fCanvas) => {
        try {
            if (!isControl) return;
            fCanvas.discardActiveObject();
            eventOff(fCanvas);
            document.getElementById(`scroll-${content.info.id}`).style.zIndex =
                toolbar.mode === types.HAND_TOOL ? 2 : 0;

            // if (tool.mode !== types.TEXT_TOOL) {
            //     fCanvas.discardActiveObject();
            // }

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
                document.getElementById(`scroll-${content.info.id}`).onmousedown = mouseDownHandler;
                document.getElementById(`scroll-${content.info.id}`).ontouchstart =
                    mouseDownHandler;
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
        if (object.data && !isRendering.current) {
            drawLaser(object.data);
        } else {
            console.log('currently something is rendering, skipping it');
        }
    };

    const initLaserBuffer = (contentID, mode) => {
        laserBuffer.current = {};

        //init
        laserBuffer.current.data = [];
        laserBuffer.current.lastPoint = null;

        //set additional info
        if (contentID && mode) {
            laserBuffer.current.content_id = contentID;
            laserBuffer.current.mode = mode;
        }
    };

    const setLaserBufferData = data => {
        if (data) {
            if (!laserBuffer.current.data) {
                laserBuffer.current.data = [];
            }

            laserBuffer.current.data.push(data);
        } else {
            laserBuffer.current.data = [];
        }
    };

    const sendLaserBuffer = () => {
        if (laserBuffer.current.data.length > 1) {
            const { lastPoint, sendIntervalObject, ...sendData } = laserBuffer.current;

            console.log(`${sendData.data.length} points sent`);

            //send data
            notifyAddMarkup(sendData);

            //clear sent window buffer
            setLaserBufferData();
        }
    };

    const startLaserBufferSender = (contentID, mode) => {
        laserBuffer.current.sendIntervalObject = null;
        initLaserBuffer(contentID, mode);

        //repeat interval init
        laserBuffer.current.sendIntervalObject = setInterval(() => {
            sendLaserBuffer();
        }, bufferSendRate);
    };

    const quitLaserBufferSender = () => {
        //send not sent data
        if (laserBuffer.current.sendIntervalObject && laserBuffer.current.data) {
            sendLaserBuffer();
        }
        clearInterval(laserBuffer.current.sendIntervalObject);
        laserBuffer.current.sendIntervalObject = null;

        initLaserBuffer();
        console.log('clear buffer');
    };

    const historyMarkups = () => {
        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());
        if (fabricObject.current !== null) fabricObject.current.discardActiveObject();
        delete window.laser;
        delete window.lastPoint;
    };

    //eventOff
    const eventOff = () => {
        if (!fabricObject.current) return;
        fabricObject.current.defaultCursor = 'default';
        fabricObject.current.off('mouse:up');
        fabricObject.current.off('mouse:down');
        fabricObject.current.off('mouse:move');
        fabricObject.current.off('erasing:end');
        fabricObject.current.off('object:added');
        fabricObject.current.off('object:removed');
        //fabricObject.current.off('touch:gesture')
        fabricObject.current.requestRenderAll();
        fabricObject.current.isDrawingMode = false;
        fabricObject.current.selection = false;
        fabricObject.current.getObjects().forEach(function (o) {
            o.set({
                defaultCursor: 'default',
                selectable: false,
            });
        });
    };

    //object 등록 event
    const handleAddedObject = e => {
        e.target.set({
            id: uuid_v4(),
            type: toolbar.mode,
            selectable: false,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            absolutePositioned: true,
        });

        fabricObject.current.renderAll();

        let markup_data = eventConvertData(e);
        dispatch(updateSpaceContentMarkup(markup_data));
        if (toolbar.mode === types.TEXT_TOOL) return;
        notifyAddMarkup(markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    /**local object add function */
    const handleObjectTransform = e => {
        let target = e.target;
        if (!target.text) return;

        let markup_data = {
            content_id: content.info.id,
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
        notifyAddMarkup({ ...markup_data, mode: target.type });
        dispatch(updateContentMarkUps(markup_data));
        dispatch(updateSpaceContentMarkup(markup_data));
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
        fabricObject.current.off('mouse:up');
        handleRemoveObject({ target: target });
        removeObject(target.id);
    }

    const handleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            content_id: content.info.id,
            id: e.target.id,
            mode: types.ERASER_TOOL,
            attribute: null,
            data: null,
        };
        dispatch(removeSpaceContentMarkup({ content_id: content.info.id, id: e.target.id }));
        notifyRemoveMarkup(markup_data);
    };

    const eventConvertData = e => {
        if (!colorCodeToColor(e.target.stroke) || !colorCodeToColor(e.target.stroke).type) return;
        let result = null;
        if (e.target.type === types.PEN_TOOL) {
            result = {
                content_id: content.info.id,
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
                content_id: content.info.id,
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
            if (!fabricObject.current) return;

            if (!laser.current) laser.current = [];

            laser.current = pathArray.flat();

            if (laser.current.length >= 2) {
                isRendering.current = true;
                fabricObject.current.off('object:added');
                fabricObject.current.off('object:removed');
                let arrPoint = lastPoint.current.concat(laser.current);
                // console.log('[Laser]' + arrPoint);

                let path = null;

                path = new fabric.Path(
                    coordinateToPathRatio(
                        arrPoint,
                        originImage.current.width,
                        originImage.current.height,
                    ),
                    {
                        id: uuid_v4(),
                        type: types.WAND_TOOL,
                        strokeWidth: 5,
                        stroke: 'red',
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        temporary: true,
                    },
                );
                fabricObject.current.add(path);
                path.animate('opacity', '0', {
                    duration: 200,
                    onChange: fabricObject.current.renderAll.bind(fabricObject.current),
                    onComplete: function () {
                        fabricObject.current.off('object:added');
                        fabricObject.current.off('object:removed');
                        if (path.temporary === true) fabricObject.current.remove(path);
                        fabricObject.current.on('object:added', handleAddedObject);
                        fabricObject.current.on('object:removed', handleRemoveObject);
                        isRendering.current = false;
                    },
                });
                fabricObject.current.renderAll();

                lastPoint.current = pathArray[pathArray.length - 1];

                laser.current = [];
                isRendering.current = false;
                fabricObject.current.on('object:added', handleAddedObject);
                fabricObject.current.on('object:removed', handleRemoveObject);
            }
        } catch (error) {
            isRendering.current = false;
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

        startLaserBufferSender(content.info.id, types.POINTING_TOOL);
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
        if (event.target && event.target.type !== 'text') return;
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
            borderColor: '#ffffff',
            textAlign: toolbar.option.align,
            editingBorderColor: '#ffffff',
            fontFamily: 'Noto Sans',
            lockScalingFlip: true,
            temporary: true,
        });

        renderObjectConrol(target);
        fabricObject.current.add(target);
        fabricObject.current.setActiveObject(target);
        target.enterEditing();
        setActiveFabricObject(fabricObject.current.getActiveObject());

        target.on('editing:exited', () => {
            if (target.text !== '' && target.text !== null) {
                let markup_data = {
                    content_id: content.info.id,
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

                if (isEventControl.current) {
                    notifyAddMarkup(markup_data);
                    dispatch(addContentMarkUps(markup_data));
                    dispatch(updateSpaceContentMarkup(markup_data));
                } else {
                    fabricObject.current.remove(target);
                }
            } else {
                fabricObject.current.remove(target);
            }
            fabricObject.current.renderAll();
            setActiveFabricObject(null);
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
                    fill: colorTypeToColor(markup.attribute.color)?.colorCode,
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

        if (toolbar.mode === types.TEXT_TOOL) {
            object.set('selectable', true);
            canvas.setActiveObject(object);
        }

        object.setCoords();

        object.set({
            scaleX: !markup.data.pt ? 1 : markup.data.pt / 40,
        });

        object.set({
            scaleY: !markup.data.pt ? 1 : markup.data.pt / 40,
        });

        if (isControl && toolbar.mode === types.TEXT_TOOL) {
            if (markup.mode !== types.TEXT_TOOL) return;
            object.set('selectable', true);
            renderObjectConrol(object);
            canvas.setActiveObject(object);
            canvas.renderAll();
        } else {
            canvas.renderAll();
        }
        canvas.discardActiveObject();
    };

    const removeObject = id => {
        fabricObject.current.getObjects().forEach(function (o) {
            if (o.temporary !== false && o.id === id) {
                fabricObject.current.remove(o);
                fabricObject.current.renderAll();
            }
        });
    };
    /** remote object control */

    /** undo, redo, clean */
    const cleanObject = () => {
        try {
            fabricObject.current.getObjects().forEach(function (o) {
                if (o.temporary === false) return;
                fabricObject.current.remove(o);
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const objectCompareProcess = (sourceArray, targetArray) => {
        fabricObject.current.off('object:added');
        fabricObject.current.off('object:removed');
        fabricObject.current.discardActiveObject();
        if (
            (sourceArray.length === 0 && sourceArray.length < targetArray.length) ||
            sourceArray.length < targetArray.length
        ) {
            for (let element of targetArray) {
                let event = types.MARKUP_LINE;
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                notifyAddMarkup(element);
                addObject(fabricObject.current, element);
                dispatch(updateSpaceContentMarkup(element));
            }
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            for (let element of removeArray) {
                notifyRemoveMarkup({
                    ...element,
                    mode: types.ERASER_TOOL,
                });
                removeObject(element.id);
                dispatch(removeSpaceContentMarkup({ content_id: content.info.id, id: element.id }));
            }
        } else if (sourceArray.length === targetArray.length) {
            for (let element of targetArray) {
                let event = types.MARKUP_LINE;
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                notifyAddMarkup(element);
                addObject(fabricObject.current, element);
                dispatch(updateSpaceContentMarkup(element));
            }
        }
        fabricObject.current.on('object:added', handleAddedObject);
        fabricObject.current.on('object:removed', handleRemoveObject);
        fabricObject.current.renderAll();
    };

    const handleUndo = () => {
        dispatch(ActionCreators.undo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const PastMarkups = contentMarkups.past[contentMarkups.past.length - 1].content_markups;
        objectCompareProcess(PresentMarkups, PastMarkups, types.UNDO_TOOL);
        fabricObject.current.discardActiveObject();
    };

    const handleRedo = () => {
        dispatch(ActionCreators.redo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const FutureMarkups = contentMarkups.future[0].content_markups;
        objectCompareProcess(PresentMarkups, FutureMarkups, types.REDO_TOOL);
    };

    const handleReset = () => {
        cleanObject();
        dispatch(cleanSpaceContentMarkup(content.info.id));
        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());
        notifyClearMarkups({
            content_id: content.info.id,
            id: null,
            mode: types.CLEAN_TOOL,
            attribute: null,
            data: null,
        });
    };
    /** End undo, redo, clean */

    //zoom option 변경
    const handleZoom = zoom => {
        let control_data = {
            content_id: content.info.id,
            mode: types.ZOOM_TOOL,
            data: { ratio: (zoom * 0.01) / stdRatio },
        };

        notifyUpdateNavigation(control_data);
        dispatch(
            setSpaceContentControlZoom(control_data.content_id, control_data.data.ratio * 100),
        );

        if (isControl || (!isControl && !content.isFollow)) {
            changeZoom(fabricObject.current, zoom);
        }
    };

    const changeZoom = (canvas, result) => {
        // console.log(canvas, result, '***');

        try {
            let width = originImage.current.width * result * 0.01;
            let height = originImage.current.height * result * 0.01;

            if (
                isMobile &&
                width * window.devicePixelRatio * height * window.devicePixelRatio >= 4098 * 4098
            ) {
                setNotificationStatus({
                    success: false,
                    open: true,
                    text: 'The maximum zoom size has been exceeded.',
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

            document.getElementById(`scroll-${content.info.id}`).style.width = width + 'px';
            document.getElementById(`scroll-${content.info.id}`).style.height = height + 'px';
            let transform = '';
            if (
                !splitScreenId
                    ? document.getElementsByClassName('ContentsScreen')[0] &&
                      document.getElementsByClassName('ContentsScreen')[0].clientWidth <= width
                    : document.getElementById(`${splitScreenId}`) &&
                      document.getElementById(`${splitScreenId}`).clientWidth <= width
            ) {
                document.getElementById(`scroll-${content.info.id}`).style.left = '0px';
                imageRef.current.style.justifyContent = 'flex-start';
            }

            if (
                !splitScreenId
                    ? document.getElementsByClassName('ContentsScreen')[0] &&
                      document.getElementsByClassName('ContentsScreen')[0].clientWidth > width
                    : document.getElementById(`${splitScreenId}`) &&
                      document.getElementById(`${splitScreenId}`).clientWidth > width
            ) {
                document.getElementById(`scroll-${content.info.id}`).style.left = '50%';
                transform += 'translateX(-50%) ';
                imageRef.current.style.justifyContent = 'center';
            }

            if (
                !splitScreenId
                    ? document.getElementsByClassName('ContentsScreen')[0] &&
                      document.getElementsByClassName('ContentsScreen')[0].clientWidth <= height
                    : document.getElementById(`${splitScreenId}`) &&
                      document.getElementById(`${splitScreenId}`).clientWidth <= height
            ) {
                document.getElementById(`scroll-${content.info.id}`).style.top = '0px';
                imageRef.current.style.alignItem = 'flex-start';
            }

            if (
                !splitScreenId
                    ? document.getElementsByClassName('ContentsScreen')[0] &&
                      document.getElementsByClassName('ContentsScreen')[0].clientWidth > height
                    : document.getElementById(`${splitScreenId}`) &&
                      document.getElementById(`${splitScreenId}`).clientWidth > height
            ) {
                document.getElementById(`scroll-${content.info.id}`).style.top = '50%';
                transform += 'translateY(-50%)';
                imageRef.current.style.alignItem = 'center';
            }

            document.getElementById(`scroll-${content.info.id}`).style.transform = transform;

            imageRef.current.scrollLeft =
                imageRef.current.scrollLeft +
                (width - originImage.current.width * (zoom.current * 0.01)) / 2;

            imageRef.current.scrollTop =
                imageRef.current.scrollTop +
                (height - originImage.current.height * (zoom.current * 0.01)) / 2;

            zoom.current = result;
            setPrintZoom(zoom.current);
        } catch (e) {
            console.log('[Error] ' + e.message);
        }
    };

    let pos = React.useRef({ top: 0, left: 0, x: 0, y: 0 });

    const mouseDownHandler = function (e) {
        document.getElementById(`scroll-${content.info.id}`).style.cursor = 'grabbing';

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
            content_id: content.info.id,
            mode: types.PAN_TOOL,
            data: {
                point_ratio: {
                    x: imageRef.current.scrollLeft / imageRef.current.scrollWidth + rtCenterW,
                    y: imageRef.current.scrollTop / imageRef.current.scrollHeight + rtCenterH,
                },
            },
        };
        notifyUpdateNavigation(control_data);
        dispatch(setSpaceContentControlPan(control_data.content_id, control_data.data.point_ratio));
    };

    const mouseUpHandler = function () {
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);
        document.removeEventListener('touchmove', mouseMoveHandler);
        document.removeEventListener('touchend', mouseUpHandler);

        document.getElementById(`scroll-${content.info.id}`).style.cursor = 'grab';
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

    const handleUploadContent = async values => {
        try {
            let axiosConfig = await checkTokenExpire();

            const DBrequest = await axios.post(
                '/api/resource',
                {
                    company_id: space.companyId,
                    privacy_level: space.privacyLevel,
                    size: values.size,
                    title: values.title,
                    type: types.QUICK_CAPTURE_TOOL,
                    updator_id: currentUserID,
                },
                await checkTokenExpire(),
            );

            const { is_success, result } = DBrequest.data;
            if (!is_success) {
                setNotificationStatus({
                    ...notificationStatus,
                    open: true,
                    text: 'Quick Capture could not be added',
                    success: false,
                });
                return;
            }

            let formData = new FormData();
            formData.append('file', values.blob);
            await convertResizeThumbnail(values.blob, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT).then(
                async data => {
                    formData.append('thumbnailFile', data.file);
                },
            );
            formData.append('id', result);
            formData.append('type', types.QUICK_CAPTURE_TOOL);

            if (axiosConfig) {
                let timestamp = null;
                axiosConfig.onUploadProgress = progressEvent => {
                    timestamp = !timestamp ? Date.now() : timestamp;
                    const timeElapsed = Date.now() - timestamp;
                    const uploadSpeed = (progressEvent.loaded / (timeElapsed / 1000)).toFixed(2);
                    let value = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setNotificationStatus({
                        success: undefined,
                        open: true,
                        text: 'Uploading',
                        progress: value,
                    });
                };
            }

            const FileRequest = await axios.post('/api/uploadfile', formData, axiosConfig);

            return {
                success: FileRequest.data.is_success,
                contentId: result,
                imageContentId: FileRequest.data.result.id,
                url: FileRequest.data.result.url,
            };
        } catch (e) {
            setNotificationStatus({
                ...notificationStatus,
                open: true,
                success: false,
                failText: `${e.message}`,
            });
        }
    };

    const resizePosition = () => {
        if (!document.getElementById(`scroll-${content.id}`) || !imageRef.current) return;
        let width = originImage.current?.width * zoom.current * 0.01;
        let height = originImage.current?.height * zoom.current * 0.01;
        let transform = '';
        if (
            document.getElementById(`imageViewer_${content.info.id}`) &&
            document.getElementById(`imageViewer_${content.info.id}`).clientWidth <= width
        ) {
            if (!imageRef.current || !imageRef.current.style) return;
            document.getElementById(`scroll-${content.info.id}`).style.left = '0px';
            imageRef.current.style.justifyContent = 'flex-start';
        }

        if (
            document.getElementById(`imageViewer_${content.info.id}`) &&
            document.getElementById(`imageViewer_${content.info.id}`).clientWidth > width
        ) {
            document.getElementById(`scroll-${content.info.id}`).style.left = '50%';
            transform += 'translateX(-50%) ';
            imageRef.current.style.justifyContent = 'center';
        }

        if (
            document.getElementById(`imageViewer_${content.info.id}`) &&
            document.getElementById(`imageViewer_${content.info.id}`).clientHeight <= height
        ) {
            document.getElementById(`scroll-${content.info.id}`).style.top = '0px';
            imageRef.current.style.alignItem = 'flex-start';
        }

        if (
            document.getElementById(`imageViewer_${content.info.id}`) &&
            document.getElementById(`imageViewer_${content.info.id}`).clientHeight > height
        ) {
            document.getElementById(`scroll-${content.info.id}`).style.top = '50%';
            transform += 'translateY(-50%)';
            imageRef.current.style.alignItem = 'center';
        }

        if (
            document.getElementById(`scroll-${content.info.id}`) &&
            document.getElementById(`scroll-${content.info.id}`).style
        )
            document.getElementById(`scroll-${content.info.id}`).style.transform = transform;
    };

    return (
        <>
            <div
                className="ImageViewer"
                id={`imageViewer_${content.info.id}`}
                ref={imageRef}
                onScroll={handleScrollPage}
                style={!isActiveSplitContent ? { overflow: 'hidden' } : null}
            >
                {Object.keys(toolbar).length !== 0 &&
                    !isNoteCapture &&
                    !isQuickCapture &&
                    isControl && (
                        <div className="BottomFrame">
                            <ToolBar
                                toolType={content.info.type}
                                content={content}
                                zoom={printZoom}
                                onZoom={handleZoom}
                                onUndo={handleUndo}
                                onRedo={handleRedo}
                                onReset={handleReset}
                                activeObject={activeFabricObject}
                            />
                        </div>
                    )}
            </div>
            {isLoading && <PageLoading />}
        </>
    );
};

export default ImageViewer;
