import * as React from 'react';
import '../../../../Style/Spaces.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import ToolBar from '../ToolBar/ToolBar';
import { v4 as uuid_v4 } from 'uuid';
import { addMarkup, updateMarkup, removeMarkup, clearMarkups, addControl } from '../../../socket';
import { sendDataDataChannel } from '../../../webrtcSocket';
import {
    addContentMarkUps,
    updateContentMarkUps,
    resetContentMarkUps,
    removeContentMarkUps,
    setSpaceToolBarOption,
    setContentControl,
} from '../../../../../../actions';
import { ActionCreators } from 'redux-undo';
import { coordinateToPath, pathToCoordinate } from '../../../../../../utils/convertDrawValue';
import PageLoading from '../../../../../Common/ETC/PageLoading';

const PDFViewer = props => {
    const { content, isControl } = props;
    const dispatch = useDispatch();
    const contentMarkup = useSelector(state => state.content_markup);
    const contentMarkups = useSelector(state => state.content_markups);
    const contentControl = useSelector(state => state.content_control);
    const pdfViewerRef = React.useRef();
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
    const [lastScrollY, setLastScrollY] = React.useState(0);

    const windowResizeCanvas = (canvases, windowRef, ratio) => {
        if (!canvases) return;
        for (let i = 1; i <= Object.keys(canvases).length; i++) {
            if (!canvases[i]) return;
            canvases[i].setWidth(windowRef.current.clientWidth);
            canvases[i].setHeight(windowRef.current.clientHeight);

            let ratio = 1;
            if (canvases[i].getWidth() > canvases[i].getHeight()) {
                document.getElementById('page' + i).style.width =
                    canvases[i].getWidth() + 10 + 'px';
                canvases[i].set('width', canvases[i].getWidth() + 10);
            } else {
                document.getElementById('page' + i).style.height =
                    canvases[i].getHeight() + 10 + 'px';
                canvases[i].set('height', canvases[i].getHeight() + 10);
            }

            let x = 0;
            let y = 0;
            let image = null;
            canvases[i].forEachObject(function (obj) {
                if (obj.type === types.IMAGE_TOOL) {
                    x = obj.left;
                    y = obj.top;
                    canvases[i].centerObject(obj);
                    image = obj;
                } else {
                    obj.set({
                        left: obj.left + (image.left - x),
                        top: obj.top + (image.top - y),
                    });
                }
            });
            canvases[i].renderAll();
        }
    };

    // initialize
    React.useEffect(() => {
        if (!pdfViewerRef) return;

        renderPDF();
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.WAND_TOOL,
                option: null,
            }),
        );
        window.addEventListener('resize', windowResizeCanvas);
        return () => {
            dispatch(resetContentMarkUps());
            dispatch(ActionCreators.clearHistory());
            window.removeEventListener('resize', windowResizeCanvas);
        };
    }, []);

    React.useEffect(() => {
        if (!fabricObjects) return;
        window.addEventListener('resize', () =>
            windowResizeCanvas(fabricObjects, pdfViewerRef, zoom * 0.01),
        );
        return () => {
            window.removeEventListener('resize', windowResizeCanvas);
        };
    }, [fabricObjects]);

    // 초기 canvas가 생성되거나 control권한이 바뀌었을때 toolbar 초기화
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0) return;
        if (isControl) {
            fabricObjects[page.currentPage].isDrawingMode = true;
            fabricObjects[page.currentPage].defaultCursor = 'crosshair';
            fabricObjects[page.currentPage].freeDrawingBrush = new fabric.PencilBrush(
                fabricObjects[page.currentPage],
            );
            let brush = fabricObjects[page.currentPage].freeDrawingBrush;
            brush.color = 'red';
            brush.width = 5;
            fabricObjects[page.currentPage].on('object:added', handleAddedLaserObject);
        } else {
            eventOff(fabricObjects[page.currentPage]);
        }
    }, [fabricObjects, isControl]);

    // control 동기화 logic
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0) return;
        if (contentControl.control.content_id !== content.id) return;
        if (contentControl.control.mode === types.PAGE_TOOL) {
            let value = contentControl.control.data.page;
            setPage({
                ...page,
                currentPage: value,
            });
        }
    }, [contentControl]);

    // markup 동기화 logic
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0) return;
        if (contentMarkup.content_markup.content_id !== content.id) return;
        fabricObjects[page.currentPage].off('object:added');
        fabricObjects[page.currentPage].off('object:removed');

        if (contentMarkup.content_markup.mode === types.WAND_TOOL) {
            addObject(fabricObjects[page.currentPage], contentMarkup.content_markup);
            return;
        }

        if (
            contentMarkup.content_markup.mode === types.PEN_TOOL ||
            contentMarkup.content_markup.mode === types.HIGHLIGHT_TOOL ||
            contentMarkup.content_markup.mode === types.TEXT_TOOL
        ) {
            addObject(fabricObjects[page.currentPage], contentMarkup.content_markup);
        }

        if (contentMarkup.content_markup.mode === types.CLEAN_TOOL) {
            cleanObject(contentMarkup.content_markup.attribute.page);
        }

        if (contentMarkup.content_markup.mode === types.ERASER_TOOL) {
            removeObject(
                contentMarkup.content_markup.id,
                contentMarkup.content_markup.attribute.page,
            );
        }

        if (contentMarkup.content_markup.mode === types.CURSOR_TOOL) {
            addObject(fabricObjects[page.currentPage], contentMarkup.content_markup);
        }
        fabricObjects[page.currentPage].on('object:added', handleAddedObject);
        fabricObjects[page.currentPage].on('object:removed', hadleRemoveObject);
    }, [contentMarkup]);

    //toolbar option이 변경되거나 pdf page가 변경되었을때 tool option 설정
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0 || !isControl) return;
        try {
            document
                .getElementById('page' + page.currentPage)
                .scrollIntoView({ behavior: 'smooth' });

            // eventOff(fabricObjects[page.currentPage]);

            // if (toolBarOption.mode === types.WAND_TOOL) {
            //     fabricObjects[page.currentPage].isDrawingMode = true;
            //     fabricObjects[page.currentPage].defaultCursor = 'crosshair';
            //     fabricObjects[page.currentPage].freeDrawingBrush = new fabric.PencilBrush(
            //         fabricObjects[page.currentPage],
            //     );
            //     let brush = fabricObjects[page.currentPage].freeDrawingBrush;
            //     brush.color = 'red';
            //     brush.width = 5;
            //     fabricObjects[page.currentPage].isDrawingMode = true;

            //     //laser fade out 기능 개발중
            //     // fabricObjects[page.currentPage].defaultCursor = 'crosshair';
            //     // fabricObjects[page.currentPage].selection = false;
            //     // fabricObjects[page.currentPage].on('mouse:up', handleLaserEnd);
            //     // fabricObjects[page.currentPage].on('mouse:down', handleLaserStart);
            //     // fabricObjects[page.currentPage].on('mouse:move', handleLaser);
            //     fabricObjects[page.currentPage].on('object:added', handleAddedLaserObject);
            // } else {
            //     fabricObjects[page.currentPage].on('object:added', handleAddedObject);
            //     fabricObjects[page.currentPage].on('object:removed', hadleRemoveObject);
            // }

            // if (toolBarOption.mode === types.HAND_TOOL) {
            //     fabricObjects[page.currentPage].discardActiveObject();
            //     fabricObjects[page.currentPage].defaultCursor = 'move';
            //     fabricObjects[page.currentPage].selection = false;

            //     fabricObjects[page.currentPage].on('mouse:up', handlePanEnd);
            //     fabricObjects[page.currentPage].on('mouse:down', handlePanStart);
            //     fabricObjects[page.currentPage].on('mouse:move', handlePan);
            // }

            // if (toolBarOption.mode === types.PEN_TOOL) {
            //     fabricObjects[page.currentPage].isDrawingMode = true;
            //     fabricObjects[page.currentPage].freeDrawingBrush = new fabric.PencilBrush(
            //         fabricObjects[page.currentPage],
            //     );
            //     var brush = fabricObjects[page.currentPage].freeDrawingBrush;
            //     brush.color = toolBarOption.option.color;
            //     brush.width = toolBarOption.option.weight * 4 + 5;
            // }

            // if (toolBarOption.mode === types.HIGHLIGHT_TOOL) {
            //     fabricObjects[page.currentPage].isDrawingMode = true;
            //     fabricObjects[page.currentPage].freeDrawingBrush = new fabric.PencilBrush(
            //         fabricObjects[page.currentPage],
            //     );
            //     var brush = fabricObjects[page.currentPage].freeDrawingBrush;
            //     brush.color = toolBarOption.option.color;
            //     brush.width = toolBarOption.option.weight * 4 + 15;
            // }

            // if (toolBarOption.mode === types.TEXT_TOOL) {
            //     fabricObjects[page.currentPage].on('mouse:up', handleAddText);
            // }

            // if (toolBarOption.mode === types.CURSOR_TOOL) {
            //     fabricObjects[page.currentPage].getObjects().forEach(function (o) {
            //         if (o.type === types.TEXT_TOOL) {
            //             o.set({
            //                 defaultCursor: 'move',
            //                 selectable: true,
            //             });
            //             o.on('mouseup', handleObjectTransform);
            //         }
            //     });
            // }

            // if (toolBarOption.mode === types.ERASER_TOOL) {
            //     fabricObjects[page.currentPage].freeDrawingBrush = new fabric.EraserBrush(
            //         fabricObjects[page.currentPage],
            //     );
            //     fabricObjects[page.currentPage].freeDrawingBrush.width = 5;
            //     fabricObjects[page.currentPage].freeDrawingBrush.inverted = true;
            //     fabricObjects[page.currentPage].isDrawingMode = true;
            //     fabricObjects[page.currentPage].freeDrawingBrush.globalCompositeOperation =
            //         'destination-out';
            //     fabricObjects[page.currentPage].on('erasing:end', ({ targets, drawables }) => {
            //         targets.forEach(obj => fabricObjects[page.currentPage].remove(obj));
            //     });
            // }
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    }, [toolBarOption, page.currentPage]);

    const scrollPage = e => {
        const scrollY = pdfViewerRef.current.scrollTop;
        // 이전의 스크롤 위치 비교
        const direction = scrollY > lastScrollY;
        setLastScrollY(scrollY);
        if (direction) {
            if (checkVisible(document.getElementById('page' + (page.currentPage + 1)))) {
                setPage({
                    ...page,
                    currentPage: page.currentPage + 1,
                });
            }
        } else {
            if (checkVisible(document.getElementById('page' + (page.currentPage - 1)))) {
                setPage({
                    ...page,
                    currentPage: page.currentPage - 1,
                });
            }
        }
    };

    const checkVisible = (elm, eva) => {
        try {
            if (elm.offsetTop === null) return;
            eva = eva || 'object visible';
            var viewportHeight = pdfViewerRef.current.clientHeight, // Viewport Height
                scrolltop = pdfViewerRef.current.scrollTop, // Scroll Top
                y = elm.offsetTop,
                elementHeight = elm.clientHeight;

            if (eva == 'object visible')
                return y < viewportHeight + scrolltop && y > scrolltop - elementHeight;
            if (eva == 'above') return y < viewportHeight + scrolltop;
        } catch (e) {
            console.log(e.message);
        }
    };

    //eventOff
    const eventOff = canvas => {
        canvas.defaultCursor = 'default';
        canvas.off('mouse:up');
        canvas.off('mouse:down');
        canvas.off('mouse:move');
        canvas.off('erasing:end');
        canvas.off('object:added');
        canvas.off('object:removed');
        canvas.discardActiveObject();
        canvas.requestRenderAll();
        canvas.isDrawingMode = false;
        canvas.selection = false;
        canvas.getObjects().forEach(function (o) {
            o.set({
                defaultCursor: 'default',
                selectable: false,
            });
            o.off('mouseup');
        });
    };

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
                    pdfViewerRef.current.appendChild(div);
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
                        initFabric(pdfjsLib, i, canvas, pdf.numPages);

                        setIsLoading(false);
                    });
                });
            }
        });
    };
    // fabric canvas render
    const initFabric = (pdfjsLib, index, object, totalPage) => {
        let result = fabricObjects;
        var background = object.toDataURL('image/png');
        var canvas = new fabric.Canvas(object.id, {
            width: pdfViewerRef.current.clientWidth,
            height: pdfViewerRef.current.clientHeight,
        });

        fabric.Image.fromURL(
            background,
            function (img) {
                canvas.off('object:added');
                let image = img;
                image.set('selectable', false);
                image.set('evented', false);
                image.set('erasable', false);

                let ratio = 1;
                if (image.width > image.height) {
                    if (image.width > pdfViewerRef.current.clientWidth) {
                        ratio = pdfViewerRef.current.clientWidth / image.width;
                    } else {
                        document.getElementById('page' + index).style.width =
                            image.width + 10 + 'px';
                        canvas.set('width', image.width + 10);
                    }
                } else {
                    if (image.width > pdfViewerRef.current.clientHeight) {
                        ratio = pdfViewerRef.current.clientHeight / image.height;
                    } else {
                        document.getElementById('page' + index).style.height =
                            image.height + 10 + 'px';
                        canvas.set('height', image.height + 10);
                    }
                }

                setZoom(ratio * 100);

                canvas.add(image);
                canvas.centerObject(image);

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

                canvas.zoomToPoint(
                    {
                        x: canvas.getCenter().left,
                        y: canvas.getCenter().top,
                    },
                    ratio,
                );

                canvas.selection = false;
                result[index] = canvas;
                setFabricObjects({ ...result });
                canvas.renderAll();

                if (index === totalPage) {
                    dispatch(ActionCreators.clearHistory());
                    canvas.on('object:added', handleAddedLaserObject);
                }
            },
            { crossOrigin: 'anonymous' },
        );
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
            id: uuid_v4(),
            mode: types.WAND_TOOL,
            attribute: {
                page: page.currentPage,
            },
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

        fabricObjects[page.currentPage].renderAll();

        let markup_data = eventConvertData(e);
        addMarkup(markup_data);
    };

    const hadleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            content_id: content.id,
            id: e.target.id,
            mode: types.ERASER_TOOL,
            attribute: { page: page.currentPage },
            data: null,
        };
        removeMarkup(markup_data);
    };

    //page move event
    const handleControlPage = value => {
        setPage({
            ...page,
            currentPage: value,
        });

        let control_data = {
            content_id: content.id,
            mode: types.PAGE_TOOL,
            data: { page: value },
        };
        addControl(control_data);
        setContentControl({
            ...contentControl,
            page: value,
        });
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
                    ratio: e.target.scaleX,
                },
            };
            updateMarkup({ ...markup_data, mode: e.target.type });
        }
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
        fabricObjects[page.currentPage].on('object:removed', hadleRemoveObject);
        var target = transform.target;
        target.off('mouseup');
        fabricObjects[page.currentPage].getObjects().forEach(function (o) {
            if (o.id === target.id) {
                fabricObjects[page.currentPage].remove(o);
                fabricObjects[page.currentPage].renderAll();
            }
        });
        fabricObjects[page.currentPage].renderAll();
    }

    const eventConvertData = e => {
        let result = null;
        if (e.target.type === types.PEN_TOOL) {
            result = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    page: page.currentPage,
                    weight: e.target.strokeWidth,
                    color: e.target.stroke,
                },
                data: {
                    points: pathToCoordinate(e.target.path),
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
                    page: page.currentPage,
                    weight: e.target.strokeWidth,
                    color: e.target.stroke,
                },
                data: {
                    points: pathToCoordinate(e.target.path),
                    x: e.target.left,
                    y: e.target.top,
                },
            };
        }
        if (e.target.type === types.TEXT_TOOL) {
            result = {
                content_id: content.id,
                id: e.target.id,
                mode: toolBarOption.mode,
                attribute: {
                    page: page.currentPage,
                    color: e.target.fill,
                },
                data: {
                    x: e.target.left,
                    y: e.target.top,
                    text: e.target.text,
                    ratio: e.target.scaleX,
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

        fabricObjects[page.currentPage].add(rect);
        rect = null;
    };

    const handleAddText = event => {
        if (toolBarOption.option.text === '' || toolBarOption.option.text === undefined) return;

        let text = new fabric.Text(toolBarOption.option.text, {
            left: event.absolutePointer.x,
            top: event.absolutePointer.y,
            fill: toolBarOption.option.color,
            type: toolBarOption.mode,
            borderColor: '#FFFFFF',
            padding: 32,
        });
        renderObjectConrol(text);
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
    const addObject = (canvas, markup) => {
        let object = null;
        canvas.getObjects().forEach(function (o) {
            if (o.id === markup.id) {
                object = o;
            }
        });

        if (object === null) {
            if (markup.mode === types.WAND_TOOL) {
                object = new fabric.Path(coordinateToPath(markup.data.points), {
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
                object = new fabric.Path(coordinateToPath(markup.data.points), {
                    id: markup.id,
                    type: markup.mode,
                    strokeWidth: markup.attribute.weight,
                    stroke: markup.attribute.color,
                    strokeLineCap: 'round',
                    strokeLineJoin: 'round',
                    fill: null,
                    selectable: false,
                });
            }

            if (markup.mode === types.HIGHLIGHT_TOOL) {
                object = new fabric.Path(coordinateToPath(markup.data.points), {
                    id: markup.id,
                    type: markup.mode,
                    strokeWidth: markup.attribute.weight,
                    stroke: markup.attribute.color,
                    strokeLineCap: 'round',
                    strokeLineJoin: 'round',
                    fill: null,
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
                    borderColor: '#ffffff',
                    padding: 32,
                });
                renderObjectConrol(object);
            }
            canvas.add(object);
        }

        object.setCoords();

        object.set({
            scaleX: markup.data.ratio === undefined ? 1 : markup.data.ratio,
        });

        object.set({
            scaleY: markup.data.ratio === undefined ? 1 : markup.data.ratio,
        });

        canvas.renderAll();
    };

    const removeObject = (id, page) => {
        fabricObjects[page].getObjects().forEach(function (o) {
            if (o.id === id) {
                fabricObjects[page].remove(o);
            }
        });
    };
    /** remote object control */

    /** undo, redo, clean */
    const cleanObject = page => {
        try {
            fabricObjects[page].getObjects().forEach(function (o) {
                fabricObjects[page].remove(o);
            });
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    };

    const objectCompareProcess = (sourceArray, targetArray, mode) => {
        for (let i = 1; i <= Object.keys(fabricObjects).length; i++) {
            fabricObjects[i].off('object:added');
            fabricObjects[i].off('object:removed');
        }
        if (sourceArray.length === 0 && sourceArray.length < targetArray.length) {
            targetArray.forEach(element => {
                addMarkup(element);
                addObject(fabricObjects[element.attribute.page], element, 1);
            });
        } else if (sourceArray.length > targetArray.length && targetArray.length === 0) {
            clearMarkups({
                content_id: content.id,
                id: null,
                mode: types.CLEAN_TOOL,
                attribute: null,
                data: null,
            });
            cleanObject();
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            removeArray.forEach(element => {
                removeMarkup({
                    content_id: content.id,
                    id: element.id,
                    mode: mode,
                    attribute: null,
                    data: null,
                });
                removeObject(element.id);
            });
        } else if (
            sourceArray.length < targetArray.length ||
            sourceArray.length === targetArray.length
        ) {
            targetArray.forEach(element => {
                updateMarkup(element);
                addObject(fabricObjects[element.attribute.page], element, 1);
            });
        }
        fabricObjects[page.currentPage].on('object:added', handleAddedObject);
        fabricObjects[page.currentPage].on('object:removed', hadleRemoveObject);
    };

    const handleUndo = () => {
        dispatch(ActionCreators.undo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const PastMarkups = contentMarkups.past[contentMarkups.past.length - 1].content_markups;
        objectCompareProcess(PresentMarkups, PastMarkups, types.UNDO_TOOL);
    };

    const handleRedo = () => {
        dispatch(ActionCreators.redo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const FutureMarkups = contentMarkups.future[0].content_markups;
        objectCompareProcess(PresentMarkups, FutureMarkups, types.REDO_TOOL);
    };

    const handleReset = () => {
        const removeObject = contentMarkups.present.content_markups.filter(
            element => element.attribute.page === contentMarkup.content_markup.attribute.page,
        );
        removeObject.forEach(element => {
            dispatch(removeContentMarkUps(element.id));
        });

        clearMarkups({
            content_id: content.id,
            id: null,
            mode: types.CLEAN_TOOL,
            attribute: { page: page.currentPage },
            data: null,
        });
        cleanObject(page.currentPage);
    };
    /** End undo, redo, clean */

    const handleZoom = zoom => {
        setZoom(zoom);
        for (let i = 1; i <= Object.keys(fabricObjects).length; i++) {
            document.getElementById('page' + i).style.width =
                pdfViewerRef.current.clientWidth * zoom * 0.01 + 'px';
            document.getElementById('page' + i).style.height =
                pdfViewerRef.current.clientHeight * zoom * 0.01 + 'px';
            fabricObjects[i].zoomToPoint(
                {
                    x: fabricObjects[i].getCenter().left,
                    y: 0,
                },
                zoom * 0.01,
            );

            fabricObjects[i].renderAll.bind(fabricObjects[i]);
        }
    };

    return (
        <>
            <div className="PDFViewer" ref={pdfViewerRef} onScroll={scrollPage}></div>
            {isControl && (
                <ToolBar
                    toolType={types.PDF_TOOL}
                    content={content}
                    zoom={zoom}
                    totalPage={page.totalPage}
                    currentPage={page.currentPage}
                    onPage={handleControlPage}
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
