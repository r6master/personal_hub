import * as React from 'react';
import '../../Style/Space.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import ToolBar from '../ToolBar/ToolBar';
import { addControl, removeMarkup, addMarkup, updateMarkup } from '../../socket';
import {
    setSpaceContentControlPage,
    setSpaceContentControlZoom,
    removeContentMarkUps,
    addContentMarkUps,
    updateContentMarkUps,
    setSpaceToolBar,
} from '../../../../actions';
import {
    coordinateToPathRatio,
    pathToCoordinateRatio,
    colorCodeToColor,
    colorTypeToColor,
} from '../../../../utils/convertDrawValue';
import { isMobile } from 'react-device-detect';
import { v4 as uuid_v4 } from 'uuid';

const PDFViewer = props => {
    const { content, isControl, isFollow } = props;
    const dispatch = useDispatch();
    const pdfViewerRef = React.useRef();
    const [currentLoacalControl, setCurrentLoacalControl] = React.useState({
        page: 0,
        zoom: 0,
        pan: { x: 0, y: 0 },
    });
    const toolbar = useSelector(state => state.space.toolbar);
    const [fabricObjects, setFabricObjects] = React.useState({});
    const [totalPage, setTotalPage] = React.useState(0);
    const [stdRatio, setStdRatio] = React.useState(1);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
    });
    const pageInfo = React.useRef({
        totalPage: 0,
        currentPage: 0,
        currentScrollY: 0,
    });
    const originImages = React.useRef({});
    const pdfDoc = React.useRef();
    const laser = React.useRef([]);
    const lastPoint = React.useRef([]);
    let pos = { top: 0, left: 0, x: 0, y: 0 };
    let pdfjsLib = window['pdfjs-dist/build/pdf'];
    pdfjsLib.GlobalWorkerOptions.workerSrc = '//mozilla.github.io/pdf.js/build/pdf.worker.js';

    let pageRendering = false,
        pageNumPending = null,
        totalHeight = 0;
    let isDrag = false;
    let isRendering = false;
    const bufferSendRate = 100; //0.1sec
    let laserBuffer = {};

    const [isScroll, setIsScroll] = React.useState(true);

    //pdf가 열렸을 때 initialize pdf
    React.useEffect(() => {
        //1.page scroll 생성 및 총 page 정보 가져오기
        initPdfInfo();

        //2.tool mapping
    }, []);

    //control 동기화
    React.useEffect(() => {
        if (isControl) return;
        if (currentLoacalControl.page !== content.control.page) {
            if (totalPage === 0) return;
            queueRenderPage(content.control.page);
        }
        if (currentLoacalControl.zoom !== content.control.zoom) {
        }
        if (
            currentLoacalControl.pan.x !== content.control.pan.x ||
            currentLoacalControl.pan.y !== content.control.pan.y
        ) {
        }
    }, [content.control]);

    //pdf가 activate 되었을때
    React.useEffect(() => {
        //1.page rendering
        //2.event handler
    }, [content.activate]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
        //1.event handler
    }, []);

    //markup 변경이 일어났을때
    React.useEffect(() => {
        //1.변경사항 확인
        //2.변경된 markup출력
    }, []);

    //control 변경이 일어났을때
    React.useEffect(() => {
        //1.변경사항 확인
        //2.변경된 control적용
    }, []);

    //control 권한에 대한 변경이 일어났을때
    React.useEffect(() => {
        //1.page rendering
        //2.event handler
    }, [isControl]);

    const initPdfInfo = async () => {
        let div = document.createElement('div');
        div.className = `ScrollFrame`;
        div.id = `scroll-${content.id}`;
        pdfViewerRef.current.appendChild(div);

        const loadingTask = pdfjsLib.getDocument(content.info.url);
        let images = {};
        loadingTask.promise.then(pdf => {
            pdfDoc.current = pdf;
            setTotalPage(pdf.numPages);

            for (let i = 1; i <= pdf.numPages; i++) {
                pdf.getPage(i).then(element => {
                    try {
                        const scale = '1';
                        const viewport = element.getViewport({
                            scale: scale,
                        });
                        totalHeight += viewport.height || viewport.viewBox[3];
                        images[i] = {
                            width: viewport.width || viewport.viewBox[2],
                            height: viewport.height || viewport.viewBox[3],
                        };

                        if (i === pdf.numPages) {
                            originImages.current = { ...images };

                            let ratio = 1;
                            let width =
                                document.getElementsByClassName('ContentsScreen')[0] &&
                                document.getElementsByClassName('ContentsScreen')[0].clientWidth;
                            let height =
                                document.getElementsByClassName('ContentsScreen')[0] &&
                                document.getElementsByClassName('ContentsScreen')[0].clientHeight;

                            if (originImages.current[1].width > originImages.current[1].height) {
                                ratio = width / originImages.current[1].width;
                                if (originImages.current[1].height * ratio > height) {
                                    ratio = height / originImages.current[1].height;
                                }
                            }

                            if (originImages.current[1].height > originImages.current[1].width) {
                                ratio = height / originImages.current[1].height;
                                if (originImages.current[1].width * ratio > width) {
                                    ratio = width / originImages.current[1].width;
                                }
                            }
                            setStdRatio(ratio);
                            if (content.control.zoom) {
                                ratio = ratio * (content.control.zoom * 0.01);
                            }

                            div.style.width =
                                document.getElementsByClassName('ContentsScreen')[0] &&
                                document.getElementsByClassName('ContentsScreen')[0].clientWidth +
                                    'px';
                            div.style.height = totalHeight * ratio + 'px';
                            div.style.zIndex = toolbar.mode === types.HAND_TOOL ? 2 : 0;

                            dispatch(setSpaceContentControlZoom(content.id, ratio * 100));

                            setTimeout(() => {
                                syncPan(content.control.page, content.control.pan, ratio);
                            }, [500]);

                            let page = null;
                            if (content.control.page) {
                                page = content.control.page;
                            } else {
                                page = 1;
                            }
                            checkRenderPage(pdf.numPages, page, ratio, false);
                        }
                    } catch (e) {
                        if (process.env.REACT_APP_START_TYPE === 'development') {
                            console.log('[ERROR] ' + e.message);
                        }
                    }
                });
            }
        });
    };

    const checkRenderPage = async (totalPage, num, ratio, isZoomMode) => {
        let tempDiv = document.getElementsByClassName('pdf-canvas-' + content.id);
        let pageNums = [];
        let currentPage = num;

        if (totalPage <= 5) {
            for (let i = 1; i <= totalPage; i++) {
                pageNums.push(i);
            }
        } else {
            if (currentPage < 4) {
                pageNums = [1, 2, 3, 4, 5];
            }

            if (currentPage >= 4) {
                pageNums = [
                    currentPage - 2,
                    currentPage - 1,
                    currentPage,
                    currentPage + 1,
                    currentPage + 2,
                ];
            }
            if (currentPage >= totalPage - 4) {
                pageNums = [totalPage - 4, totalPage - 3, totalPage - 2, totalPage - 1, totalPage];
            }
        }

        let fabricNums = Object.keys(tempDiv).map((key, value) => {
            let page = Number(
                tempDiv[value].id.replace('page-' + content.id + '-').replace(/[^0-9]/g, ''),
            );
            return page;
        });

        let addPage = isZoomMode ? pageNums : pageNums.filter(x => !fabricNums.includes(x));

        let removePage = isZoomMode ? fabricNums : fabricNums.filter(x => !pageNums.includes(x));

        for (let key of removePage) {
            if (fabricObjects[key]) {
                if (fabricObjects[key].getContext()) {
                    fabricObjects[key].setWidth(1);
                    fabricObjects[key].setHeight(1);
                    fabricObjects[key].getContext().clearRect(0, 0, 1, 1);
                }
                delete fabricObjects[key];
            }

            if (document.getElementById('page-' + content.id + '-' + key))
                document.getElementById('page-' + content.id + '-' + key).remove();
        }

        for (let key of addPage) {
            renderPage(key, ratio);
        }
    };

    const renderPage = async (num, ratio) => {
        pageRendering = true;
        // Using promise to fetch the page
        if (!pdfDoc.current) return;
        pdfDoc.current.getPage(num).then(async function (page) {
            var viewport = page.getViewport({ scale: ratio });
            const canvas = document.createElement('canvas');
            canvas.id = 'page-' + content.id + '-' + num + '-canvas';
            const ctx = canvas.getContext('2d');
            canvas.height = viewport.height || viewport.viewBox[3]; /* viewport.height is NaN */
            canvas.width = viewport.width || viewport.viewBox[2]; /* viewport.width is also NaN */

            // Render PDF page into canvas context
            var renderContext = {
                canvasContext: ctx,
                viewport: viewport,
            };
            var renderTask = page.render(renderContext);
            // Wait for rendering to finish
            renderTask.promise.then(function () {
                let div = document.createElement('div');
                div.className = `pdf-canvas pdf-canvas-${content.id}`;
                div.id = 'page-' + content.id + '-' + num;
                div.style.transform = `translateY(${
                    (num - 1) * originImages.current[num].height * ratio
                }px)`;
                pdfViewerRef.current.appendChild(div);
                div.appendChild(canvas);

                initFabric(num, canvas, canvas.toDataURL());
                pageRendering = false;
                if (pageNumPending !== null) {
                    // New page rendering is pending
                    renderPage(pageNumPending, ratio);
                    pageNumPending = null;
                }
            });
        });
    };

    // fabric canvas render
    const initFabric = (num, object, url) => {
        try {
            let result = fabricObjects;
            let width =
                document.getElementsByClassName('ContentsScreen')[0] &&
                document.getElementsByClassName('ContentsScreen')[0].clientWidth;

            let canvas = new fabric.Canvas(object.id, {
                width: width,
            });

            fabric.Image.fromURL(
                url,
                function (img) {
                    canvas.off('object:added');

                    let image = img;
                    image.set('selectable', false);
                    image.set('evented', false);
                    image.set('erasable', false);
                    image.set('temporary', false);

                    canvas.add(image);
                    canvas.setWidth(image.width);
                    canvas.setHeight(image.height);

                    if (document.getElementById('page-' + content.id + '-' + num)) {
                        document.getElementById('page-' + content.id + '-' + num).style.width =
                            image.width + 'px';
                        document.getElementById('page-' + content.id + '-' + num).style.height =
                            image.height + 'px';
                        document.getElementById(
                            'page-' + content.id + '-' + num,
                        ).style.transform = `translateY(${(num - 1) * image.height + num}px)`;
                        if (width < image.width) {
                            document.getElementById('page-' + content.id + '-' + num).style.left =
                                '0px';
                        }

                        if (width >= image.width) {
                            document.getElementById('page-' + content.id + '-' + num).style.left =
                                '50%';
                            document.getElementById(
                                'page-' + content.id + '-' + num,
                            ).style.transform =
                                document.getElementById('page-' + content.id + '-' + num).style
                                    .transform + ' translateX(-50%)';
                        }
                    }

                    canvas.off('object:added');

                    if (content.markups && content.markups.length > 0) {
                        let markups = content.markups.filter(element => element.data.page === num);
                        markups.map(element => {
                            let markup =
                                typeof element === 'string' ? JSON.parse(element) : element;
                            let markup_data = {
                                content_id: content.id,
                                id: markup.id,
                                mode: markup.mode,
                                attribute: markup.attribute,
                                data: markup.data,
                            };
                            addObject(canvas, markup_data, markup.data.page);
                        });
                    }
                    setToolEventHandler(types.WAND_TOOL, canvas);
                    canvas.renderAll();
                    result[num] = canvas;
                    setFabricObjects({ ...result });
                },
                { crossOrigin: 'anonymous' },
            );
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const queueRenderPage = num => {
        if (pageRendering) {
            pageNumPending = num;
        } else {
            checkRenderPage(totalPage, num, content.control.zoom * 0.01, false);
        }
    };

    const renderingManager = object => {
        if (object.data && !isRendering) {
            drawLaser(object.data, object.page);
        } else {
            console.log('currently something is rendering, skipping it');
        }
    };

    const syncPan = (currentPage, point_ratio, ratio) => {
        handleControlPage(currentPage);

        const rtCenterW = pdfViewerRef.current.clientWidth / pdfViewerRef.current.scrollWidth / 2;

        let scrollTop =
            (currentPage - 1) * originImages.current[currentPage].height * ratio +
            currentPage +
            point_ratio.y * originImages.current[currentPage].height * ratio;

        if (scrollTop < 0) {
            scrollTop = 0;
        }

        pdfViewerRef.current.scrollTop = scrollTop;
        pdfViewerRef.current.scrollLeft =
            (point_ratio.x - rtCenterW) * pdfViewerRef.current.scrollWidth;

        pageInfo.current = {
            ...pageInfo.current,
            currentPage: currentPage,
            currentScrollY: pdfViewerRef.current.scrollTop,
        };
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

    const handleControlPage = value => {
        try {
            setIsScroll(false);
            pageInfo.current = {
                ...pageInfo.current,
                currentPage: parseInt(value),
            };

            if (document.getElementById('page-' + content.id + '-' + value)) {
                window.location.href = '#page-' + content.id + '-' + value;
            } else {
                pdfViewerRef.current.scrollTop =
                    (parseInt(value) - 1) *
                    originImages.current[content.control.page].height *
                    (content.control.zoom * 0.01);
            }

            if (totalPage > 0) {
                queueRenderPage(value);
            }

            dispatch(setSpaceContentControlPage(content.id, value));

            if (isControl) sendSyncPageControl(parseInt(value));
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const handleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            content_id: content.id,
            id: e.target.id,
            mode: types.ERASER_TOOL,
            attribute: null,
            data: { page: pageInfo.current.currentPage },
        };
        removeMarkup(types.MARKUP_REMOVE, markup_data);
    };

    const handleAddedObject = e => {
        if (toolbar.mode === types.TEXT_TOOL) return;
        let page = Number(
            e.target.canvas
                .getElement()
                .id.replace('page-' + content.id + '-')
                .replace(/[^0-9]/g, ''),
        );
        e.target.set({
            id: uuid_v4(),
            type: e.target.type,
            selectable: false,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            absolutePositioned: true,
        });

        fabricObjects[page].renderAll();

        let markup_data = eventConvertData(e);
        addMarkup(types.MARKUP_LINE, markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    const eventConvertData = e => {
        let result = null;
        let page = e.target.canvas
            .getElement()
            .id.replace('page-' + content.id + '-')
            .replace(/[^0-9]/g, '');
        if (e.target.type === types.PEN_TOOL) {
            result = {
                content_id: content.id,
                id: e.target.id,
                mode: e.target.type,
                attribute: {
                    weight: (e.target.strokeWidth - 5) / 4,
                    color: colorCodeToColor(e.target.stroke).type,
                },
                data: {
                    page: parseInt(page),
                    points: pathToCoordinateRatio(
                        e.target.path,
                        originImages[page].width,
                        originImages[page].height,
                    ),
                },
            };
        }
        if (e.target.type === types.HIGHLIGHT_TOOL) {
            result = {
                content_id: content.id,
                id: e.target.id,
                mode: e.target.type,
                attribute: {
                    weight: (e.target.strokeWidth - 15) / 4,
                    color: colorCodeToColor(e.target.stroke).type,
                },
                data: {
                    page: parseInt(page),
                    points: pathToCoordinateRatio(
                        e.target.path,
                        originImages[page].width,
                        originImages[page].height,
                    ),
                },
            };
        }
        return result;
    };

    const sendSyncPageControl = value => {
        let control_data = {
            content_id: content.id,
            id: null,
            mode: types.PAN,
            data: {
                page: value,
                point_ratio: {
                    x: 0,
                    y: 0,
                },
            },
        };
        addControl(types.PAN, control_data);
    };

    const handleObjectTransform = e => {
        if (e === undefined) return;
        let page = Number(
            e.target.canvas
                .getElement()
                .id.replace('page-' + content.id + '-')
                .replace(/[^0-9]/g, ''),
        );
        let target = e.target;
        let markup_data = {
            content_id: content.id,
            id: target.id,
            mode: e.target.type,
            attribute: {
                color: colorCodeToColor(target.fill).type,
                align: target.textAlign,
            },
            data: {
                x: target.left / originImages[parseInt(page)].width,
                y: target.top / originImages[parseInt(page)].height,
                text: target.text.split('\n'),
                pt: target.fontSize * target.scaleX,
                page: page,
            },
        };

        updateMarkup(types.MARKUP_TEXT, { ...markup_data, mode: target.type });
        dispatch(updateContentMarkUps(markup_data));
    };

    const handleAddText = event => {
        if (!event.absolutePointer) return;
        if (fabricObjects[pageInfo.current.currentPage])
            fabricObjects[pageInfo.current.currentPage].off('object:modified');
        if (event.target !== null) {
            fabricObjects[pageInfo.current.currentPage].on('object:modified', e =>
                handleObjectTransform(e.transform),
            );
            dispatch(
                setSpaceToolBar({
                    type: 'mode',
                    mode: types.TEXT_TOOL,
                    option: {
                        align: event.target.textAlign,
                        color: colorCodeToColor(event.target.fill),
                    },
                }),
            );
            return;
        }
    };

    /** remote object control */
    const addObject = (canvas, markup, page) => {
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
                        originImages.current[page].width,
                        originImages.current[page].height,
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
                        originImages.current[page].width,
                        originImages.current[page].height,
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
                        originImages.current[page].width,
                        originImages.current[page].height,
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
                    top: markup.data.y * originImages.current[page].height,
                    left: markup.data.x * originImages.current[page].width,
                    borderColor: '#ffffff',
                    textAlign: markup.attribute.align,
                    lockScalingFlip: true,
                    selectable: true,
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

        canvas.renderAll();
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
        fabricObjects[pageInfo.current.currentPage].off('object:modified');
        const target = transform.target;
        target.off('mouseup');
        handleRemoveObject({ target: target });
    }

    const handleScrollPage = e => {
        pageInfo.current = {
            ...pageInfo.current,
            currentScrollY: pdfViewerRef.current.scrollTop,
        };

        try {
            if (!isScroll) {
                setIsScroll(true);
                return;
            }

            if (isControl) {
                sendPanData();
            }

            const scrollY = pdfViewerRef.current.scrollTop;
            const screenHeight = pdfViewerRef.current.clientHeight * 0.3;
            let currentPage = content.control.page;
            //let totalPage = totalPage;

            const currentPagePosition =
                (currentPage - 1) *
                    originImages.current[currentPage].height *
                    (content.control.zoom * 0.01) -
                screenHeight;
            const nextPagePosition =
                currentPage + 1 >= totalPage
                    ? currentPage *
                          originImages.current[totalPage].height *
                          (content.control.zoom * 0.01) -
                      screenHeight
                    : currentPage *
                          originImages.current[currentPage + 1].height *
                          (content.control.zoom * 0.01) -
                      screenHeight;
            // 이전의 스크롤 위치 비교
            if (!(scrollY > currentPagePosition && scrollY < nextPagePosition)) {
                let tempPage = currentPage;
                if (scrollY >= nextPagePosition) {
                    tempPage = currentPage >= totalPage ? totalPage : currentPage + 1;
                } else {
                    tempPage = currentPage <= 1 ? 1 : currentPage - 1;
                }
                pageInfo.current = {
                    ...pageInfo.current,
                    currentPage: tempPage,
                };
                dispatch(setSpaceContentControlPage(content.id, tempPage));
                queueRenderPage(tempPage);
            }
        } catch (ex) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const sendPanData = () => {
        const rtCenterW = pdfViewerRef.current.clientWidth / pdfViewerRef.current.scrollWidth / 2;

        let page = content.control.page;

        const pageHeight =
            (page - 1) * originImages.current[page].height * content.control.zoom * 0.01;

        const imageHeight = originImages.current[page].height * content.control.zoom * 0.01;

        let pointRatioY = (pdfViewerRef.current.scrollTop - pageHeight) / imageHeight;
        console.log(
            `(pdfViewerRef.current.scrollTop(${pdfViewerRef.current.scrollTop}) - pageHeight(${pageHeight})) / imageHeight(${imageHeight})`,
        );

        if (pointRatioY > 1) {
            pointRatioY = pointRatioY - 1;
            page += 1;
        }

        let control_data = {
            content_id: content.id,
            mode: types.PAN,
            data: {
                page: page,
                point_ratio: {
                    x:
                        pdfViewerRef.current.scrollLeft / pdfViewerRef.current.scrollWidth +
                        rtCenterW,
                    y: pointRatioY,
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

        document.getElementById(`scroll-${content.id}`).style.cursor = 'grab';
    };

    const mouseMoveHandler = function (e) {
        // How far the mouse has been moved
        let dx = 0;
        let dy = 0;

        if (e.type === 'touchmove') {
            dx = e.targetTouches[0].clientX - pos.x;
            dy = e.targetTouches[0].clientY - pos.y;
        } else {
            dx = e.clientX - pos.x;
            dy = e.clientY - pos.y;
        }

        // Scroll the element
        pdfViewerRef.current.scrollTop = pos.top - dy;
        pdfViewerRef.current.scrollLeft = pos.left - dx;
        pageInfo.current = {
            ...pageInfo.current,
            currentScrollY: pdfViewerRef.current.scrollTop,
        };
        sendPanData();
    };

    /**laser 기능*/
    const initLaserBuffer = (contentID, page, mode) => {
        laserBuffer = {};

        //init
        laserBuffer.data = [];
        laserBuffer.lastPoint = null;
        laserBuffer.sendIntervalObject = null;

        //set additional info
        if (contentID && page && mode) {
            laserBuffer.content_id = contentID;
            laserBuffer.page = page;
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

    const startLaserBufferSender = (contentID, page, mode) => {
        initLaserBuffer(contentID, page, mode);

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

    const drawLaserStart = (x, y) => {
        lastPoint.current = [];
        laser.current = [];
        laser.current.push(x);
        laser.current.push(y);
    };

    const drawLaser = (pathArray, drawPage) => {
        try {
            let page = parseInt(drawPage);
            if (!fabricObjects[page]) return;

            if (!laser.current) laser.current = [];

            laser.current = pathArray.flat();

            if (laser.current.length > 2) {
                isRendering = true;

                let arrPoint = lastPoint.current.concat(laser.current);

                let path = new fabric.Path(
                    coordinateToPathRatio(
                        arrPoint,
                        originImages[page].width,
                        originImages[page].height,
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
                fabricObjects[page].add(path);
                path.animate('opacity', '0', {
                    duration: 200,
                    onChange: fabricObjects[page].renderAll.bind(fabricObjects[page]),
                    onComplete: function () {
                        if (path.temporary === true) fabricObjects[page].remove(path);
                    },
                });
                fabricObjects[page].renderAll();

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
        const page = event.e.target.offsetParent.offsetParent.id
            .replace('page-' + content.id + '-')
            .replace(/[^0-9]/g, '');

        if (!page) return;

        const x = event.absolutePointer.x / originImages[page].width;
        const y = event.absolutePointer.y / originImages[page].height;

        drawLaserStart(x, y);

        startLaserBufferSender(content.id, page, types.POINTING_TOOL);
    };

    const handleLaser = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        if (!isDrag) return;
        const page = event.e.target.offsetParent.offsetParent.id
            .replace('page-' + content.id + '-')
            .replace(/[^0-9]/g, '');

        if (!page) return;

        const x = event.absolutePointer.x / originImages[page].width;
        const y = event.absolutePointer.y / originImages[page].height;

        renderingManager({ data: [[x, y]], page });

        setLaserBufferData([x, y]);
    };

    const handleLaserEnd = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        isDrag = false;

        const page = event.e.target.offsetParent.offsetParent.id
            .replace('page-' + content.id + '-')
            .replace(/[^0-9]/g, '');

        if (!page) return;

        drawLaserEnd();

        quitLaserBufferSender();
    };
    /** end laser 기능 */

    const handleZoom = zoom => {
        setIsScroll(false);

        let control_data = {
            content_id: content.id,
            mode: types.ZOOM_TOOL,
            data: { ratio: zoom * 0.01 },
        };

        addControl(types.ZOOM, control_data);

        if (isControl || (!isControl && !isFollow)) {
            changeZoom(zoom);
        }
    };

    const changeZoom = async result => {
        let width = originImages.current[content.control.page].width * result * 0.01;
        let height = originImages.current[content.control.page].height * result * 0.01;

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

        setIsScroll(false);
        let tempDiv = document.getElementsByClassName('pdf-canvas-' + content.id);
        document.getElementById(`scroll-${content.id}`).style.width =
            originImages.current[content.control.page].width * (result * 0.01) + 'px';

        let scrollHeight = 0;
        Object.keys(tempDiv).map((key, value) => {
            let pageNum = Number(
                tempDiv[value].id.replace('page-' + content.id + '-').replace(/[^0-9]/g, ''),
            );

            const width = originImages.current[pageNum].width * (result * 0.01);
            const height = originImages.current[pageNum].height * (result * 0.01);
            scrollHeight += height;

            tempDiv[value].style.width = width + 'px';
            tempDiv[value].style.height = height + 'px';
            tempDiv[value].style.transform = `translateY(${
                (pageNum - 1) * originImages.current[pageNum].height * (result * 0.01)
            }px)`;

            if (
                document.getElementsByClassName('ContentsScreen')[0] &&
                document.getElementsByClassName('ContentsScreen')[0].clientWidth < width
            ) {
                tempDiv[value].style.left = '0px';
            }

            if (
                document.getElementsByClassName('ContentsScreen')[0] &&
                document.getElementsByClassName('ContentsScreen')[0].clientWidth > width
            ) {
                tempDiv[value].style.left = '50%';
                tempDiv[value].style.transform =
                    tempDiv[value].style.transform + ' translateX(-50%)';
            }

            if (pageInfo.current.currentPage === pageNum) {
                const currentWidth =
                    originImages.current[pageNum].width * (content.control.zoom * 0.01);
                const currentHeight =
                    originImages.current[pageNum].height * (content.control.zoom * 0.01);

                pdfViewerRef.current.scrollLeft =
                    pdfViewerRef.current.scrollLeft + (width - currentWidth) / 2;

                const prePagePosition =
                    (pageNum - 1) *
                    originImages.current[pageNum].height *
                    (content.control.zoom * 0.01);

                const nextPagePosition =
                    (pageNum - 1) * originImages.current[pageNum].height * (result * 0.01);

                const Rh1 = pdfViewerRef.current.clientHeight / 2;
                const Rh2 = pageInfo.current.currentScrollY - prePagePosition;

                const R1 = Rh1 + Rh2;

                const Rate1 = R1 / currentHeight;

                const R2 = height * Rate1;

                pdfViewerRef.current.scrollTop =
                    nextPagePosition + R2 - pdfViewerRef.current.clientHeight / 2;
            }
        });

        document.getElementById(`scroll-${content.id}`).style.height =
            (totalPage - 1) * originImages.current[totalPage].height * (result * 0.01) +
            originImages.current[totalPage].height * (result * 0.01) +
            'px';

        checkRenderPage(totalPage, content.control.page, result * 0.01, true);

        dispatch(setSpaceContentControlZoom(content.id, result));
    };

    return (
        <>
            <div
                className="PDFViewer"
                id={`pdfViewer_${content.id}`}
                ref={pdfViewerRef}
                onScroll={handleScrollPage}
            >
                {Object.keys(toolbar).length !== 0 && isControl && (
                    <div className="BottomFrame">
                        <ToolBar
                            toolType={types.PDF_TOOL}
                            content={content}
                            zoom={content.control.zoom}
                            totalPage={totalPage}
                            currentPage={content.control.page}
                            onPage={handleControlPage}
                            onZoom={handleZoom}
                            onUndo={null}
                            onRedo={null}
                            onReset={null}
                            orginWidth={
                                document.getElementsByClassName('ContentsScreen')[0] &&
                                document.getElementsByClassName('ContentsScreen')[0].clientWidth
                            }
                        />
                    </div>
                )}
            </div>
        </>
    );
};

export default PDFViewer;
