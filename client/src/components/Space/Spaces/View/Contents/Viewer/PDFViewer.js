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
    resetSpaceContentZoom,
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
    const ref = React.useRef();
    const testRef = React.useRef();
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const [zoom, setZoom] = React.useState(100);
    const [page, setPage] = React.useState({
        totalPage: 0,
        currentPage: 1,
    });
    const [fabricObjects, setFabricObjects] = React.useState({});
    const [isLoading, setIsLoading] = React.useState(false);
    let lastClientX;
    let lastClientY;
    var isDrag = false;
    let rect;
    let startPosition = {};

    // initialize
    React.useEffect(() => {
        if (!ref) return;
        renderPDF();
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.WAND_TOOL,
                option: null,
            }),
        );
        return () => {
            dispatch(resetContentMarkUps());
            dispatch(resetSpaceContentZoom());
            dispatch(ActionCreators.jumpToPast(0));
        };
    }, []);

    // 초기 canvas가 생성되거나 control권한이 바뀌었을때 toolbar 초기화
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0) return;
        if (isControl) {
            fabricObjects[page.currentPage].isDrawingMode = true;
            fabricObjects[page.currentPage].defaultCursor = 'crosshair';
            let brush = fabricObjects[page.currentPage].freeDrawingBrush;
            brush.color = 'red';
            brush.width = 5;
            fabricObjects[page.currentPage].on('object:added', handleAddedLaserObject);
        } else {
            fabricObjects[page.currentPage].defaultCursor = 'default';
            fabricObjects[page.currentPage].selection = false;
        }
    }, [fabricObjects, isControl]);

    // markup 동기화 logic
    React.useEffect(() => {
        if (contentMarkup.content_markup.content_id !== content.id) return;
        fabricObjects[page.currentPage].off('object:added');
        fabricObjects[page.currentPage].off('object:removed');

        if (contentMarkup.content_markup.mode === types.WAND_TOOL) {
            addObject(contentMarkup.content_markup);
        }

        if (
            contentMarkup.content_markup.mode === types.PEN_TOOL ||
            contentMarkup.content_markup.mode === types.HIGHLIGHT_TOOL ||
            contentMarkup.content_markup.mode === types.TEXT_TOOL
        ) {
            addObject(contentMarkup.content_markup);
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
            removeObject(
                contentMarkup.content_markup.id,
                contentMarkup.content_markup.attribute.page,
            );
            dispatch(removeContentMarkUps(contentMarkup.content_markup.id));
        }

        if (contentMarkup.content_markup.mode === types.CURSOR_TOOL) {
            moveObject(
                contentMarkup.content_markup.id,
                contentMarkup.content_markup.data.top,
                contentMarkup.content_markup.data.left,
                contentMarkup.content_markup.data.scaleX,
                contentMarkup.content_markup.data.scaleY,
                contentMarkup.content_markup.data.angle,
                contentMarkup.content_markup.attribute.page,
            );
            dispatch(updateContentMarkUps(contentMarkup.content_markup));
        }

        if (contentMarkup.content_markup.mode === types.WAND_TOOL) {
        }
    }, [contentMarkup]);

    //toolbar option이 변경되거나 pdf page가 변경되었을때 tool option 설정
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0 || !isControl) return;
        try{
            fabricObjects[page.currentPage].defaultCursor = 'default';
            fabricObjects[page.currentPage].off('mouse:up');
            fabricObjects[page.currentPage].off('mouse:down');
            fabricObjects[page.currentPage].off('mouse:move');
            fabricObjects[page.currentPage].off('erasing:end');
            fabricObjects[page.currentPage].off('object:added');
            fabricObjects[page.currentPage].off('object:removed');
            fabricObjects[page.currentPage].isDrawingMode = false;
            fabricObjects[page.currentPage].getObjects().forEach(function (o) {
                o.set({
                    defaultCursor : 'default',
                    selectable : false
                });
                o.off('mouseup');
            });
    
            if (toolBarOption.mode === types.WAND_TOOL) {
                fabricObjects[page.currentPage].isDrawingMode = true;
                fabricObjects[page.currentPage].defaultCursor = 'crosshair';
                let brush = fabricObjects[page.currentPage].freeDrawingBrush;
                brush.color = 'red';
                brush.width = 5;
                fabricObjects[page.currentPage].isDrawingMode = true;
    
                //laser fade out 기능 개발중
                // fabricObjects[page.currentPage].defaultCursor = 'crosshair';
                // fabricObjects[page.currentPage].selection = false;
                // fabricObjects[page.currentPage].on('mouse:up', handleLaserEnd);
                // fabricObjects[page.currentPage].on('mouse:down', handleLaserStart);
                // fabricObjects[page.currentPage].on('mouse:move', handleLaser);
                fabricObjects[page.currentPage].on('object:added', handleAddedLaserObject);
            } else {
                fabricObjects[page.currentPage].on('object:added', handleAddedObject);
    
                fabricObjects[page.currentPage].on('object:removed', function (e) {
                    let markup_data = null;
                    if (toolBarOption.mode === types.ERASER_TOOL) {
                        markup_data = {
                            content_id: content.id,
                            id: e.target.id,
                            mode: toolBarOption.mode,
                            attribute: {
                                page: page.currentPage,
                            },
                            data: null,
                        };
                        dispatch(removeContentMarkUps(e.target.id));
                        removeMarkup(e.target.id);
                        sendDataDataChannel(JSON.stringify(markup_data));
                    }
                });
            }
    
            if (toolBarOption.mode === types.HAND_TOOL) {
                fabricObjects[page.currentPage].discardActiveObject();
                fabricObjects[page.currentPage].defaultCursor = 'move';
                fabricObjects[page.currentPage].selection = false;
    
                fabricObjects[page.currentPage].on('mouse:up', handlePanEnd);
                fabricObjects[page.currentPage].on('mouse:down', handlePanStart);
                fabricObjects[page.currentPage].on('mouse:move', handlePan);
            }
    
            if (toolBarOption.mode === types.PEN_TOOL) {
                fabricObjects[page.currentPage].isDrawingMode = true;
                var brush = fabricObjects[page.currentPage].freeDrawingBrush;
                brush.color = toolBarOption.option.color;
                brush.width = toolBarOption.option.weight * 4 + 5;
            }
    
            if (toolBarOption.mode === types.HIGHLIGHT_TOOL) {
                fabricObjects[page.currentPage].defaultCursor = 'crosshair';
                fabricObjects[page.currentPage].on('mouse:down', handleHighlightStart);
                fabricObjects[page.currentPage].on('mouse:move', handleHighlight);
                fabricObjects[page.currentPage].on('mouse:up', handleHighlightEnd);
            }
    
            if (toolBarOption.mode === types.TEXT_TOOL) {
                fabricObjects[page.currentPage].on('mouse:up', handlePDFAddText);
            }
    
            if (toolBarOption.mode === types.CURSOR_TOOL) {
                fabricObjects[page.currentPage].getObjects().forEach(function (o) {
                    o.set({
                        defaultCursor : 'move',
                        selectable : true
                    });
                    o.on('mouseup', handleObjectTransform);
                });
            }
    
            if (toolBarOption.mode === types.ERASER_TOOL) {
                fabricObjects[page.currentPage].freeDrawingBrush = new fabric.EraserBrush(
                    fabricObjects[page.currentPage],
                );
                fabricObjects[page.currentPage].freeDrawingBrush.width = 10;
                fabricObjects[page.currentPage].freeDrawingBrush.inverted = true;
                fabricObjects[page.currentPage].isDrawingMode = true;
                fabricObjects[page.currentPage].on('erasing:end', ({ targets, drawables }) => {
                    targets.forEach(obj => fabricObjects[page.currentPage].remove(obj));
                });
            }
        }
        catch(e){
            console.log('[ERROR] ' + e.message)
        }
        
    }, [toolBarOption, page.currentPage]);

    //zoom이 값이 변경되거나 pdf page가 변경되었을때 zoom 설정
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0) return;
        fabricObjects[page.currentPage].zoomToPoint(
            {
                x: fabricObjects[page.currentPage].getCenter().left,
                y: fabricObjects[page.currentPage].getCenter().top,
            },
            zoom * 0.01,
        );

        fabricObjects[page.currentPage].renderAll.bind(fabricObjects[page.currentPage]);
    }, [zoom, page.currentPage]);

    /** pdf render logic */
    const getPdfHandler = () => {
        return window['pdfjs-dist/build/pdf'];
    };

    // pdf page render
    const renderPDF = async () => {
        setIsLoading(true);
        const pdfjsLib = await getPdfHandler();
        const loadingTask = pdfjsLib.getDocument(content.url);
        return loadingTask.promise.then(pdf => {
            let scale = 1;
            setPage({
                ...page,
                totalPage: pdf.numPages,
            });
            for (let i = 1; i <= pdf.numPages; i++) {
                pdf.getPage(i).then(async function (page) {
                    let div = document.createElement('div');
                    div.className = 'pdf-canvas';
                    div.id = 'page' + i;
                    if (i === 1) {
                        div.style.display = 'flex';
                    }
                    testRef.current.appendChild(div);
                    let viewport = page.getViewport({ scale: scale });
                    let canvas = document.createElement('canvas');
                    div.appendChild(canvas);
                    canvas.id = 'page-' + i + '-canvas';
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;
                    let context = canvas.getContext('2d');
                    let renderContext = {
                        canvasContext: context,
                        viewport: viewport,
                    };

                    let renderTask = page.render(renderContext);
                    renderTask.promise.then(function () {
                        console.log(`render page : ${i}`);
                        initFabric(pdfjsLib, i, canvas);
                    });
                    setIsLoading(false)
                });
            }
        });
    };
    // fabric canvas render
    const initFabric = (pdfjsLib, index, object) => {
        let result = fabricObjects;
        var background = object.toDataURL('image/png');
        var canvas = new fabric.Canvas(object.id);
        canvas.setBackgroundImage(background, canvas.renderAll.bind(canvas), {
            scaleX: 1,
            scaleY: 1,
            top: canvas.getCenter().top,
            left: canvas.getCenter().left,
            originX: 'center',
            originY: 'center',
        });
        canvas.renderAll();
        result[index] = canvas;

        if (index === 1) dispatch(resetContentMarkUps());

        let markups = content.markups.filter(element => element.attribute.page === index);
        markups.map(element => {
            let markup_data = {
                content_id: content.id,
                id: element.id,
                mode: element.mode,
                attribute: element.attribute,
                data: element.data,
            };
            addObject(markup_data);
            dispatch(addContentMarkUps(markup_data));
        });

        if (index === page.totalPage) dispatch(ActionCreators.clearHistory());
        setFabricObjects({ ...result });
    };
    /**End pdf render logic */

    //laser effect
    const handleAddedLaserObject = e => {
        e.target.animate('opacity', '0', {
            duration: 1000,
            onChange: fabricObjects[page.currentPage].renderAll.bind(
                fabricObjects[page.currentPage],
            ),
            onComplete: function () {
                fabricObjects[page.currentPage].remove(e.target);
            },
        });

        let markup_data = {
            content_id: content.id,
            id: e.target.id,
            mode: types.WAND_TOOL,
            attribute: {
                page: page.currentPage,
            },
            data: {
                points: coordinateToPath(e.target.path),
                top: e.target.top,
                left: e.target.left,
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
        e.target.id = uuid_v4();
        e.target.selectable = false;
        e.target.defaultCursor = 'default';
        fabricObjects[page.currentPage].renderAll();

        let markup_data = null;
        if (toolBarOption.mode === types.PEN_TOOL) {
            markup_data = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    page: page.currentPage,
                    weight: e.target.strokeWidth,
                    color: e.target.stroke,
                },
                data: {
                    points: coordinateToPath(e.target.path),
                    top: e.target.top,
                    left: e.target.left,
                },
            };
        }
        if (toolBarOption.mode === types.HIGHLIGHT_TOOL) {
            markup_data = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    page: page.currentPage,
                    color: e.target.fill,
                },
                data: {
                    top: e.target.top,
                    left: e.target.left,
                    width: e.target.width,
                    height: e.target.height,
                },
            };
        }
        if (toolBarOption.mode === types.TEXT_TOOL) {
            markup_data = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    page: page.currentPage,
                    color: e.target.fill,
                },
                data: {
                    top: e.target.top,
                    left: e.target.left,
                    text: e.target.text,
                },
            };
        }

        dispatch(addContentMarkUps(markup_data));
        addMarkup(content.id, markup_data);
        sendDataDataChannel(JSON.stringify(markup_data));
    };

    //page move event
    const handleControlPage = value => {
        document.getElementById('page' + page.currentPage).style.display = 'none';
        document.getElementById('page' + value).style.display = 'flex';

        setPage({
            ...page,
            currentPage: value,
        });
    };

    /**local object add function */
    const handleObjectTransform = e => {
        let markup_data = null;
        let markup = contentMarkups.present.content_markups.find(
            element => element.id === e.target.id,
        );
        if (toolBarOption.mode === types.CURSOR_TOOL) {
            markup_data = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    ...markup.attribute,
                    page: page.currentPage,
                },
                data: {
                    ...markup.data,
                    top: e.target.top,
                    left: e.target.left,
                    scaleX: e.target.scaleX,
                    scaleY: e.target.scaleY,
                    angle: e.target.angle,
                },
            };
            sendDataDataChannel(JSON.stringify(markup_data));
            dispatch(updateContentMarkUps(markup_data));
            updateMarkup(content.id, { ...markup_data, mode: e.target.type });
        }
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
            fabricObjects[page.currentPage].relativePan(delta);
            if (fabricObjects[page.currentPage].trigger) {
                fabricObjects[page.currentPage].trigger('moved');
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
        rect.width = Math.abs(event.absolutePointer.x - startPosition.x);
        rect.height = Math.abs(event.absolutePointer.y - startPosition.y);
    };

    const handleHighlightEnd = () => {
        isDrag = false;
        if (rect.width === 0) {
            rect = null;
            return;
        }

        fabricObjects[page.currentPage].add(rect);
        rect = null;
    };

    const handlePDFAddText = event => {
        if (toolBarOption.option.text === '') return;

        let text = new fabric.Text(toolBarOption.option.text, {
            left: event.absolutePointer.x,
            top: event.absolutePointer.y,
            fill: toolBarOption.option.color,
            type: toolBarOption.mode,
        });
        fabricObjects[page.currentPage].add(text);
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

    /**laser fade out 기능 개발중*/
    let laser = [];
    const handleLaserStart = event => {
        isDrag = true;
        laser.push(event.absolutePointer.x);
        laser.push(event.absolutePointer.y);
    };

    const handleLaser = event => {
        if (!isDrag) return;
        console.log(event.absolutePointer.x);
        console.log(event.absolutePointer.y);
        laser.push(event.absolutePointer.x);
        laser.push(event.absolutePointer.y);
        let path = null;

        for (let i = 0; i < laser.length; i += 4) {}
        if (laser.length > 4) {
            path = new fabric.Path(coordinateToPath(laser), {
                id: uuid_v4,
                type: types.WAND_TOOL,
                strokeWidth: 5,
                stroke: 'red',
                strokeLineCap: 'round',
                strokeLineJoin: 'round',
                fill: null,
            });
            fabricObjects[page.currentPage].add(path);
            path.animate('opacity', '0', {
                duration: 1000,
                onChange: fabricObjects[page.currentPage].renderAll.bind(
                    fabricObjects[page.currentPage],
                ),
                onComplete: function () {
                    fabricObjects[page.currentPage].remove(path);
                },
            });
            fabricObjects[page.currentPage].renderAll();
            laser = [];
        }
    };

    const handleLaserEnd = () => {
        isDrag = false;
        laser = [];
    };
    /** end laser fade out 기능 개발중 */

    /** remote object control */
    const addObject = markup => {
        let object = null;
        if (markup.mode === types.WAND_TOOL) {
            object = new fabric.Path(pathToCoordinate(markup.data.points), {
                id: markup.id,
                type: markup.mode,
                strokeWidth: 5,
                stroke: 'red',
                strokeLineCap: 'round',
                strokeLineJoin: 'round',
                top: markup.data.top,
                left: markup.data.left,
                fill: null,
                selectable: false,
            });
            object.animate('opacity', '0', {
                duration: 1000,
                onChange: fabricObjects[page.currentPage].renderAll.bind(
                    fabricObjects[page.currentPage],
                ),
                onComplete: function () {
                    fabricObjects[page.currentPage].remove(object);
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
                top: markup.data.top,
                left: markup.data.left,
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
                top: markup.data.top,
                left: markup.data.left,
                selectable: false,
                scaleX: markup.data.scaleX,
                scaleY: markup.data.scaleY,
                angle: markup.data.angle,
            });
        }

        if (markup.mode === types.TEXT_TOOL) {
            object = new fabric.Text(markup.data.text, {
                id: markup.id,
                type: markup.mode,
                fill: markup.attribute.color,
                top: markup.data.top,
                left: markup.data.left,
                selectable: false,
            });
        }

        if (markup.data.scaleX) {
            object.set({
                scaleX: markup.data.scaleX,
            });
        }

        if (markup.data.scaleY) {
            object.set({
                scaleY: markup.data.scaleY,
            });
        }

        if (markup.data.angle) {
            object.set({
                angle: markup.data.angle,
            });
        }

        fabricObjects[markup.attribute.page].add(object);
        fabricObjects[markup.attribute.page].renderAll();
    };

    const moveObject = (id, top, left, scaleX, scaleY, angle, page) => {
        if (fabricObjects[page].getObjects() === undefined) return;
        fabricObjects[page].getObjects().forEach(function (o) {
            if (o.id === id) {
                o.set({
                    top: top,
                    left: left,
                    scaleX: scaleX,
                    scaleY: scaleY,
                    angle: angle,
                });
                fabricObjects[page].renderAll();
            }
        });
    };

    const removeObject = (id, page) => {
        console.log(SelectObject(fabricObjects[page], id));
        fabricObjects[page].getObjects().forEach(function (o) {
            if (o.id === id) {
                fabricObjects[page].remove(o);
            }
        });
    };
    /** remote object control */

    /** undo, redo, clean */
    const cleanObject = page => {
        fabricObjects[page].getObjects().forEach(function (o) {
            fabricObjects[page].remove(o);
        });
    };

    const handleUndo = () => {
        fabricObjects[page.currentPage].off('object:added');
        const PresentMarkups = contentMarkups.present.content_markups;
        const PastMarkups = contentMarkups.past[contentMarkups.past.length - 1].content_markups;
        if (PresentMarkups.length === 0 && PresentMarkups.length < PastMarkups.length) {
            PastMarkups.forEach(element => {
                addMarkup(content.id, element);
                addObject(element);
            });
        } else if (PresentMarkups.length > PastMarkups.length && PastMarkups.length === 0) {
            clearMarkups(content.id);
            cleanObject(PresentMarkups[PresentMarkups.length - 1].attribute.page);
        } else if (PresentMarkups.length > PastMarkups.length) {
            removeMarkup(PresentMarkups[PresentMarkups.length - 1].id);
            removeObject(
                PresentMarkups[PresentMarkups.length - 1].id,
                PresentMarkups[PresentMarkups.length - 1].attribute.page,
            );
        } else if (PresentMarkups.length < PastMarkups.length) {
            addMarkup(content.id, PastMarkups[PastMarkups.length - 1]);
            addObject(PastMarkups[PastMarkups.length - 1]);
        } else if (PresentMarkups.length === PastMarkups.length) {
            updateMarkup(content.id, PastMarkups[PastMarkups.length - 1]);
            moveObject(
                PastMarkups[PastMarkups.length - 1].id,
                PastMarkups[PastMarkups.length - 1].data.top,
                PastMarkups[PastMarkups.length - 1].data.left,
                PastMarkups[PastMarkups.length - 1].data.scaleX,
                PastMarkups[PastMarkups.length - 1].data.scaleY,
                PastMarkups[PastMarkups.length - 1].attribute.page,
            );
        }
        let markup_data = {
            content_id: content.id,
            id: null,
            mode: types.UNDO_TOOL,
            attribute: null,
            data: null,
        };
        sendDataDataChannel(JSON.stringify(markup_data));
        fabricObjects[page.currentPage].on('object:added', handleAddedObject);
    };

    const handleRedo = () => {
        fabricObjects[page.currentPage].off('object:added');
        const PresentMarkups = contentMarkups.present.content_markups;
        const FutureMarkups = contentMarkups.future[0].content_markups;

        if (PresentMarkups.length === 0 && PresentMarkups.length < FutureMarkups.length) {
            FutureMarkups.forEach(element => {
                addMarkup(content.id, element);
                addObject(element);
            });
        } else if (PresentMarkups.length > FutureMarkups.length && FutureMarkups.length === 0) {
            clearMarkups(content.id);
            cleanObject(PresentMarkups[PresentMarkups.length - 1].attribute.page);
        } else if (PresentMarkups.length > FutureMarkups.length) {
            removeMarkup(PresentMarkups[PresentMarkups.length - 1].id);
            removeObject(
                PresentMarkups[PresentMarkups.length - 1].id,
                PresentMarkups[PresentMarkups.length - 1].attribute.page,
            );
        } else if (PresentMarkups.length < FutureMarkups.length) {
            addMarkup(content.id, FutureMarkups[FutureMarkups.length - 1]);
            addObject(FutureMarkups[FutureMarkups.length - 1]);
        } else if (PresentMarkups.length === FutureMarkups.length) {
            updateMarkup(content.id, FutureMarkups[FutureMarkups.length - 1]);
            moveObject(
                FutureMarkups[FutureMarkups.length - 1].id,
                FutureMarkups[FutureMarkups.length - 1].data.top,
                FutureMarkups[FutureMarkups.length - 1].data.left,
                FutureMarkups[FutureMarkups.length - 1].data.scaleX,
                FutureMarkups[FutureMarkups.length - 1].data.scaleY,
                FutureMarkups[FutureMarkups.length - 1].attribute.page,
            );
        }
        let markup_data = {
            content_id: content.id,
            id: null,
            mode: types.REDO_TOOL,
            attribute: null,
            data: null,
        };

        sendDataDataChannel(JSON.stringify(markup_data));
        fabricObjects[page.currentPage].on('object:added', handleAddedObject);
    };

    const handleReset = () => {
        clearMarkups(content.id);
        cleanObject(page.currentPage);
        let markup_data = {
            content_id: content.id,
            id: null,
            mode: types.CLEAN_TOOL,
            attribute: null,
            data: null,
        };
        sendDataDataChannel(JSON.stringify(markup_data));
    };
    /** End undo, redo, clean */

    const handleZoom = zoom => {
        setZoom(zoom);
    };

    const SelectObject = (canvas, ObjectName) => {
        canvas.getObjects().forEach(function (o) {
            if (o.id === ObjectName) {
                console.log(o);
                return o;
            }
        });
    };

    return (
        <>
            <div className="PDFViewer" ref={testRef}></div>
            {isControl && (
                <ToolBar
                    toolType={types.PDF_TOOL}
                    content={content}
                    totalPage={page.totalPage}
                    currentPage={page.currentPage}
                    onPage={handleControlPage}
                    onZoom={handleZoom}
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                    onReset={handleReset}
                />
            )}
            {isLoading && <PageLoading  />}
        </>
    );
};

export default PDFViewer;
