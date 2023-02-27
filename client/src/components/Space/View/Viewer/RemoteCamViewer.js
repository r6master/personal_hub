import * as React from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import ToolBar from '../ToolBar/ToolBar';
import { ActionCreators } from 'redux-undo';
import { fabric } from 'fabric';
import { v4 as uuid_v4 } from 'uuid';
import {
    addContentMarkUps,
    resetContentMarkUps,
    removeContentMarkUps,
    setSpaceToolBarOption,
    updateSpaceContentMarkup,
    removeSpaceContentMarkup,
    resetSpaceContentMarkup,
    setContentMarkUp,
    updateSpaceContentControl,
    updateSpaceContent,
} from '../../../../actions';
import {
    colorCodeToColor,
    colorTypeToColor,
    pathToCoordinateRatio,
    coordinateToPathRatio,
    coordinateToPath,
} from '../../../../utils/convertDrawValue';
import {
    addMarkup,
    removeMarkup,
    clear2DMarkups,
    updateMarkup,
    send3dMarkup,
    addControl,
} from '../../socket';
import NoteIcon from '../../../Common/Icon/Note';
fabric.Object.prototype.objectCaching = false;
const RemoveCamViewer = props => {
    const { isControl, width, height } = props;
    const touchRef = React.useRef(null);
    const contents = useSelector(state => state.spaces.space.contents);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const contentControl = useSelector(state => state.content_control);
    const contentMarkup = useSelector(state => state.content_markup);
    const contentMarkups = useSelector(state => state.content_markups);
    const [isDragMove, setIsDragMove] = React.useState(false);
    const currentContent = React.useRef({});
    const [zoom, setZoom] = React.useState(100);
    const [notification, setNotification] = React.useState({
        values: '',
        isOpen: false,
    });
    const [isPenDrawMode, setIsPenDrawMode] = React.useState(false);
    const [tempPoints, setTempPoints] = React.useState(null);
    const [isPlay, setIsPlay] = React.useState(null);
    const dispatch = useDispatch();
    const [fabricObject, setFabricObject] = React.useState(null);
    const [screen, setScreen] = React.useState({
        width: 0,
        height: 0,
    });
    let isDrag = false;

    const handleResize = () => {
        setScreen({
            width:
                document.getElementById('video_' + currentContent.current.user_id) &&
                document.getElementById('video_' + currentContent.current.user_id).clientWidth,
            height:
                document.getElementById('video_' + currentContent.current.user_id) &&
                document.getElementById('video_' + currentContent.current.user_id).clientHeight,
        });
    };

    React.useEffect(() => {
        if (!currentContent.current.activate && fabricObject && fabricObject.getContext()) {
            fabricObject.setWidth(1);
            fabricObject.setHeight(1);
            fabricObject.getContext().clearRect(0, 0, 1, 1);
        }

        const content = contents.find(element => element.activate);
        currentContent.current = content;
    }, [contents]);

    React.useEffect(() => {
        if (currentContent.current.activate === false) return;
        const ratio = getRatio(
            currentContent.current.option.width,
            currentContent.current.option.height,
            screen.width,
            screen.height,
        );

        dispatch(
            updateSpaceContent({
                ...currentContent.current,
                width: currentContent.current.option.width * ratio,
                height: currentContent.current.option.height * ratio,
            }),
        );
    }, [screen]);

    React.useEffect(() => {
        if (currentContent.current.activate === false) return;

        const ratio = getRatio(
            currentContent.current.option.width,
            currentContent.current.option.height,
            width,
            height,
        );

        dispatch(
            updateSpaceContent({
                ...currentContent.current,
                width: currentContent.current.option.width * ratio,
                height: currentContent.current.option.height * ratio,
            }),
        );
    }, [width, height]);

    // markup 동기화 logic
    React.useEffect(() => {
        if (fabricObject === null) return;
        if (contentMarkup.content_markup.content_id !== currentContent.current.id) return;
        fabricObject.off('object:added');
        fabricObject.off('object:removed');

        if (contentMarkup.content_markup.mode === types.POINTING_TOOL) {
            switch (contentMarkup.content_markup.data.event) {
                case 'StartMove':
                    drawLaserStart(
                        contentMarkup.content_markup.data.point.x * currentContent.current.width,
                        contentMarkup.content_markup.data.point.y * currentContent.current.height,
                    );
                    break;

                case 'Moving':
                    drawLaser(
                        contentMarkup.content_markup.data.point.x * currentContent.current.width,
                        contentMarkup.content_markup.data.point.y * currentContent.current.height,
                    );
                    break;

                case 'MoveDone':
                    drawLaserEnd(
                        contentMarkup.content_markup.data.point.x * currentContent.current.width,
                        contentMarkup.content_markup.data.point.y * currentContent.current.height,
                    );
                    break;
            }
            return;
        }

        if (
            contentMarkup.content_markup.mode === types.PEN_TOOL ||
            contentMarkup.content_markup.mode === types.HIGHLIGHT_TOOL ||
            contentMarkup.content_markup.mode === types.STAMP_TOOL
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

    // control 동기화 logic
    React.useEffect(() => {
        if (contentControl.control.content_id !== currentContent.current.id) return;

        if (contentControl.control.mode === types.ZOOM_TOOL) {
            const zoom = (Math.round(contentControl.control.data.ratio * 100) / 100) * 100;
            setZoom(zoom);
            changeZoom(fabricObject, zoom);
            dispatch(updateSpaceContentControl(contentControl.control));
        }

        if (
            contentControl.control.mode === types.PLAY_TOOL ||
            contentControl.control.mode === types.ACK_PLAY
        ) {
            setIsPlay(contentControl.control.data.isPlay);
            dispatch(
                updateSpaceContentControl({ ...contentControl.control, mode: types.PLAY_TOOL }),
            );
        }
    }, [contentControl]);

    React.useEffect(() => {
        if (!currentContent.current.width || !currentContent.current.height) return;
        if (currentContent.current.activate) {
            init2DMode();
            window.addEventListener('resize', handleResize);
        } else {
            setIsPlay(() => true);
            window.removeEventListener('resize', handleResize);
        }
    }, [
        currentContent.current && currentContent.current.activate,
        currentContent.current && currentContent.current.width,
        currentContent.current && currentContent.current.height,
        isControl,
        width,
        height,
    ]);

    React.useEffect(() => {
        if (!isPlay) {
            initFabric();
        }
    }, [currentContent.current.width, currentContent.current.height]);

    React.useEffect(() => {
        if (fabricObject === null) return;
        if (isControl) {
            if (!isPlay) {
                dispatch(
                    setSpaceToolBarOption({
                        type: 'mode',
                        mode: types.PEN_TOOL,
                        option: {
                            weight: types.SIZE_MIDDLE,
                            color: types.MARK_UP_COLOR_GREEN,
                            plane_mode: types.BY_SURFACE,
                        },
                    }),
                );
            }
        } else {
            eventOff();
            fabricObject.discardActiveObject();
        }
    }, [fabricObject, isControl]);

    React.useEffect(() => {
        if (!isPlay) {
            initFabric();
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: types.PEN_TOOL,
                    option: {
                        weight: types.SIZE_MIDDLE,
                        color: types.MARK_UP_COLOR_GREEN,
                        plane_mode: types.BY_SURFACE,
                    },
                }),
            );
        } else {
            if (document.getElementById('remote-cam-' + currentContent.current.id)) {
                document.getElementById('remote-cam-' + currentContent.current.id).remove();

                if (!isPlay === false) handleReset();
            }
            handleZoom(100);
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: types.WAND_TOOL,
                    option: null,
                }),
            );
        }
    }, [isPlay]);

    //화면 load시 tool 세팅
    React.useEffect(() => {
        if (toolBarOption === {} || !isPlay) return;
        send3dMarkup(currentContent.current.user_id, types.MARKUP_LASER, {
            ...toolBarOption,
            content_id: currentContent.current.id,
        });
    }, [webRTCOption]);

    React.useEffect(() => {
        if (toolBarOption === {} || !isControl) return;
        if (!isPlay) {
            if (fabricObject === null || !isControl) return;
            eventOff();
            if (toolBarOption.mode === types.WAND_TOOL) {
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

            if (toolBarOption.mode === types.ERASER_TOOL) {
                fabricObject.freeDrawingBrush = new fabric.EraserBrush(fabricObject);
                fabricObject.freeDrawingBrush.width = 5;
                fabricObject.freeDrawingBrush.color = 'white';
                fabricObject.isDrawingMode = true;
                fabricObject.on('erasing:end', ({ targets, drawables }) => {
                    let removeMarkupIds = [];
                    for(const obj of targets){
                        fabricObject.remove(obj);
                        removeMarkupIds.push(obj.id)
                    }
                    dispatch(removeContentMarkUps(removeMarkupIds));
                });
            }

            if (toolBarOption.mode === types.STAMP_TOOL) {
                fabricObject.on('mouse:up', handleAddStamp);
            }
        } else {
            if (toolBarOption.mode === types.WAND_TOOL) {
                const data = {
                    content_id: currentContent.current.id,
                    id: null,
                    mode: toolBarOption.mode,
                    attribute: toolBarOption.option,
                    data: null,
                };
                send3dMarkup(currentContent.current.user_id, types.MARKUP_LASER, data);
            } else if (toolBarOption.mode === types.TEXT_TOOL) {
                const data = {
                    content_id: currentContent.current.id,
                    mode: toolBarOption.mode,
                    attribute: {
                        align: toolBarOption.option.align,
                        color: toolBarOption.option.color.type,
                    },
                    data: {
                        text: toolBarOption.option.text,
                    },
                };
                send3dMarkup(currentContent.current.user_id, types.MARKUP_TEXT, data);
            } else if (
                toolBarOption.mode === types.PEN_TOOL ||
                toolBarOption.mode === types.HIGHLIGHT_TOOL
            ) {
                const data = {
                    content_id: currentContent.current.id,
                    id: null,
                    mode: toolBarOption.mode,
                    attribute: {
                        ...toolBarOption.option,
                        color: toolBarOption.option.color.type,
                    },
                    data: null,
                };
                send3dMarkup(currentContent.current.user_id, types.D3_MARKUP_LINE, data);
            } else if (toolBarOption.mode === types.STAMP_TOOL) {
                const data = {
                    content_id: currentContent.current.id,
                    id: null,
                    mode: toolBarOption.mode,
                    attribute: toolBarOption.option,
                    data: null,
                };
                send3dMarkup(currentContent.current.user_id, types.D3_MARKUP_STAMP, data);
            } else if (toolBarOption.mode === types.ERASER_TOOL) {
                const data = {
                    content_id: currentContent.current.id,
                    id: null,
                    mode: toolBarOption.mode,
                    attribute: toolBarOption.option,
                    data: null,
                };
                send3dMarkup(currentContent.current.user_id, types.MARKUP_3D_REMOVE, data);
            }
        }
    }, [toolBarOption]);

    const getRatio = (width, height, viewWidth, viewHeight) => {
        let ratio = 1;

        let widthRatio = viewWidth / width;
        if (height * ratio > viewHeight) {
            widthRatio = viewHeight / height;
        }

        let heightRatio = viewHeight / height;
        if (width * ratio > viewWidth) {
            heightRatio = viewWidth / width;
        }

        ratio = widthRatio < heightRatio ? widthRatio : heightRatio;

        return ratio;
    };

    const init2DMode = () => {
        if (currentContent.current.controls) {
            let control_play =
                currentContent.current.controls !== null
                    ? currentContent.current.controls
                          .map(element => {
                              if (typeof element === 'object') return element;
                              return JSON.parse(element);
                          })
                          .find(element => {
                              if (element && element.mode === types.PLAY_TOOL) return element;
                          })
                    : [];

            setIsPlay(() => {
                return control_play && control_play.data ? control_play.data.isPlay : true;
            });
        } else {
            setIsPlay(() => {
                return true;
            });
        }
    };

    const handleReset = () => {
        eventOff();
        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());
    };

    const cleanObject = () => {
        try {
            fabricObject.getObjects().forEach(function (o) {
                fabricObject.remove(o);
            });
            fabricObject.renderAll();
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const initFabric = () => {
        if (!currentContent.current.width || !currentContent.current.height) return;

        if (document.getElementById('remote-cam-' + currentContent.current.id)) {
            document.getElementById('remote-cam-' + currentContent.current.id).remove();
        }

        let div = document.createElement('div');
        div.className = `remote-cam-canvas remote-cam-canvas-${currentContent.current.id}`;
        div.id = 'remote-cam-' + currentContent.current.id;
        touchRef.current.appendChild(div);
        const originCanvas = document.createElement('canvas');
        originCanvas.id = 'remote-cam-' + currentContent.current.id + '-canvas';
        div.appendChild(originCanvas);
        div.onclick = e => {
            e.stopPropagation();
        };

        const canvas = new fabric.Canvas(originCanvas.id, {
            width: currentContent.current.width,
            height: currentContent.current.height,
        });

        let saveRatio;
        if (currentContent.current.controls && currentContent.current.controls.length > 0) {
            for (let i = 0; i < currentContent.current.controls.length; i++) {
                const control =
                    typeof currentContent.current.controls[i] === 'string'
                        ? JSON.parse(currentContent.current.controls[i])
                        : currentContent.current.controls[i];

                if (control.mode === types.ZOOM_TOOL) {
                    saveRatio = control.data.ratio;
                }
            }
        }

        let markups = contents.find(element => element.id === currentContent.current.id).markups;
        if (markups && markups.length !== 0) {
            for (let i = 0; i < markups.length; i++) {
                dispatch(addContentMarkUps(markups[i]));
                addObject(canvas, markups[i]);
            }
            dispatch(ActionCreators.clearHistory());
        }

        canvas.zoomToPoint(
            {
                x: 0,
                y: 0,
            },
            1,
        );

        canvas.renderAll.bind(canvas);

        setFabricObject(canvas);

        if (saveRatio) {
            changeZoom(canvas, saveRatio * 100);
        }

        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.PEN_TOOL,
                option: {
                    weight: types.SIZE_MIDDLE,
                    color: types.MARK_UP_COLOR_GREEN,
                },
            }),
        );
    };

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

    const addObject = async (canvas, markup) => {
        if (!currentContent.current.width || !currentContent.current.height) return;
        let object = null;
        canvas.getObjects().forEach(function (o) {
            if (o === null) return;
            if (o.id === markup.id) {
                canvas.remove(o);
            }
        });

        if (object === null) {
            if (markup.mode === types.PEN_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(markup.data.points, currentContent.current.width, currentContent.current.height),
                    {
                        id: markup.id,
                        type: markup.mode,
                        strokeWidth: markup.attribute.weight * 4 + 5,
                        stroke: colorTypeToColor(markup.attribute.color).colorCode,
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        selectable: false,
                    },
                );
                canvas.add(object);
            }

            if (markup.mode === types.HIGHLIGHT_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(markup.data.points, currentContent.current.width, currentContent.current.height),
                    {
                        id: markup.id,
                        type: markup.mode,
                        strokeWidth: markup.attribute.weight * 4 + 15,
                        stroke: colorTypeToColor(markup.attribute.color).colorACode,
                        strokeLineCap: 'round',
                        strokeLineJoin: 'round',
                        fill: null,
                        selectable: false,
                    },
                );
                canvas.add(object);
            }

            if (markup.mode === types.STAMP_TOOL) {
                fabric.Image.fromURL(getIconPath(markup.attribute.stamp), function (oImg) {
                    canvas.off('object:added');
                    canvas.off('object:removed');
                    oImg.set('id', markup.id);
                    oImg.set('type', markup.mode);
                    oImg.set('selectable', false);
                    oImg.set('defaultCursor', 'default');
                    oImg.set('left', markup.data.point[0] * currentContent.current.width);
                    oImg.set('top', markup.data.point[1] * currentContent.current.height);
                    canvas.add(oImg);
                    canvas.renderAll();
                    canvas.on('object:added', handleAddedObject);
                    canvas.on('object:removed', hadleRemoveObject);
                });
            }
        }
        canvas.renderAll();
    };

    const handleZoom = zoom => {
        let result = Math.round(zoom);
        let control_data = {
            content_id: currentContent.current.id,
            mode: types.ZOOM_TOOL,
            data: { ratio: zoom * 0.01 },
        };

        addControl(types.ZOOM, control_data);

        setNotification({
            value: parseInt(result) + '%',
            isOpen: true,
        });

        setTimeout(() => {
            setNotification({
                value: parseInt(result) + '%',
                isOpen: false,
            });
        }, 500);
    };

    const getCoordinates = e => {
        let x = e.nativeEvent.offsetX / touchRef.current.offsetWidth;
        let y = e.nativeEvent.offsetY / touchRef.current.offsetHeight;
        return { x: x, y: y };
    };

    const convertArCamEvent = e => {
        let eventType = types.POINTING.find(element => element.type === e.type);
        let data = {
            content_id: currentContent.current.id,
            id: null,
            mode: 'pointing',
            attribute: null,
            data: {
                event: eventType.value,
                point: getCoordinates(e),
            },
        };
        send3dMarkup(currentContent.current.user_id, types.POINTING_TOOL, data);
        if (
            e.type !== 'mousedown' &&
            e.type !== 'mousemove' &&
            toolBarOption.mode !== types.WAND_TOOL
        ) {
            dispatch(
                setContentMarkUp({
                    option: toolBarOption,
                    pointing: data,
                }),
            );
        }
    };

    const handleMouseUp = e => {
        setIsDragMove(false);
        if (tempPoints !== null) {
            convertArCamEvent({ ...e, type: 'click' });
            if (toolBarOption.mode === types.PEN_TOOL) {
                setIsPenDrawMode(!isPenDrawMode);
            }
        } else {
            convertArCamEvent(e);
        }
    };

    const handleMouseDown = e => {
        setIsDragMove(true);
        setTempPoints(e);
    };

    const handleMouseMove = e => {
        if (tempPoints !== null) {
            setIsPenDrawMode(true);
            convertArCamEvent(tempPoints);
            setTempPoints(null);
        }
        convertArCamEvent(e);
    };

    const handleUndo = () => {
        dispatch(ActionCreators.undo());
        if (isPlay) {
            const data = {
                content_id: currentContent.current.id,
                id: null,
                mode: types.UNDO_TOOL,
                attribute: null,
                data: null,
            };
            send3dMarkup(currentContent.current.user_id, types.UNDO_TOOL, data);
        } else {
            const PresentMarkups = contentMarkups.present.content_markups;
            const PastMarkups = contentMarkups.past[contentMarkups.past.length - 1].content_markups;
            objectCompareProcess(PresentMarkups, PastMarkups, types.UNDO_TOOL);
            fabricObject.discardActiveObject();
        }
    };

    const handleRedo = () => {
        dispatch(ActionCreators.redo());
        if (isPlay) {
            const data = {
                content_id: currentContent.current.id,
                id: null,
                mode: types.REDO_TOOL,
                attribute: null,
                data: null,
            };
            send3dMarkup(currentContent.current.user_id, types.REDO_TOOL, data);
        } else {
            const PresentMarkups = contentMarkups.present.content_markups;
            const FutureMarkups = contentMarkups.future[0].content_markups;
            objectCompareProcess(PresentMarkups, FutureMarkups, types.REDO_TOOL);
            fabricObject.discardActiveObject();
        }
    };

    const handleClean = () => {
        if (isPlay) {
            const data = {
                content_id: currentContent.current.id,
                id: null,
                mode: types.CLEAN_TOOL,
                attribute: null,
                data: null,
            };
            send3dMarkup(currentContent.current.user_id, types.MARKUP_3D_REMOVE_ALL, data);
        } else {
            clear2DMarkups(types.MARKUP_REMOVE_ALL, {
                content_id: currentContent.current.id,
                id: null,
                mode: types.CLEAN_TOOL,
                attribute: null,
                data: null,
            });
            dispatch(resetContentMarkUps());
            dispatch(ActionCreators.clearHistory());
        }
    };

    const removeObject = id => {
        fabricObject.getObjects().forEach(function (o) {
            if (o.id === id) {
                fabricObject.remove(o);
                fabricObject.renderAll();
            }
        });
    };

    //object 등록 event
    const handleAddedObject = e => {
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
        let event = types.MARKUP_LINE;
        if (toolBarOption.mode === types.STAMP_TOOL) event = types.MARKUP_STAMP;
        addMarkup(event, markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    const eventConvertData = e => {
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
                    points: pathToCoordinateRatio(e.target.path, currentContent.current.width, currentContent.current.height),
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
                    points: pathToCoordinateRatio(e.target.path, currentContent.current.width, currentContent.current.height),
                },
            };
        }
        if (e.target.type === types.STAMP_TOOL) {
            result = {
                content_id: currentContent.current.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    stamp: toolBarOption.option.stamp,
                },
                data: {
                    point: [e.target.left / currentContent.current.width, e.target.top / currentContent.current.height],
                },
            };
        }
        return result;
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

    const drawLaserStart = (x, y) => {
        window.lastPoint = [];
        window.laser = [];
        window.laser.push(x);
        window.laser.push(y);
    };

    const drawLaser = (x, y) => {
        window.laser.push(x);
        window.laser.push(y);
        let arrPoint = [];
        window.lastPoint.forEach(element => {
            arrPoint.push(element);
        });
        window.laser.forEach(element => {
            arrPoint.push(element);
        });

        let path = null;
        path = new fabric.Path(coordinateToPath(arrPoint), {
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
    };

    const drawLaserEnd = () => {
        window.lastPoint = [];
        window.laser = [];
    };

    const handleLaserStart = event => {
        isDrag = true;

        let eventType = types.POINTING.find(element => element.type === 'mousedown');
        let data = {
            content_id: currentContent.current.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x / currentContent.current.width,
                    y: event.absolutePointer.y / currentContent.current.height,
                },
            },
        };
        addMarkup(types.MARKUP_LASER, data);
    };

    const handleLaser = event => {
        if (!isDrag) return;

        let eventType = types.POINTING.find(element => element.type === 'mousemove');
        let data = {
            content_id: currentContent.current.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x / currentContent.current.width,
                    y: event.absolutePointer.y / currentContent.current.height,
                },
            },
        };
        addMarkup(types.MARKUP_LASER, data);
    };

    const handleLaserEnd = event => {
        isDrag = false;

        let eventType = types.POINTING.find(element => element.type === 'mouseup');
        let data = {
            content_id: currentContent.current.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x / currentContent.current.width,
                    y: event.absolutePointer.y / currentContent.current.height,
                },
            },
        };
        addMarkup(types.MARKUP_LASER, data);
    };

    const getIconPath = type => {
        let icon = '';
        switch (type) {
            case types.MARK_UP_ARROW_DOWN:
                icon = '/icon/mark_up_arrow_down.svg';
                break;

            case types.MARK_UP_ARROW_UP:
                icon = '/icon/mark_up_arrow_up.svg';
                break;

            case types.MARK_UP_CAUTION:
                icon = '/icon/mark_up_caution.svg';
                break;

            default:
                break;
        }
        return icon;
    };

    const getIconPosition = (type, x, y, width, height) => {
        let result = {
            x: x,
            y: y,
        };
        switch (type) {
            case types.MARK_UP_ARROW_DOWN:
                result = {
                    x: x - width / 2,
                    y: y - height,
                };
                break;

            case types.MARK_UP_ARROW_UP:
                result = {
                    x: x - width / 2,
                    y: y,
                };
                break;

            case types.MARK_UP_CAUTION:
                result = {
                    x: x - width / 2,
                    y: y - height / 2,
                };
                break;

            default:
                break;
        }
        return result;
    };

    const handleAddStamp = event => {
        fabric.Image.fromURL(getIconPath(toolBarOption.option.stamp), function (oImg) {
            const position = getIconPosition(
                toolBarOption.option.stamp,
                event.absolutePointer.x,
                event.absolutePointer.y,
                oImg.getWidth(),
                oImg.getScaledHeight(),
            );
            oImg.set('id', uuid_v4());
            oImg.set('type', toolBarOption.mode);
            oImg.set('defaultCursor', 'default');
            oImg.set('selectable', false);
            oImg.set('left', position.x);
            oImg.set('top', position.y);
            fabricObject.add(oImg);
            fabricObject.renderAll();
        });
    };

    const objectCompareProcess = (sourceArray, targetArray, mode) => {
        fabricObject.off('object:added');
        fabricObject.off('object:removed');
        if (
            (sourceArray.length === 0 && sourceArray.length < targetArray.length) ||
            sourceArray.length < targetArray.length
        ) {
            targetArray.filter(element => {
                if (sourceArray.filter(item => item.id === element.id).length > 0) return;
                let event = types.MARKUP_LINE;
                if (element.mode === types.STAMP_TOOL) event = types.MARKUP_STAMP;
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
                if (element.mode === types.STAMP_TOOL) event = types.MARKUP_STAMP;
                updateMarkup(event, element);
                addObject(fabricObject, element);
            });
        }
        fabricObject.on('object:added', handleAddedObject);
        fabricObject.on('object:removed', hadleRemoveObject);
    };

    const changeZoom = (canvas, zoom) => {
        if (!canvas) return;
        setZoom(zoom);
        canvas.setWidth((currentContent.current.width + 10) * zoom * 0.01);
        canvas.setHeight((currentContent.current.height + 10) * zoom * 0.01);

        canvas.zoomToPoint(
            {
                x: 0,
                y: 0,
            },
            zoom * 0.01,
        );
        canvas.renderAll.bind(canvas);
    };

    return (
        <div className="RemoteViewer">
            {isControl &&
                (!isPlay ? (
                    <button
                        className="ButtonText ModeDone2DButton"
                        onClick={() => {
                            if (isControl) {
                                let control_data = {
                                    content_id: currentContent.current.id,
                                    mode: types.PLAY_TOOL,
                                    data: {
                                        isPlay: true,
                                    },
                                };

                                addControl(types.PLAY_TOOL, control_data);

                                clear2DMarkups(types.MARKUP_REMOVE_ALL, {
                                    content_id: currentContent.current.id,
                                    id: null,
                                    mode: types.CLEAN_TOOL,
                                    attribute: null,
                                    data: null,
                                });
                            }
                        }}
                    >
                        Done
                    </button>
                ) : (
                    <button
                        className="Mode2DButton"
                        onClick={() => {
                            if (isControl) {
                                let control_data = {
                                    content_id: currentContent.current.id,
                                    mode: types.PLAY_TOOL,
                                    data: {
                                        isPlay: false,
                                    },
                                };

                                addControl(types.PLAY_TOOL, control_data);
                            }
                        }}
                    >
                        <NoteIcon size={32} color="#FFFFFF" />
                    </button>
                ))}
            <div
                className="ContentTouchScreen"
                ref={touchRef}
                style={{ width: currentContent.current.width, height: currentContent.current.height }}
                onMouseMove={e => {
                    if (isControl && isPlay) isDragMove && handleMouseMove(e);
                }}
                onMouseUp={e => {
                    if (isControl && isPlay) handleMouseUp(e);
                }}
                onMouseDown={e => {
                    if (isControl && isPlay) handleMouseDown(e);
                }}
            ></div>

            {isControl && !isPlay && (
                <>
                    <div className="BottomFrame">
                        <ToolBar
                            toolType={types.AR_CAM_TOOL}
                            isPenDraw={isPenDrawMode}
                            content={currentContent.current}
                            onUndo={handleUndo}
                            onRedo={handleRedo}
                            onReset={handleClean}
                            is2DMode={!isPlay}
                            onZoom={handleZoom}
                            zoom={zoom}
                        />
                    </div>
                </>
            )}
        </div>
    );
};
export default RemoveCamViewer;
