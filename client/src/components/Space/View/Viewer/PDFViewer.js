import * as React from 'react';
import '../../Style/Space.css';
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
    setContentControl,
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
import { isMobile } from 'react-device-detect';
import InfoNotification from '../../../Common/ETC/InfoNotification';
fabric.Object.prototype.objectCaching = false;
const PDFViewer = props => {
    const { isControl, isFollow } = props;
    const dispatch = useDispatch();
    const initData = {
        scrollInfo: {
            width: 0,
            height: 0,
            scrollWidth: 0,
            scrollHeight: 0,
        },
        pageInfo: {
            totalPage: 0,
            currentPage: 0,
            currentScrollY: 0,
        },
    };
    const contents = useSelector(state => state.spaces.space.contents);
    const contentMarkup = useSelector(state => state.content_markup);
    const contentMarkups = useSelector(state => state.content_markups);
    const contentControl = useSelector(state => state.content_control);
    const currentContent = React.useRef({});
    const pdfViewerRef = React.useRef();
    const scrollRef = React.useRef();
    const [scrollInfo, setScrollInfo] = React.useState(initData.scrollInfo);
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const pageInfo = React.useRef(initData.pageInfo);
    const laser = React.useRef([]);
    const lastPoint = React.useRef([]);
    const [zoom, setZoom] = React.useState(null);
    const [stdRatio, setStdRatio] = React.useState(1);
    const [fabricObjects, setFabricObjects] = React.useState({});
    const [originImages, setOriginImages] = React.useState({});
    const [isLoading, setIsLoading] = React.useState(false);
    const [isScroll, setIsScroll] = React.useState(true);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
    });
    let isDrag = false;
    let isRendering = false;
    const bufferSendRate = 100; //0.1sec
    let laserBuffer = {};
    const [textSubToolOption, setTextSubToolOption] = React.useState({
        isView: false,
        object: null,
    });

    const resetData = () => {
        dispatch(resetContentMarkUps());
        initTextSubToolOption();
        dispatch(ActionCreators.clearHistory());
        let images = originImages;
        let canvases = fabricObjects;

        for (const key of Object.keys(images)) {
            window.URL.revokeObjectURL(images[key].url);
            delete images[key];
        }
        setOriginImages(images);

        for (const key of Object.keys(canvases)) {
            if (canvases[key].getContext()) {
                canvases[key].setWidth(1);
                canvases[key].setHeight(1);
                canvases[key].getContext().clearRect(0, 0, 1, 1);
            }
            if (document.getElementById('page-' + currentContent.current.id + '-' + key))
                document.getElementById('page-' + currentContent.current.id + '-' + key).remove();
            delete canvases[key];
        }
        setFabricObjects(canvases);

        pageInfo.current = initData.pageInfo;
        setScrollInfo(initData.scrollInfo);
    };

    React.useEffect(() => {
        return () => {
            dispatch(resetContentMarkUps());
            initTextSubToolOption();
            dispatch(ActionCreators.clearHistory());
            Object.keys(originImages).map(key => {
                window.URL.revokeObjectURL(originImages[key].url);
            });
        };
    }, []);

    React.useEffect(() => {
        const content = contents.find(element => element.activate);
        currentContent.current = content;
        resetData();
    }, [contents]);

    React.useEffect(() => {
        if (!pdfViewerRef) return;
        if (currentContent.current.activate) {
            initPDF();
            dispatch(
                setSpaceToolBarOption({
                    type: 'mode',
                    mode: types.WAND_TOOL,
                    option: null,
                }),
            );
        }
    }, [currentContent.current.activate]);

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
            eventOff(fabricObjects[pageInfo.current.currentPage]);
            fabricObjects[pageInfo.current.currentPage].discardActiveObject();
        }
    }, [isControl]);

    React.useEffect(() => {
        if (!scrollInfo.width || !scrollInfo.height || pageInfo.current.currentScrollY !== 0)
            return;
        if (
            pdfViewerRef.current.style.width > scrollInfo.width &&
            pdfViewerRef.current.style.height > scrollInfo.height
        )
            return;

        let savePan;
        let savePage;

        if (currentContent.current.controls && currentContent.current.controls.length > 0) {
            for (let i = 0; i < currentContent.current.controls.length; i++) {
                const control = currentContent.current.controls[i];

                if (control.mode === types.PAN_TOOL) {
                    savePan = control.data.point_ratio;
                    savePage = control.data.page;
                }
            }
        }

        pdfViewerRef.current.style.width = scrollInfo.width;
        pdfViewerRef.current.style.height = scrollInfo.height;

        if (savePage && savePan) {
            pageInfo.current = { ...pageInfo.current, currentPage: savePage };
            syncPan(savePage, savePan);
        } else {
            pageInfo.current = { ...pageInfo.current, currentPage: 1 };
            syncPan(1, {
                x: 0.5,
                u: 0,
            });
        }
    }, [scrollInfo]);

    // control 동기화 logic
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0) return;
        if (contentControl.control.content_id !== currentContent.current.id) return;
        if (!isFollow && !isControl) return;

        if (contentControl.control.mode === types.ZOOM_TOOL) {
            const zoom = contentControl.control.data.ratio * stdRatio * 100;
            changeZoom(zoom);
        }

        if (!isControl)
            if (contentControl.control.mode === types.PAN) {
                const currentPage = contentControl.control.data.page;
                const point_ratio = contentControl.control.data.point_ratio;

                syncPan(currentPage, point_ratio);
            }
    }, [contentControl]);

    const syncPan = (currentPage, point_ratio) => {
        handleControlPage(currentPage);

        const rtCenterW = pdfViewerRef.current.clientWidth / pdfViewerRef.current.scrollWidth / 2;

        let scrollTop =
            (currentPage - 1) * originImages[currentPage].height * zoom * 0.01 +
            currentPage +
            point_ratio.y * originImages[currentPage].height * zoom * 0.01;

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

    React.useEffect(() => {
        if (
            pageInfo.current.totalPage !== 0 &&
            pageInfo.current.totalPage === Object.keys(originImages).length
        ) {
            let maxWidth = 0;
            let totalHeight = 0;

            Object.keys(originImages).map((key, value) => {
                let page = Number(key);
                if (maxWidth < originImages[page].width * zoom * 0.01)
                    maxWidth = originImages[page].width * zoom * 0.01;

                totalHeight += originImages[page].height * zoom * 0.01;

                originImages[page].scrollTop = (page - 1) * originImages[page].height * zoom * 0.01;
            });

            setScrollInfo({
                ...scrollInfo,
                width: maxWidth,
                height: totalHeight,
            });
        }
    }, [pageInfo.current.totalPage, zoom]);

    // markup 동기화 logic
    React.useEffect(() => {
        try {
            if (contentMarkup.content_markup.content_id !== currentContent.current.id) return;
            if (contentMarkup.content_markup.mode === types.CLEAN_TOOL) {
                cleanObject();
                dispatch(resetSpaceContentMarkup(currentContent.current.id));
                return;
            }

            if (fabricObjects[contentMarkup.content_markup.data.page]) {
                fabricObjects[contentMarkup.content_markup.data.page].off('object:added');
                fabricObjects[contentMarkup.content_markup.data.page].off('object:removed');

                if (contentMarkup.content_markup.mode !== types.TEXT_TOOL) {
                    fabricObjects[contentMarkup.content_markup.data.page].discardActiveObject();
                }
            }

            if (contentMarkup.content_markup.mode === types.POINTING_TOOL) {
                drawLaser(contentMarkup.content_markup.data, contentMarkup.content_markup.page);
                return;
            }

            if (
                contentMarkup.content_markup.mode === types.PEN_TOOL ||
                contentMarkup.content_markup.mode === types.HIGHLIGHT_TOOL ||
                contentMarkup.content_markup.mode === types.TEXT_TOOL
            ) {
                if (fabricObjects[contentMarkup.content_markup.data.page]) {
                    addObject(
                        fabricObjects[contentMarkup.content_markup.data.page],
                        contentMarkup.content_markup,
                        contentMarkup.content_markup.data.page,
                    );
                }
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
                    handleRemoveObject,
                );
                fabricObjects[contentMarkup.content_markup.data.page].discardActiveObject();
                fabricObjects[contentMarkup.content_markup.data.page].renderAll();
            }
        } catch (ex) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log(ex.message);
            }
        }
    }, [contentMarkup]);

    //page rendering logic
    React.useEffect(async () => {
        try {
            if (
                pdfViewerRef.current &&
                (pageInfo.current.totalPage === 0 ||
                    Object.keys(originImages).length !== pageInfo.current.totalPage)
            )
                return;
            let tempDiv = document.getElementsByClassName('pdf-canvas-' + currentContent.current.id);
            let pageNums = [];
            let currentPage = pageInfo.current.currentPage;
            let totalPage = pageInfo.current.totalPage;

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
                    pageNums = [
                        totalPage - 4,
                        totalPage - 3,
                        totalPage - 2,
                        totalPage - 1,
                        totalPage,
                    ];
                }
            }

            let fabricNums = Object.keys(tempDiv).map((key, value) => {
                let page = Number(
                    tempDiv[value].id
                        .replace('page-' + currentContent.current.id + '-')
                        .replace(/[^0-9]/g, ''),
                );
                return page;
            });

            let addPage = pageNums.filter(x => !fabricNums.includes(x));

            let removePage = fabricNums.filter(x => !pageNums.includes(x));

            removePage.map(key => {
                if (fabricObjects[key]) {
                    if (fabricObjects[key].getContext()) {
                        fabricObjects[key].setWidth(1);
                        fabricObjects[key].setHeight(1);
                        fabricObjects[key].getContext().clearRect(0, 0, 1, 1);
                    }
                    delete fabricObjects[key];
                }

                if (document.getElementById('page-' + currentContent.current.id + '-' + key))
                    document.getElementById('page-' + currentContent.current.id + '-' + key).remove();
            });

            await Promise.all(
                addPage.map(key => {
                    if (document.getElementById('page-' + currentContent.current.id + '-' + key))
                        return;
                    let div = document.createElement('div');
                    div.className = `pdf-canvas pdf-canvas-${currentContent.current.id}`;
                    div.id = 'page-' + currentContent.current.id + '-' + key;
                    div.style.transform = `translateY(${(key - 1) * originImages[key].height}px)`;
                    pdfViewerRef.current.appendChild(div);
                    div.appendChild(originImages[key].canvas);
                }),
            );

            await Promise.all(
                addPage.map(key => {
                    initFabric(key, originImages[key].canvas, originImages[key].url, zoom * 0.01);
                }),
            );
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [pageInfo && pageInfo.current && pageInfo.current.currentPage]);

    //toolbar option이 변경되거나 pdf page가 변경되었을때 tool option 설정
    React.useEffect(async () => {
        if (Object.keys(fabricObjects).length === 0 || !isControl) return;
        try {
            Object.keys(fabricObjects).map(i => {
                eventOff(fabricObjects[i]);

                if (toolBarOption.mode !== types.TEXT_TOOL) {
                    initTextSubToolOption();
                    fabricObjects[i].discardActiveObject();
                }

                if (toolBarOption.mode === types.WAND_TOOL) {
                    //laser fade out 기능 개발중
                    fabricObjects[i].defaultCursor = 'crosshair';
                    fabricObjects[i].selection = false;
                    fabricObjects[i].on('mouse:up', handleLaserEnd);
                    fabricObjects[i].on('mouse:down', handleLaserStart);
                    fabricObjects[i].on('mouse:move', handleLaser);
                } else {
                    fabricObjects[i].on('object:added', handleAddedObject);
                    fabricObjects[i].on('object:removed', handleRemoveObject);
                }

                if (toolBarOption.mode === types.HAND_TOOL) {
                    fabricObjects[i].discardActiveObject();
                }

                if (toolBarOption.mode === types.PEN_TOOL) {
                    fabricObjects[i].isDrawingMode = true;
                    fabricObjects[i].freeDrawingBrush = new fabric.PencilBrush(fabricObjects[i]);
                    let brush = fabricObjects[i].freeDrawingBrush;
                    brush.color = toolBarOption.option.color.colorCode;
                    brush.width = toolBarOption.option.weight * 4 + 5;
                }

                if (toolBarOption.mode === types.HIGHLIGHT_TOOL) {
                    fabricObjects[i].isDrawingMode = true;
                    fabricObjects[i].freeDrawingBrush = new fabric.PencilBrush(fabricObjects[i]);
                    let brush = fabricObjects[i].freeDrawingBrush;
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
                }

                if (toolBarOption.mode === types.ERASER_TOOL) {
                    fabricObjects[i].freeDrawingBrush = new fabric.EraserBrush(fabricObjects[i]);
                    fabricObjects[i].freeDrawingBrush.width = 5;
                    fabricObjects[i].freeDrawingBrush.color = 'white';
                    fabricObjects[i].isDrawingMode = true;
                    fabricObjects[i].on('erasing:end', ({ targets, drawables }) => {
                        let removeMarkupIds = [];
                        for (const obj of targets) {
                            fabricObjects[i].remove(obj);
                            removeMarkupIds.push(obj.id);
                        }
                        dispatch(removeContentMarkUps(removeMarkupIds));
                    });
                }
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [toolBarOption, fabricObjects]);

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
                    fabricObjects[pageInfo.current.currentPage].renderAll();
                    handleObjectTransform({
                        target: {
                            ...textSubToolOption.object,
                            fontSize: textSubToolOption.object.fontSize,
                            canvas: fabricObjects[pageInfo.current.currentPage],
                        },
                    });
                }
            }
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }, [toolBarOption]);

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

    const UrlExists = url => {
        try {
            let http = new XMLHttpRequest();
            http.open('HEAD', url, false);
            http.send();
            if (http.status != 404) return true;
            else return false;
        } catch (e) {
            console.log('[ERROR] ' + e.message);
            return false;
        }
    };

    const initPDF = async () => {
        if (
            (Object.keys(originImages).length !== 0 &&
                Object.keys(originImages).length === pageInfo.current.totalPage) ||
            !UrlExists(currentContent.current.url)
        )
            return;
        setIsLoading(true);
        const pdfjsLib = await getPdfHandler();
        const loadingTask = pdfjsLib.getDocument(currentContent.current.url);
        let images = {};
        loadingTask.promise.then(pdf => {
            for (let i = 1; i <= pdf.numPages; i++) {
                pdf.getPage(i).then(element => {
                    try {
                        const scale = '2';
                        const viewport = element.getViewport({
                            scale: scale,
                        });
                        const canvas = document.createElement('canvas');
                        canvas.id = 'page-' + currentContent.current.id + '-' + i + '-canvas';
                        const canvasContext = canvas.getContext('2d');
                        canvas.height =
                            viewport.height || viewport.viewBox[3]; /* viewport.height is NaN */
                        canvas.width =
                            viewport.width || viewport.viewBox[2]; /* viewport.width is also NaN */
                        element
                            .render({
                                canvasContext,
                                viewport,
                            })
                            .promise.then(res => {
                                let url = canvas.toDataURL();

                                images[i] = {
                                    canvas: canvas,
                                    url: url,
                                    width: viewport.width || viewport.viewBox[2],
                                    height: viewport.height || viewport.viewBox[3],
                                };

                                if (Object.keys(images).length === pdf.numPages) {
                                    setOriginImages({ ...images });
                                    setIsLoading(false);
                                    pageInfo.current = {
                                        ...pageInfo.current,
                                        totalPage: pdf.numPages,
                                    };

                                    let saveRatio;
                                    if (
                                        currentContent.current.controls &&
                                        currentContent.current.controls.length > 0
                                    ) {
                                        for (
                                            let i = 0;
                                            i < currentContent.current.controls.length;
                                            i++
                                        ) {
                                            const control = currentContent.current.controls[i];

                                            if (control.mode === types.ZOOM_TOOL) {
                                                saveRatio = control.data.ratio;
                                            }
                                        }
                                    }

                                    let ratio = 1;
                                    let width =
                                        document.getElementsByClassName('ContentsScreen')[0] &&
                                        document.getElementsByClassName('ContentsScreen')[0]
                                            .clientWidth;
                                    let height =
                                        document.getElementsByClassName('ContentsScreen')[0] &&
                                        document.getElementsByClassName('ContentsScreen')[0]
                                            .clientHeight;

                                    if (images[i].width > images[i].height) {
                                        ratio = width / images[i].width;
                                        if (images[i].height * ratio > height) {
                                            ratio = height / images[i].height;
                                        }
                                    }

                                    if (images[i].height > images[i].width) {
                                        ratio = height / images[i].height;
                                        if (images[i].width * ratio > width) {
                                            ratio = width / images[i].width;
                                        }
                                    }
                                    setStdRatio(ratio);
                                    if (saveRatio) {
                                        ratio = ratio * saveRatio;
                                    }
                                    setZoom(ratio * 100);

                                    loadingTask.destroy();
                                }
                            });
                    } catch (e) {
                        if (process.env.REACT_APP_START_TYPE === 'development') {
                            console.log('[ERROR] ' + e.message);
                        }
                    }
                });
            }
        });
    };

    // fabric canvas render
    const initFabric = (index, object, url, ratio) => {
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
                    canvas.setWidth(image.width * ratio);
                    canvas.setHeight(image.height * ratio);

                    canvas.zoomToPoint(
                        {
                            x: 0,
                            y: 0,
                        },
                        ratio,
                    );

                    if (document.getElementById('page-' + currentContent.current.id + '-' + index)) {
                        document.getElementById(
                            'page-' + currentContent.current.id + '-' + index,
                        ).style.width = image.width * ratio + 'px';
                        document.getElementById(
                            'page-' + currentContent.current.id + '-' + index,
                        ).style.height = image.height * ratio + 'px';
                        document.getElementById(
                            'page-' + currentContent.current.id + '-' + index,
                        ).style.transform = `translateY(${
                            (index - 1) * image.height * ratio + index
                        }px)`;
                        if (width < image.width * ratio) {
                            document.getElementById(
                                'page-' + currentContent.current.id + '-' + index,
                            ).style.left = '0px';
                        }

                        if (width >= image.width * ratio) {
                            document.getElementById(
                                'page-' + currentContent.current.id + '-' + index,
                            ).style.left = '50%';
                            document.getElementById(
                                'page-' + currentContent.current.id + '-' + index,
                            ).style.transform =
                                document.getElementById(
                                    'page-' + currentContent.current.id + '-' + index,
                                ).style.transform + ' translateX(-50%)';
                        }
                    }

                    canvas.off('object:added');
                    let markups = currentContent.current.markups.filter(element =>
                        typeof element === 'string'
                            ? JSON.parse(element).data.page === index
                            : element.data.page === index,
                    );

                    markups.map(element => {
                        let markup = typeof element === 'string' ? JSON.parse(element) : element;
                        let markup_data = {
                            content_id: currentContent.current.id,
                            id: markup.id,
                            mode: markup.mode,
                            attribute: markup.attribute,
                            data: markup.data,
                        };
                        addObject(canvas, markup_data, markup.data.page);
                    });

                    canvas.renderAll();
                    result[index] = canvas;
                    setFabricObjects({ ...result });
                },
                { crossOrigin: 'anonymous' },
            );
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    }; /**End pdf render logic */

    const renderingManager = object => {
        if (object.data && !isRendering) {
            drawLaser(object.data, object.page);
        } else {
            console.log('currently something is rendering, skipping it');
        }
    };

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

    //object 등록 event
    const handleAddedObject = e => {
        if (toolBarOption.mode === types.TEXT_TOOL) return;
        let page = Number(
            e.target.canvas
                .getElement()
                .id.replace('page-' + currentContent.current.id + '-')
                .replace(/[^0-9]/g, ''),
        );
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
        addMarkup(types.MARKUP_LINE, markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    const handleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            content_id: currentContent.current.id,
            id: e.target.id,
            mode: types.ERASER_TOOL,
            attribute: null,
            data: { page: pageInfo.current.currentPage },
        };
        removeMarkup(types.MARKUP_REMOVE, markup_data);
    };

    //page move event
    const handleControlPage = value => {
        try {
            setIsScroll(false);
            pageInfo.current = {
                ...pageInfo.current,
                currentPage: parseInt(value),
            };

            setContentControl({
                ...contentControl,
                page: value,
            });

            if (document.getElementById('page-' + currentContent.current.id + '-' + value)) {
                window.location.href = '#page-' + currentContent.current.id + '-' + value;
            } else {
                pdfViewerRef.current.scrollTop =
                    (parseInt(value) - 1) *
                    originImages[pageInfo.current.currentPage].height *
                    (zoom * 0.01);
            }

            if (isControl) sendSyncPageControl(parseInt(value));
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const sendSyncPageControl = value => {
        let control_data = {
            content_id: currentContent.current.id,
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

    /**local object add function */
    const handleObjectTransform = e => {
        if (e === undefined) return;
        let page = Number(
            e.target.canvas
                .getElement()
                .id.replace('page-' + currentContent.current.id + '-')
                .replace(/[^0-9]/g, ''),
        );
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

    const initTextSubToolOption = () => {
        setTextSubToolOption({
            ...textSubToolOption,
            isView: false,
            object: null,
        });
    };

    const eventConvertData = e => {
        let result = null;
        let page = e.target.canvas
            .getElement()
            .id.replace('page-' + currentContent.current.id + '-')
            .replace(/[^0-9]/g, '');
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
                content_id: currentContent.current.id,
                id: e.target.id,
                mode: toolBarOption.mode,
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

    /**laser fade out 기능 개발중*/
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
            .replace('page-' + currentContent.current.id + '-')
            .replace(/[^0-9]/g, '');

        if (!page) return;

        const eventType = types.POINTING.find(element => element.type === 'mousedown');
        const data = {
            content_id: currentContent.current.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x / originImages[page].width,
                    y: event.absolutePointer.y / originImages[page].height,
                },
                page: page,
            },
        };
        addMarkup(types.POINTING_TOOL, data);
    };

    const handleLaser = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        if (!isDrag) return;
        const page = event.e.target.offsetParent.offsetParent.id
            .replace('page-' + currentContent.current.id + '-')
            .replace(/[^0-9]/g, '');

        if (!page) return;

        const eventType = types.POINTING.find(element => element.type === 'mousemove');
        const data = {
            content_id: currentContent.current.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x / originImages[page].width,
                    y: event.absolutePointer.y / originImages[page].height,
                },
                page: page,
            },
        };
        addMarkup(types.POINTING_TOOL, data);
    };

    const handleLaserEnd = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        isDrag = false;

        const page = event.e.target.offsetParent.offsetParent.id
            .replace('page-' + currentContent.current.id + '-')
            .replace(/[^0-9]/g, '');

        if (!page) return;

        const eventType = types.POINTING.find(element => element.type === 'mouseup');
        const data = {
            content_id: currentContent.current.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x / originImages[page].width,
                    y: event.absolutePointer.y / originImages[page].height,
                },
                page: page,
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
        if (!event.absolutePointer) return;
        if (fabricObjects[pageInfo.current.currentPage])
            fabricObjects[pageInfo.current.currentPage].off('object:modified');
        if (event.target !== null) {
            if (event.target.type !== types.TEXT_TOOL) {
                initTextSubToolOption();
                return;
            }
            fabricObjects[pageInfo.current.currentPage].on('object:modified', e =>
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
            temporary: true,
        });

        renderObjectConrol(target);
        fabricObjects[pageInfo.current.currentPage].add(target);
        fabricObjects[pageInfo.current.currentPage].setActiveObject(target);
        target.enterEditing();

        target.on('editing:exited', () => {
            let page = Number(
                target.canvas
                    .getElement()
                    .id.replace('page-' + currentContent.current.id + '-')
                    .replace(/[^0-9]/g, ''),
            );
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
                        x: target.left / originImages[parseInt(page)].width,
                        y: target.top / originImages[parseInt(page)].height,
                        text: target.text.split('\n'),
                        pt: target.fontSize * target.scaleX,
                        page: parseInt(page),
                    },
                };
                addMarkup(types.MARKUP_TEXT, markup_data);
                dispatch(addContentMarkUps(markup_data));
            } else {
                fabricObjects[page].remove(target);
            }
            fabricObjects[page].renderAll();
        });
    };
    /**End local object add function */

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
                        originImages[page].width,
                        originImages[page].height,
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
                        originImages[page].width,
                        originImages[page].height,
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
                        originImages[page].width,
                        originImages[page].height,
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
                    top: markup.data.y * originImages[page].height,
                    left: markup.data.x * originImages[page].width,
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

        if (isControl && toolBarOption.mode === types.TEXT_TOOL) {
            object.set('selectable', true);
            renderObjectConrol(object);
            canvas.setActiveObject(object);
            canvas.renderAll();
        } else {
            canvas.renderAll();
        }

        canvas.renderAll();
    };

    const removeObject = (id, page) => {
        if (!fabricObjects[page]) return;
        initTextSubToolOption();
        fabricObjects[page].getObjects().forEach(function (o) {
            if (o.temporary && o.id === id) {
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
            Object.keys(fabricObjects).map(key => {
                fabricObjects[key].getObjects().forEach(function (o) {
                    if (o.temporary === false) return;
                    fabricObjects[key].remove(o);
                });
            });
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const objectCompareProcess = (sourceArray, targetArray, mode) => {
        Object.keys(fabricObjects).map(key => {
            fabricObjects[key].off('object:added');
            fabricObjects[key].off('object:removed');
            fabricObjects[key].discardActiveObject();
        });

        if (
            (sourceArray.length === 0 && sourceArray.length < targetArray.length) ||
            sourceArray.length < targetArray.length
        ) {
            targetArray.forEach(element => {
                let event = types.MARKUP_LINE;
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;

                addMarkup(event, element);
                if (fabricObjects[element.data.page])
                    addObject(fabricObjects[element.data.page], element, element.data.page);
            });
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            removeArray.forEach(element => {
                removeMarkup(types.MARKUP_REMOVE, {
                    ...element,
                    mode: types.ERASER_TOOL,
                });
                removeObject(element.id, element.data.page);
            });
        } else if (sourceArray.length === targetArray.length) {
            targetArray.forEach(element => {
                let event = types.MARKUP_LINE;
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                updateMarkup(event, element);
                addObject(fabricObjects[element.data.page], element, element.data.page);
            });
        }
    };

    const handleUndo = () => {
        dispatch(ActionCreators.undo());
        const PresentMarkups = contentMarkups.present.content_markups;
        const PastMarkups = contentMarkups.past[contentMarkups.past.length - 1].content_markups;
        objectCompareProcess(PresentMarkups, PastMarkups, types.UNDO_TOOL);
        initTextSubToolOption();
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
    };
    /** End undo, redo, clean */

    const handleZoom = zoom => {
        setIsScroll(false);

        let control_data = {
            content_id: currentContent.current.id,
            mode: types.ZOOM_TOOL,
            data: { ratio: zoom * 0.01 },
        };

        addControl(types.ZOOM, control_data);

        if (!isFollow) {
            changeZoom(zoom);
        }
    };

    const changeZoom = async result => {
        let width = originImages[pageInfo.current.currentPage].width * result * 0.01;
        let height = originImages[pageInfo.current.currentPage].height * result * 0.01;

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
        let tempDiv = document.getElementsByClassName('pdf-canvas-' + currentContent.current.id);
        scrollRef.current.style.width =
            originImages[pageInfo.current.currentPage].width * (result * 0.01) + 'px';

        let scrollHeight = 0;
        Object.keys(tempDiv).map((key, value) => {
            let pageNum = Number(
                tempDiv[value].id
                    .replace('page-' + currentContent.current.id + '-')
                    .replace(/[^0-9]/g, ''),
            );

            const width = originImages[pageNum].width * (result * 0.01);
            const height = originImages[pageNum].height * (result * 0.01);
            scrollHeight += height;

            tempDiv[value].style.width = width + 'px';
            tempDiv[value].style.height = height + 'px';
            tempDiv[value].style.transform = `translateY(${
                (pageNum - 1) * originImages[pageNum].height * (result * 0.01)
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
                const currentWidth = originImages[pageNum].width * (zoom * 0.01);
                const currentHeight = originImages[pageNum].height * (zoom * 0.01);

                pdfViewerRef.current.scrollLeft =
                    pdfViewerRef.current.scrollLeft + (width - currentWidth) / 2;

                const prePagePosition =
                    (pageNum - 1) * originImages[pageNum].height * (zoom * 0.01);

                const nextPagePosition =
                    (pageNum - 1) * originImages[pageNum].height * (result * 0.01);

                const Rh1 = pdfViewerRef.current.clientHeight / 2;
                const Rh2 = pageInfo.current.currentScrollY - prePagePosition;

                const R1 = Rh1 + Rh2;

                const Rate1 = R1 / currentHeight;

                const R2 = height * Rate1;

                pdfViewerRef.current.scrollTop =
                    nextPagePosition + R2 - pdfViewerRef.current.clientHeight / 2;
            }
            setZoom(result);
        });

        scrollRef.current.style.height =
            (pageInfo.current.totalPage - 1) *
                originImages[pageInfo.current.totalPage].height *
                (result * 0.01) +
            originImages[pageInfo.current.totalPage].height * (result * 0.01) +
            pageInfo.current.totalPage * 10 +
            'px';

        Object.keys(fabricObjects).map((key, value) => {
            let page = Number(key);
            fabricObjects[page].setWidth(originImages[page].width * (result * 0.01));
            fabricObjects[page].setHeight(originImages[page].height * (result * 0.01));
            fabricObjects[page].zoomToPoint(
                {
                    x: 0,
                    y: 0,
                },
                result * 0.01,
            );

            fabricObjects[page].renderAll.bind(fabricObjects[page]);
        });
    };

    // const handlePinchZoom = e => {
    //     console.log(e);
    //     if (e.scale !== 1) {
    //         changeZoom(zoom * e.scale);
    //     }
    // };
    // const handlePinchZoomEnd = e => {
    //     document.removeEventListener('touchend', handlePinchZoomEnd, false);
    // };

    let pos = { top: 0, left: 0, x: 0, y: 0 };

    const mouseDownHandler = function (e) {
        scrollRef.current.style.cursor = 'grabbing';

        if (e.type === 'touchstart') {
            if (e.targetTouches.length > 1) {
                // document.addEventListener('touchend', handlePinchZoom, false);
                // document.addEventListener('touchend', handlePinchZoomEnd, false);
            } else {
                pos = {
                    // The current scroll
                    left: pdfViewerRef.current.scrollLeft,
                    top: pdfViewerRef.current.scrollTop,
                    // Get the current mouse position
                    x: e.targetTouches[0].clientX,
                    y: e.targetTouches[0].clientY,
                };
                document.addEventListener('touchmove', mouseMoveHandler, false);
                document.addEventListener('touchend', mouseUpHandler, false);
            }
        } else {
            pos = {
                // The current scroll
                left: pdfViewerRef.current.scrollLeft,
                top: pdfViewerRef.current.scrollTop,
                // Get the current mouse position
                x: e.clientX,
                y: e.clientY,
            };
            document.addEventListener('mousemove', mouseMoveHandler);
            document.addEventListener('mouseup', mouseUpHandler);
        }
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

    const sendPanData = () => {
        const rtCenterW = pdfViewerRef.current.clientWidth / pdfViewerRef.current.scrollWidth / 2;

        let page = pageInfo.current.currentPage;

        const pageHeight = (page - 1) * originImages[page].height * zoom * 0.01;

        const imageHeight = originImages[page].height * zoom * 0.01;

        let pointRatioY = (pdfViewerRef.current.scrollTop - pageHeight) / imageHeight;
        console.log(
            `(pdfViewerRef.current.scrollTop(${pdfViewerRef.current.scrollTop}) - pageHeight(${pageHeight})) / imageHeight(${imageHeight})`,
        );

        if (pointRatioY > 1) {
            pointRatioY = pointRatioY - 1;
            page += 1;
        }

        let control_data = {
            content_id: currentContent.current.id,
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

        scrollRef.current.style.cursor = 'grab';
    };

    const handleNotificationStatus = isOpen => {
        setNotification({
            ...notification,
            open: isOpen,
        });
    };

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
            let currentPage = pageInfo.current.currentPage;
            let totalPage = pageInfo.current.totalPage;

            const currentPagePosition =
                (currentPage - 1) * originImages[currentPage].height * (zoom * 0.01) - screenHeight;
            const nextPagePosition =
                currentPage + 1 >= totalPage
                    ? currentPage * originImages[totalPage].height * (zoom * 0.01) - screenHeight
                    : currentPage * originImages[currentPage + 1].height * (zoom * 0.01) -
                      screenHeight;
            // 이전의 스크롤 위치 비교
            if (!(scrollY > currentPagePosition && scrollY < nextPagePosition)) {
                let tempPage = currentPage;
                if (scrollY >= nextPagePosition) {
                    tempPage = currentPage > totalPage ? totalPage : currentPage + 1;
                } else {
                    tempPage = currentPage <= 1 ? 1 : currentPage - 1;
                }
                pageInfo.current = {
                    ...pageInfo.current,
                    currentPage: tempPage,
                };
            }
        } catch (ex) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    return (
        <>
            <div className="PDFViewer" ref={pdfViewerRef} onScroll={handleScrollPage}>
                <div
                    className="ScrollFrame"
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
                            toolType={types.PDF_TOOL}
                            content={currentContent.current}
                            zoom={(zoom / (stdRatio * 100)) * 100}
                            totalPage={pageInfo.current.totalPage}
                            currentPage={pageInfo.current.currentPage}
                            onPage={handleControlPage}
                            onZoom={handleZoom}
                            onUndo={handleUndo}
                            onRedo={handleRedo}
                            onReset={handleReset}
                            orginWidth={
                                document.getElementsByClassName('ContentsScreen')[0] &&
                                document.getElementsByClassName('ContentsScreen')[0].clientWidth
                            }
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

export default PDFViewer;
