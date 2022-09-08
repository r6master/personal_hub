import * as React from 'react';
import '../../../../Style/Spaces.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import ToolBar from '../ToolBar/ToolBar';
import SubTextToolBar from '../ToolBar/SubTextToolBar';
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

const PDFViewer = props => {
    const { content, isControl, width, height, syncLoading, isFollow } = props;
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
    const [originImages, setOriginImages] = React.useState({});
    const [isLoading, setIsLoading] = React.useState(false);
    const [isScroll, setIsScroll] = React.useState(true);
    let lastClientX;
    let lastClientY;
    var isDrag = false;
    const [lastScrollY, setLastScrollY] = React.useState(0);
    const [offset, setOffset] = React.useState({});
    const [textSubToolOptionPosition, setTextSubToolOptionPosition] = React.useState({
        optionToolX: 0,
        optionToolY: 0,
    });
    const [textSubToolOption, setTextSubToolOption] = React.useState({
        isView: false,
        object: null,
    });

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
        window.addEventListener('resize', () => windowResizeCanvas(fabricObjects));
        // window.addEventListener('mouseup', () => {
        //     window.isDrag = false;
        // });
        // window.addEventListener('mousedown', () => {
        //     window.isDrag = true;
        // });
        return () => {
            dispatch(resetContentMarkUps());
            initTextSubToolOption();
            dispatch(resetContentMarkUps());
            dispatch(ActionCreators.clearHistory());
            window.removeEventListener('resize', windowResizeCanvas);
            delete window.laser;
            delete window.lastPoint;
        };
    }, []);

    React.useEffect(() => {
        if (!fabricObjects) return;
        window.addEventListener('resize', () => windowResizeCanvas(fabricObjects));
        return () => {
            window.removeEventListener('resize', windowResizeCanvas);
        };
    }, [fabricObjects]);

    // 초기 canvas가 생성되거나 control권한이 바뀌었을때 toolbar 초기화
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0) return;
        if (isControl) {
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: types.WAND_TOOL,
                    option: null,
                }),
            );
        } else {
            eventOff(fabricObjects[page.currentPage]);
            fabricObjects[page.currentPage].discardActiveObject();
        }
    }, [fabricObjects, isControl]);

    // control 동기화 logic
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0 || !isFollow) return;
        if (contentControl.control.content_id !== content.id) return;
        if (contentControl.control.mode === types.PAGE_TOOL) {
            let value = contentControl.control.data.page;
            setPage({
                ...page,
                currentPage: value,
            });
            window.location.href = '#page' + value;
        }
    }, [contentControl]);

    // markup 동기화 logic
    React.useEffect(() => {
        try {
            if (contentMarkup.content_markup.content_id !== content.id) return;
            if (contentMarkup.content_markup.mode === types.CLEAN_TOOL) {
                cleanObject();
                dispatch(resetSpaceContentMarkup(content.id));
                return;
            }

            fabricObjects[contentMarkup.content_markup.data.page].off('object:added');
            fabricObjects[contentMarkup.content_markup.data.page].off('object:removed');

            if (contentMarkup.content_markup.mode !== types.TEXT_TOOL) {
                fabricObjects[contentMarkup.content_markup.data.page].discardActiveObject();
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
                            contentMarkup.content_markup.data.page,
                            offset,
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
                    fabricObjects[contentMarkup.content_markup.data.page],
                    contentMarkup.content_markup,
                    offset,
                    zoom * 0.01,
                    originImages[contentMarkup.content_markup.data.page].width,
                    originImages[contentMarkup.content_markup.data.page].height,
                );
                dispatch(updateSpaceContentMarkup(contentMarkup.content_markup));
            }

            if (contentMarkup.content_markup.mode === types.ERASER_TOOL) {
                removeObject(
                    contentMarkup.content_markup.id,
                    contentMarkup.content_markup.data.page,
                );
                dispatch(removeSpaceContentMarkup(contentMarkup.content_markup));
            }
            if (fabricObjects[contentMarkup.content_markup.data.page]) {
                fabricObjects[contentMarkup.content_markup.data.page].on(
                    'object:added',
                    handleAddedObject,
                );
                fabricObjects[contentMarkup.content_markup.data.page].on(
                    'object:removed',
                    hadleRemoveObject,
                );
                fabricObjects[contentMarkup.content_markup.data.page].discardActiveObject();
                fabricObjects[contentMarkup.content_markup.data.page].renderAll();
            }

            if (contentMarkup.content_markup.data.page)
                handleControlPage(contentMarkup.content_markup.data.page);
        } catch (ex) {
            console.log(ex);
        }
    }, [contentMarkup]);

    //toolbar option이 변경되거나 pdf page가 변경되었을때 tool option 설정
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0 || !isControl) return;
        try {
            for (let i = 1; i <= Object.keys(fabricObjects).length; i++) {
                eventOff(fabricObjects[i]);

                if (toolBarOption.mode !== types.TEXT_TOOL) {
                    initTextSubToolOption();
                    fabricObjects[i].discardActiveObject();
                }

                if (toolBarOption.mode === types.WAND_TOOL) {
                    let data = {
                        content_id: content.id,
                        id: null,
                        mode: types.WAND_TOOL,
                        attribute: null,
                        data: { page: page.currentPage },
                    };
                    sendDataDataChannel(JSON.stringify(data));

                    //laser fade out 기능 개발중
                    fabricObjects[i].defaultCursor = 'crosshair';
                    fabricObjects[i].selection = false;
                    fabricObjects[i].on('mouse:up', handleLaserEnd);
                    fabricObjects[i].on('mouse:down', handleLaserStart);
                    fabricObjects[i].on('mouse:move', handleLaser);
                } else {
                    fabricObjects[i].on('object:added', handleAddedObject);
                    fabricObjects[i].on('object:removed', hadleRemoveObject);
                }

                if (toolBarOption.mode === types.HAND_TOOL) {
                    fabricObjects[i].discardActiveObject();
                    fabricObjects[i].defaultCursor = 'move';
                    fabricObjects[i].selection = false;

                    fabricObjects[i].on('mouse:up', handlePanEnd);
                    fabricObjects[i].on('mouse:down', handlePanStart);
                    fabricObjects[i].on('mouse:move', handlePan);
                }

                if (toolBarOption.mode === types.PEN_TOOL) {
                    fabricObjects[i].isDrawingMode = true;
                    fabricObjects[i].freeDrawingBrush = new fabric.PencilBrush(fabricObjects[i]);
                    var brush = fabricObjects[i].freeDrawingBrush;
                    brush.color = toolBarOption.option.color.colorCode;
                    brush.width = toolBarOption.option.weight * 4 + 5;
                }

                if (toolBarOption.mode === types.HIGHLIGHT_TOOL) {
                    fabricObjects[i].isDrawingMode = true;
                    fabricObjects[i].freeDrawingBrush = new fabric.PencilBrush(fabricObjects[i]);
                    var brush = fabricObjects[i].freeDrawingBrush;
                    brush.color = toolBarOption.option.color.colorACode;
                    brush.width = toolBarOption.option.weight * 4 + 15;
                }

                if (toolBarOption.mode === types.TEXT_TOOL) {
                    fabricObjects[i].off('object:added');
                    fabricObjects[i].off('object:removed');
                    fabricObjects[i].getObjects().forEach(function (o) {
                        if (o.type === types.TEXT_TOOL) {
                            o.set({
                                defaultCursor: 'move',
                                selectable: true,
                            });
                            fabricObjects[i].renderAll(fabricObjects[i]);
                        }
                    });
                    fabricObjects[i].on('mouse:up', handleAddText);
                    // fabricObjects[i].on('object:moving', handleTextTransform);
                }

                if (toolBarOption.mode === types.ERASER_TOOL) {
                    fabricObjects[i].freeDrawingBrush = new fabric.EraserBrush(fabricObjects[i]);
                    fabricObjects[i].freeDrawingBrush.width = 5;
                    fabricObjects[i].isDrawingMode = true;
                    fabricObjects[i].freeDrawingBrush.globalCompositeOperation = 'destination-out';
                    fabricObjects[i].on('erasing:end', ({ targets, drawables }) => {
                        targets.forEach(obj => {
                            fabricObjects[i].remove(obj);
                            dispatch(removeContentMarkUps(obj.id));
                        });
                    });
                }
            }
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    }, [toolBarOption, page.currentPage]);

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
                    fabricObjects[page.currentPage].renderAll();
                    handleObjectTransform({
                        target: {
                            ...textSubToolOption.object,
                            fontSize: textSubToolOption.object.fontSize,
                            canvas: fabricObjects[page.currentPage],
                        },
                    });
                }
            }
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    }, [toolBarOption]);

    const windowResizeCanvas = canvases => {
        if (!canvases) return;
        for (let i = 1; i <= Object.keys(canvases).length; i++) {
            if (!canvases[i]) return;
            if (!originImages[i]) continue;

            let ratio = 1;
            if (originImages[i].width > width) {
                ratio = width / originImages[i].width;
            }

            if (ratio * 100 < 10) return;

            setZoom(ratio * 100);

            canvases[i].setWidth(width);
            canvases[i].setHeight(height);

            let x = 0;
            let y = 0;

            if (document.getElementById('page' + i) !== null)
                document.getElementById('page' + i).style.height =
                    originImages[i].height * ratio + 10 + 'px';

            canvases[i].zoomToPoint(
                {
                    x: window.offset.x,
                    y: window.offset.y,
                },
                ratio,
            );

            canvases[i].renderAll(canvases[i]);
        }
    };

    const handleScrollPage = e => {
        if (!isScroll) {
            setIsScroll(true);
            return;
        }
        const scrollY = pdfViewerRef.current.scrollTop;

        // 이전의 스크롤 위치 비교
        const direction = scrollY > lastScrollY;
        setLastScrollY(scrollY);
        if (direction) {
            if (checkVisible(document.getElementById('page' + (page.currentPage + 1)), 'above')) {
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

            console.log(
                y < viewportHeight + scrolltop &&
                    y > scrolltop - elementHeight + elementHeight * zoom * 0.01,
            );
            console.log(y);
            console.log(scrolltop);
            console.log(elementHeight);
            console.log(scrolltop - elementHeight);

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
        canvas.requestRenderAll();
        canvas.isDrawingMode = false;
        canvas.selection = false;
        canvas.getObjects().forEach(function (o) {
            o.set({
                defaultCursor: 'default',
                selectable: false,
            });
        });
    };

    /** pdf render logic */
    const getPdfHandler = () => {
        return window['pdfjs-dist/build/pdf'];
    };

    // pdf page render
    const renderPDF = async () => {
        try {
            setIsLoading(true);
            syncLoading(true);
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
                        div.name = 'page' + i;
                        if (!pdfViewerRef.current) return;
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

                            if (i === pdf.numPages) {
                                setIsLoading(false);
                                syncLoading(false);
                            }
                        });
                    });
                }
            });
        } catch (ex) {
            console.log(ex.message);
        }
    };
    // fabric canvas render
    const initFabric = (pdfjsLib, index, object, totalPage) => {
        try {
            let result = fabricObjects;
            let images = originImages;
            var background = object.toDataURL('image/png', 0.5);
            var canvas = new fabric.Canvas(object.id, {
                width: width,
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
                    if (image.width > width) {
                        ratio = height / image.width;
                    }

                    setZoom(ratio * 100);

                    canvas.add(image);

                    let x = (width - image.width * ratio) / 2;
                    let y = 0;

                    canvas.zoomToPoint(
                        {
                            x: x,
                            y: y,
                        },
                        ratio,
                    );

                    image.set({
                        left: image.left + x,
                    });

                    setOffset({
                        x: x,
                        y: y,
                    });

                    window.offset = {
                        x: x,
                        y: y,
                    };

                    if (document.getElementById('page' + index) !== null)
                        document.getElementById('page' + index).style.height =
                            image.height * ratio + 10 + 'px';

                    if (index === 1) {
                        dispatch(resetContentMarkUps());
                    }
                    canvas.off('object:added');
                    let markups = content.markups.filter(element =>
                        typeof element === 'string'
                            ? JSON.parse(element).data.page === index
                            : element.data.page === index,
                    );

                    markups.map(element => {
                        let markup = typeof element === 'string' ? JSON.parse(element) : element;
                        let markup_data = {
                            content_id: content.id,
                            id: markup.id,
                            mode: markup.mode,
                            attribute: markup.attribute,
                            data: markup.data,
                        };
                        addObject(
                            canvas,
                            markup_data,
                            { x: x, y: y },
                            ratio,
                            image.width,
                            image.height,
                        );
                        dispatch(addContentMarkUps(markup_data));
                    });

                    canvas.renderAll();
                    result[index] = canvas;
                    images[index] = image;
                    setFabricObjects({ ...result });
                },
                { crossOrigin: 'anonymous' },
            );
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    }; /**End pdf render logic */

    //object 등록 event
    const handleAddedObject = e => {
        if (toolBarOption.mode === types.TEXT_TOOL) return;
        let page = Number(e.target.canvas.getElement().id.replace(/[^0-9]/g, ''));
        e.target.set({
            id: uuid_v4(),
            type: toolBarOption.mode,
            selectable: false,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            absolutePositioned: true,
        });

        fabricObjects[page].renderAll();

        let markup_data = eventConvertData(e);
        addMarkup(markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    const hadleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            content_id: content.id,
            id: e.target.id,
            mode: types.ERASER_TOOL,
            attribute: null,
            data: { page: page.currentPage },
        };
        removeMarkup(markup_data);
    };

    //page move event
    const handleControlPage = value => {
        try {
            setIsScroll(false);
            setPage({
                ...page,
                currentPage: parseInt(value),
            });

            setContentControl({
                ...contentControl,
                page: value,
            });

            if (document.getElementById('page-' + content.id + '-' + value)) {
                window.location.href = '#page-' + content.id + '-' + value;
            } else {
                pdfViewerRef.current.scrollTop =
                    (parseInt(value) - 1) * originImages[page.currentPage].height * (zoom * 0.01);
            }

            if (isControl) sendSyncPageControl(parseInt(value));
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    };

    const sendSyncPageControl = value => {
        let control_data = null;
        control_data = {
            content_id: content.id,
            id: null,
            mode: types.PAGE_TOOL,
            data: { page: value },
        };
        addControl(control_data);

        window.location.href = '#page' + value;
    };

    /**local object add function */
    const handleObjectTransform = e => {
        if (e === undefined) return;
        let page = Number(e.target.canvas.getElement().id.replace(/[^0-9]/g, ''));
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
                x: target.left - offset.x,
                y: target.top - offset.y,
                text: target.text.split('\n'),
                pt: target.fontSize * target.scaleX,
                page: page,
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
        fabricObjects[page.currentPage].off('object:modified');
        const target = transform.target;
        target.off('mouseup');
        hadleRemoveObject({ target: target });
    }

    const initTextSubToolOption = () => {
        setTextSubToolOption({
            ...textSubToolOption,
            isView: false,
            object: null,
        });
    };

    const eventConvertData = e => {
        let result = null;
        let page = e.target.canvas.getElement().id.replace(/[^0-9]/g, '');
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
                    page: parseInt(page),
                    points: pathToCoordinate(e.target.path, offset),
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
                    page: parseInt(page),
                    points: pathToCoordinate(e.target.path, offset),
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
            for (let i = 1; i <= Object.keys(fabricObjects).length; i++) {
                fabricObjects[i].relativePan(delta);
                if (fabricObjects[i].trigger) {
                    fabricObjects[i].trigger('moved');
                }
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

    const drawLaser = (x, y, page) => {
        if (!fabricObjects[page]) return;
        window.laser.push(x);
        window.laser.push(y);
        if (window.laser.length > 2) {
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
                fabricObjects[page].add(path);
                path.animate('opacity', '0', {
                    duration: types.LASER_ANIMATION_DURATION,
                    onChange: fabricObjects[page].renderAll.bind(fabricObjects[page]),
                    onComplete: function () {
                        fabricObjects[page].remove(path);
                    },
                });
                fabricObjects[page].renderAll();
                window.lastPoint = [x, y];
                window.laser = [];
            }, types.LASER_DRAW_DURATION);
        }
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
                    x: event.absolutePointer.x - offset.x,
                    y: event.absolutePointer.y - offset.y,
                },
                page: page.currentPage,
            },
        };
        sendDataDataChannel(JSON.stringify(data));
    };

    const handleLaser = event => {
        if (!isDrag) return;
        drawLaser(event.absolutePointer.x, event.absolutePointer.y, page.currentPage, {
            x: 0,
            y: 0,
        });

        let eventType = types.POINTING.find(element => element.type === 'mousemove');
        let data = {
            content_id: content.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x - offset.x,
                    y: event.absolutePointer.y - offset.y,
                },
                page: page.currentPage,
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
                    x: event.absolutePointer.x - offset.x,
                    y: event.absolutePointer.y - offset.y,
                },
                page: page.currentPage,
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
        });
    };

    const handleAddText = event => {
        if (!event.absolutePointer) return;
        fabricObjects[page.currentPage].off('object:modified');
        if (event.target !== null) {
            if (event.target.type !== types.TEXT_TOOL) {
                initTextSubToolOption();
                return;
            }
            fabricObjects[page.currentPage].on('object:modified', e =>
                handleObjectTransform(e.transform),
            );
            handleTextTransform(event);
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
            lockScalingFlip: true,
            fontFamily: 'Noto Sans',
        });

        renderObjectConrol(target);
        fabricObjects[page.currentPage].add(target);
        fabricObjects[page.currentPage].setActiveObject(target);
        target.enterEditing();

        target.on('editing:exited', () => {
            let page = Number(target.canvas.getElement().id.replace(/[^0-9]/g, ''));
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
                        x: target.left - offset.x,
                        y: target.top - offset.y,
                        text: target.text.split('\n'),
                        pt: target.fontSize * target.scaleX,
                        page: parseInt(page),
                    },
                };
                addMarkup(markup_data);
                dispatch(addContentMarkUps(markup_data));
            } else {
                fabricObjects[page].remove(target);
            }
            fabricObjects[page].renderAll();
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
                obj.set({
                    left: obj.left - offset.x,
                    top: obj.top - offset.y,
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
                object = new fabric.Text(markup.data.text.join('\n'), {
                    id: markup.id,
                    type: markup.mode,
                    fill: colorTypeToColor(markup.attribute.color).colorCode,
                    top: markup.data.y + offset.y,
                    left: markup.data.x + offset.x,
                    borderColor: '#ffffff',
                    textAlign: markup.attribute.align,
                    lockScalingFlip: true,
                    selectable: true,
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
                obj.set({
                    left: obj.left + offset.x,
                    top: obj.top + offset.y,
                });
            }
        });

        canvas.renderAll();
    };

    const removeObject = (id, page) => {
        initTextSubToolOption();
        fabricObjects[page].getObjects().forEach(function (o) {
            if (o.id === id) {
                fabricObjects[page].remove(o);
                fabricObjects[page].renderAll();
            }
        });
    };
    /** remote object control */

    /** undo, redo, clean */
    const cleanObject = () => {
        try {
            dispatch(ActionCreators.clearHistory());
            for (let i = 1; i <= Object.keys(fabricObjects).length; i++) {
                fabricObjects[i].getObjects().forEach(function (o) {
                    if (o.type !== types.IMAGE_TOOL) fabricObjects[i].remove(o);
                });
            }
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    };

    const objectCompareProcess = (sourceArray, targetArray, mode) => {
        for (let i = 1; i <= Object.keys(fabricObjects).length; i++) {
            fabricObjects[i].off('object:added');
            fabricObjects[i].off('object:removed');
            fabricObjects[i].discardActiveObject();
        }
        if (
            (sourceArray.length === 0 && sourceArray.length < targetArray.length) ||
            sourceArray.length < targetArray.length
        ) {
            targetArray.forEach(element => {
                addMarkup(element);
                if (fabricObjects[element.data.page])
                    addObject(fabricObjects[element.data.page], element);
            });
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            removeArray.forEach(element => {
                removeMarkup({ ...element, mode: types.ERASER_TOOL });
                removeObject(element.id, element.data.page);
            });
        } else if (sourceArray.length === targetArray.length) {
            targetArray.forEach(element => {
                updateMarkup(element);
                addObject(fabricObjects[element.data.page], element);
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
        initTextSubToolOption();
        fabricObjects[page.currentPage].discardActiveObject();
    };

    const handleRedo = () => {
        dispatch(ActionCreators.redo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const FutureMarkups = contentMarkups.future[0].content_markups;
        objectCompareProcess(PresentMarkups, FutureMarkups, types.REDO_TOOL);
        initTextSubToolOption();
        fabricObjects[page.currentPage].discardActiveObject();
    };

    const handleReset = () => {
        const removeObject = contentMarkups.present.content_markups.filter(
            element => element.data.page === page.currentPage,
        );
        removeObject.forEach(element => {
            dispatch(removeContentMarkUps(element.id));
        });

        clearMarkups({
            content_id: content.id,
            id: null,
            mode: types.CLEAN_TOOL,
            attribute: null,
            data: null,
        });
    };
    /** End undo, redo, clean */

    const handleZoom = zoom => {
        setZoom(zoom);
        for (let i = 1; i <= Object.keys(fabricObjects).length; i++) {
            document.getElementById('page' + i).style.height =
                originImages[i].height * (zoom * 0.01) + 10 + 'px';

            fabricObjects[i].setHeight(originImages[i].height * (zoom * 0.01));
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

    // const handleCanvasMouseMove = event => {
    //     if (!window.isDrag || !textSubToolOption.isView) return;
    //     setTextSubToolOptionPosition({
    //         optionToolX: event.clientX - pdfViewerRef.current.getBoundingClientRect().left - 150,
    //         optionToolY: event.clientY - pdfViewerRef.current.getBoundingClientRect().top - 100,
    //     });
    // };

    return (
        <>
            <div
                className="PDFViewer"
                ref={pdfViewerRef}
                onScroll={handleScrollPage}
                /*onMouseMove={handleCanvasMouseMove}*/
            ></div>
            {/* {toolBarOption.mode === types.TEXT_TOOL && textSubToolOption.isView && (
                <SubTextToolBar
                    objectHeight={textSubToolOption.object.height}
                    viewerBoundInfo={pdfViewerRef.current.getBoundingClientRect()}
                    canvasBoundInfo={document
                        .getElementById('page-' + page.currentPage + '-canvas')
                        .getBoundingClientRect()}
                    optionToolX={textSubToolOptionPosition.optionToolX}
                    optionToolY={textSubToolOptionPosition.optionToolY}
                />
            )} */}
            {Object.keys(toolBarOption).length !== 0 && isControl && (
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
                    orginWidth={width}
                />
            )}
            {isLoading && <PageLoading />}
        </>
    );
};

export default PDFViewer;
