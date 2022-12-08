import * as React from 'react';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import { sendDataDataChannel } from '../../webrtcSocket';
import * as types from '../../type';
import ToolBar from '../ToolBar/ToolBar';
import { ActionCreators } from 'redux-undo';
import InfoNotification from '../../../Common/ETC/InfoNotification';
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
} from '../../../../utils/convertDrawValue';
import { addMarkup, removeMarkup, clear2DMarkups, updateControl, addControl } from '../../socket';
import NoteIcon from '../../../Common/Icon/Note';
import { he } from 'date-fns/locale';

const RemoveCamViewer = props => {
    const { content, isControl, width, height } = props;
    const touchRef = React.useRef(null);
    const contents = useSelector(state => state.spaces.space.contents);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const webRTCOption = useSelector(state => state.spaces.webRTCOption);
    const contentControl = useSelector(state => state.content_control);
    const contentMarkup = useSelector(state => state.content_markup);
    const [isDragMove, setIsDragMove] = React.useState(false);
    const [zoom, setZoom] = React.useState(100);
    const [notification, setNotification] = React.useState({
        values: '',
        isOpen: false,
    });
    const [isPenDrawMode, setIsPenDrawMode] = React.useState(false);
    const [tempPoints, setTempPoints] = React.useState(null);
    const [pauseScreenSize, setPauseScreenSize] = React.useState({
        width: null,
        height: null,
    });
    const [isPlay, setIsPlay] = React.useState(false);
    const [is2DPlay, setIs2DPlay] = React.useState(null);
    const dispatch = useDispatch();
    const [fabricObject, setFabricObject] = React.useState(null);
    const [screen, setScreen] = React.useState({
        width: 0,
        height: 0,
    });

    const handleResize = () => {
        setScreen({
            width:
                document.getElementById('video_' + content.user_id) &&
                document.getElementById('video_' + content.user_id).clientWidth,
            height:
                document.getElementById('video_' + content.user_id) &&
                document.getElementById('video_' + content.user_id).clientHeight,
        });
    };

    React.useEffect(() => {
        const ratio = getRatio(
            content.option.width,
            content.option.height,
            screen.width,
            screen.height,
        );

        dispatch(
            updateSpaceContent({
                ...content,
                width: content.option.width * ratio,
                height: content.option.height * ratio,
            }),
        );
    }, [screen]);

    React.useEffect(() => {
        const ratio = getRatio(content.option.width, content.option.height, width, height);

        dispatch(
            updateSpaceContent({
                ...content,
                width: content.option.width * ratio,
                height: content.option.height * ratio,
            }),
        );
    }, [width, height]);

    // markup 동기화 logic
    React.useEffect(() => {
        if (fabricObject === null) return;
        if (contentMarkup.content_markup.content_id !== content.id) return;
        fabricObject.off('object:added');
        fabricObject.off('object:removed');

        if (
            contentMarkup.content_markup.mode === types.PEN_TOOL ||
            contentMarkup.content_markup.mode === types.HIGHLIGHT_TOOL
        ) {
            addObject(fabricObject, contentMarkup.content_markup);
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

    // control 동기화 logic
    React.useEffect(() => {
        if (contentControl.control.content_id !== content.id) return;

        if (content.module_name === 'zinnoGLASS') {
            if (contentControl.control.mode === types.PLAY_TOOL) {
                setIsPlay(contentControl.control.data.isPlay);
            }
            return;
        }

        if (contentControl.control.mode === types.ZOOM_TOOL) {
            const zoom = (Math.round(contentControl.control.data.ratio * 100) / 100) * 100;
            setZoom(zoom);
            dispatch(updateSpaceContentControl(contentControl.control));
        }

        if (contentControl.control.mode === types.PLAY_TOOL) {
            setIs2DPlay(contentControl.control.data.isPlay);
            dispatch(updateSpaceContentControl(contentControl.control));
        }
    }, [contentControl]);

    React.useEffect(() => {
        if (content.module_name === 'zinnoGLASS' || !content.width || !content.height) return;
        if (content.activate) {
            init2DMode();
            window.addEventListener('resize', handleResize);
        } else {
            setIs2DPlay(() => true);
            window.removeEventListener('resize', handleResize);
        }
    }, [
        content && content.activate,
        content && content.width,
        content && content.height,
        isControl,
        width,
        height,
    ]);

    React.useEffect(() => {
        if (!is2DPlay) {
            initFabric();
        }
    }, [content.width, content.height]);

    React.useEffect(() => {
        if (fabricObject === null) return;
        if (isControl) {
            if (!is2DPlay) {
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
        if (content.module_name === 'zinnoGLASS') return;

        if (!is2DPlay) {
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
            if (document.getElementById('remote-cam-' + content.id)) {
                document.getElementById('remote-cam-' + content.id).remove();

                if (!is2DPlay === false) handleReset();
            }

            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: types.WAND_TOOL,
                    option: null,
                }),
            );
        }
    }, [is2DPlay]);

    //화면 load시 tool 세팅
    React.useEffect(() => {
        if (toolBarOption === {}) return;
        sendDataDataChannel(
            JSON.stringify({ ...toolBarOption, content_id: content.id }),
            content.user_id,
        );
    }, [webRTCOption]);

    React.useEffect(() => {
        if (toolBarOption === {} || !isControl) return;
        if (content.module_name !== 'zinnoGLASS' && !is2DPlay) {
            if (fabricObject === null || !isControl) return;
            eventOff();
            fabricObject.on('object:added', handleAddedObject);
            fabricObject.on('object:removed', hadleRemoveObject);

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
                    targets.forEach(obj => {
                        fabricObject.remove(obj);
                    });
                });
            }
        } else {
            if (toolBarOption.mode === types.TEXT_TOOL) {
                sendDataDataChannel(
                    JSON.stringify({
                        content_id: content.id,
                        mode: toolBarOption.mode,
                        attribute: {
                            align: toolBarOption.option.align,
                            color: toolBarOption.option.color.type,
                        },
                        data: {
                            text: toolBarOption.option.text,
                        },
                    }),
                    content.user_id,
                );
            } else if (
                toolBarOption.mode === types.PEN_TOOL ||
                toolBarOption.mode === types.HIGHLIGHT_TOOL
            ) {
                sendDataDataChannel(
                    JSON.stringify({
                        content_id: content.id,
                        id: null,
                        mode: toolBarOption.mode,
                        attribute: {
                            ...toolBarOption.option,
                            color: toolBarOption.option.color.type,
                        },
                        data: null,
                    }),
                    content.user_id,
                );
            } else {
                sendDataDataChannel(
                    JSON.stringify({
                        content_id: content.id,
                        id: null,
                        mode: toolBarOption.mode,
                        attribute: toolBarOption.option,
                        data: null,
                    }),
                    content.user_id,
                );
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
        if (content.controls) {
            let control_play =
                content.controls !== null
                    ? content.controls
                          .map(element => {
                              if (typeof element === 'object') return element;
                              return JSON.parse(element);
                          })
                          .find(element => {
                              if (element && element.mode === types.PLAY_TOOL) return element;
                          })
                    : [];

            setIs2DPlay(() => {
                return control_play && control_play.data ? control_play.data.isPlay : true;
            });
        } else {
            setIs2DPlay(() => {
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
        if (!content.width || !content.height) return;

        if (document.getElementById('remote-cam-' + content.id)) {
            document.getElementById('remote-cam-' + content.id).remove();
        }

        let div = document.createElement('div');
        div.className = `remote-cam-canvas remote-cam-canvas-${content.id}`;
        div.id = 'remote-cam-' + content.id;
        touchRef.current.appendChild(div);
        const originCanvas = document.createElement('canvas');
        originCanvas.id = 'remote-cam-' + content.id + '-canvas';
        div.appendChild(originCanvas);
        div.onclick = e => {
            e.stopPropagation();
        };

        const canvas = new fabric.Canvas(originCanvas.id, {
            width: content.width,
            height: content.height,
        });

        let markups = contents.find(element => element.id === content.id).markups;
        if (markups && markups.length !== 0) {
            for (let i = 0; i < markups.length; i++) {
                dispatch(addContentMarkUps(markups[i]));
                addObject(canvas, markups[i]);
            }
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

    const addObject = (canvas, markup) => {
        if (!content.width || !content.height) return;
        let object = null;
        canvas.getObjects().forEach(function (o) {
            if (o.id === markup.id) {
                canvas.remove(o);
            }
        });

        if (object === null) {
            if (markup.mode === types.PEN_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(markup.data.points, content.width, content.height),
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
            }

            if (markup.mode === types.HIGHLIGHT_TOOL) {
                object = new fabric.Path(
                    coordinateToPathRatio(markup.data.points, content.width, content.height),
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

        canvas.renderAll();
    };

    const handleZoom = zoom => {
        let result = Math.round(zoom);
        let control_data = {
            content_id: content.id,
            mode: types.ZOOM_TOOL,
            data: { ratio: zoom * 0.01 },
        };

        addControl(control_data);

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

        if (pauseScreenSize.width) x = e.nativeEvent.offsetX / pauseScreenSize.width;
        if (pauseScreenSize.height) y = e.nativeEvent.offsetY / pauseScreenSize.height;

        y = 1.0 - y;

        return { x: x, y: y };
    };

    const convertArCamEvent = e => {
        let eventType = types.POINTING.find(element => element.type === e.type);
        let data = {
            content_id: content.id,
            id: null,
            mode: 'pointing',
            attribute: null,
            data: {
                event: eventType.value,
                point: getCoordinates(e),
            },
        };
        sendDataDataChannel(JSON.stringify(data), content.user_id);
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

    const handlePlay = isPlay => {
        setIsPlay(isPlay);
        if (isPlay) {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    mode: types.PLAY_TOOL,
                    data: { isPlay: isPlay },
                }),
                content.user_id,
            );
            setPauseScreenSize({
                ...pauseScreenSize,
                width: null,
                height: null,
            });
        } else {
            sendDataDataChannel(
                JSON.stringify({
                    content_id: content.id,
                    mode: types.PLAY_TOOL,
                    data: { isPlay: isPlay },
                }),
                content.user_id,
            );
            setPauseScreenSize({
                ...pauseScreenSize,
                width: touchRef.current.offsetWidth,
                height: touchRef.current.offsetHeight,
            });
        }
    };

    const handleUndo = () => {
        dispatch(ActionCreators.undo());
        sendDataDataChannel(
            JSON.stringify({
                content_id: content.id,
                id: null,
                mode: types.UNDO_TOOL,
                attribute: null,
                data: null,
            }),
            content.user_id,
        );
    };

    const handleRedo = () => {
        dispatch(ActionCreators.redo());
        sendDataDataChannel(
            JSON.stringify({
                content_id: content.id,
                id: null,
                mode: types.REDO_TOOL,
                attribute: null,
                data: null,
            }),
            content.user_id,
        );
    };

    const handleClean = () => {
        sendDataDataChannel(
            JSON.stringify({
                content_id: content.id,
                id: null,
                mode: types.CLEAN_TOOL,
                attribute: null,
                data: null,
            }),
            content.user_id,
        );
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
        addMarkup(markup_data);
        dispatch(addContentMarkUps(markup_data));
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
                    points: pathToCoordinateRatio(e.target.path, content.width, content.height),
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
                    points: pathToCoordinateRatio(e.target.path, content.width, content.height),
                },
            };
        }
        return result;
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

    return (
        <div className="RemoteViewer">
            {isControl &&
                (content.module_name !== 'zinnoGLASS' && !is2DPlay
                    ? content.module_name !== 'zinnoGLASS' && (
                          <button
                              className="ButtonText ModeDone2DButton"
                              onClick={() => {
                                  if (isControl) {
                                      let control_data = {
                                          content_id: content.id,
                                          mode: types.PLAY_TOOL,
                                          data: {
                                              isPlay: true,
                                          },
                                      };

                                      updateControl(control_data);
                                      
                                      clear2DMarkups({
                                          content_id: content.id,
                                          id: null,
                                          mode: types.CLEAN_TOOL,
                                          attribute: null,
                                          data: null,
                                      });
                                  }
                                  setIs2DPlay(true);
                              }}
                          >
                              Done
                          </button>
                      )
                    : content.module_name !== 'zinnoGLASS' && (
                          <button
                              className="Mode2DButton"
                              onClick={() => {
                                  if (isControl) {
                                      let control_data = {
                                          content_id: content.id,
                                          mode: types.PLAY_TOOL,
                                          data: {
                                              isPlay: false,
                                          },
                                      };

                                      updateControl(control_data);
                                  }
                                  setIs2DPlay(false);
                              }}
                          >
                              <NoteIcon size={32} color="#FFFFFF" />
                          </button>
                      ))}
            <div
                className="ContentTouchScreen"
                ref={touchRef}
                style={{ width: content.width, height: content.height }}
                onMouseMove={e => {
                    if (
                        (content.module_name === 'zinnoGLASS' && !isPlay) ||
                        (isControl && is2DPlay)
                    )
                        isDragMove && handleMouseMove(e);
                }}
                onMouseUp={e => {
                    if (
                        (content.module_name === 'zinnoGLASS' && !isPlay) ||
                        (isControl && is2DPlay)
                    )
                        handleMouseUp(e);
                }}
                onMouseDown={e => {
                    if (
                        (content.module_name === 'zinnoGLASS' && !isPlay) ||
                        (isControl && is2DPlay)
                    )
                        handleMouseDown(e);
                }}
            ></div>

            {isControl && ( // 1208
                <>
                    <div className="BottomFrame">
                        <ToolBar
                            toolType={types.AR_CAM_TOOL}
                            isPenDraw={isPenDrawMode}
                            onPlay={handlePlay}
                            content={content}
                            onUndo={handleUndo}
                            onRedo={handleRedo}
                            onReset={handleClean}
                            isPlay={isPlay}
                            is2DMode={!is2DPlay}
                            onZoom={handleZoom}
                            zoom={zoom}
                        />
                    </div>
                </>
            )}
            <InfoNotification value={notification.value} isOpen={notification.isOpen} />
        </div>
    );
};
export default RemoveCamViewer;
