import * as React from 'react';
import '../../Style/Space.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import ToolBar from '../ToolBar/ToolBar';
import {
    notifyUpdateNavigation,
    notifyRemoveMarkup,
    notifyAddMarkup,
    notifyClearMarkups,
    notifyOpenContent,
} from '../../socket';
import {
    setSpaceContentControlPage,
    removeContentMarkUps,
    addContentMarkUps,
    updateContentMarkUps,
    setSpaceToolBar,
    resetContentMarkUps,
    updateSpaceTempNote,
    updateSpaceContentMarkup,
    removeSpaceContentMarkup,
    cleanSpaceContentMarkup,
    setSpaceContentControlPan,
    setSpaceContentControlZoom,
} from '../../../../actions';
import {
    coordinateToPathRatio,
    pathToCoordinateRatio,
    colorCodeToColor,
    colorTypeToColor,
} from '../../../../utils/convertDrawValue';
import { isMobile } from 'react-device-detect';
import { v4 as uuid_v4 } from 'uuid';
import PageLoading from '../../../Common/ETC/PageLoading';
import { ActionCreators } from 'redux-undo';
import html2canvas from 'html2canvas';
import { formatTimeYYMMDDHHmmss } from '../../../../utils/formatTime';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import { convertResizeThumbnail } from '../../../../utils/convertResizeThumbnail';

const THUMBNAIL_WIDTH = 640;
const THUMBNAIL_HEIGHT = 360;

const PDFViewer = props => {
    const {
        content,
        isControl,
        isQuickCapture,
        setIsQuickCapture,
        currentUserID,
        isNoteCapture,
        notificationStatus,
        setNotificationStatus,
        splitScreenId,
        isActiveSplitContent,
    } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space.info);
    const contentMarkups = useSelector(state => state.content_markups);
    const toolbar = useSelector(state => state.space.toolbar);
    const [textSubToolOption, setTextSubToolOption] = React.useState({
        isView: false,
        object: null,
    });
    const [activeFabricObject, setActiveFabricObject] = React.useState(null);
    const [fabricObjects, setFabricObjects] = React.useState({});
    const [stdRatio, setStdRatio] = React.useState(1);
    const [isLoading, setIsLoading] = React.useState(false);
    const pageInfo = React.useRef({
        totalPage: 0,
        currentPage: 0,
        currentScrollTop: 0,
    });
    const originImages = React.useRef({});
    const pdfDoc = React.useRef();
    const zoom = React.useRef(null);
    const [printZoom, setPrintZoom] = React.useState(0);
    const pan = React.useRef({
        x: 0,
        y: 0,
    });
    const isEventControl = React.useRef(false);
    const pdfViewerRef = React.useRef();
    const laser = React.useRef([]);
    const isRendering = React.useRef(false);
    const renderQueue = React.useRef([]);
    const destroyQueue = React.useRef([]);

    let pos = { top: 0, left: 0, x: 0, y: 0 };
    let totalHeight = 0,
        maxWidth = 0;
    let isDrag = false;
    const bufferSendRate = 500; //0.5sec
    const laserBuffer = React.useRef({});

    const RENDER_WINDOW_SIZE = 5;
    const GARBAGE_INTERVAL = 3000;
    const garbageCollectorDOM = React.useRef();

    const [isSendPan, setIsSendPan] = React.useState(true);

    const resizePosition = () => {
        let tempDiv = document.getElementsByClassName('pdf-canvas-' + content.info.id);
        Object.keys(tempDiv).map((key, value) => {
            let pageNum = Number(
                tempDiv[value].id.replace('page-' + content.info.id + '-').replace(/[^0-9]/g, ''),
            );

            if (!originImages.current[pageNum] || !originImages.current[pageNum].width) return;
            const width = originImages.current[pageNum].width * (zoom.current * 0.01);

            tempDiv[value].style.transform = `translateY(${
                (pageNum - 1) * originImages.current[pageNum].height * (zoom.current * 0.01)
            }px)`;
            if (
                document.getElementById(`pdfViewer_${content.info.id}`) &&
                document.getElementById(`pdfViewer_${content.info.id}`).clientWidth <= width
            ) {
                tempDiv[value].style.transform = tempDiv[value].style.transform + ' translateX(0%)';
                tempDiv[value].style.left = '0px';
            }

            if (
                document.getElementById(`pdfViewer_${content.info.id}`) &&
                document.getElementById(`pdfViewer_${content.info.id}`).clientWidth > width
            ) {
                tempDiv[value].style.left = '50%';
                tempDiv[value].style.transform =
                    tempDiv[value].style.transform + ' translateX(-50%)';
            }
        });
    };

    //pdf가 열렸을 때 initialize pdf
    React.useEffect(() => {
        console.log(document.getElementById(`${splitScreenId}`));
        //1.page scroll 생성 및 총 page 정보 가져오기
        initPdfInfo();
        garbageCollector();
        isEventControl.current = isControl;
        return () => {
            clearIntervals();
        };
    }, []);

    // viewer의 크기가 변하면 컨텐츠 위치 재조정
    React.useEffect(() => {
        const observer = new ResizeObserver(() => {
            resizePosition();
        });

        if (pdfViewerRef.current) {
            observer.observe(pdfViewerRef.current);
        }

        return () => {
            if (pdfViewerRef.current) {
                observer.unobserve(pdfViewerRef.current);
            }
        };
    }, []);

    React.useEffect(() => {
        isEventControl.current = isControl;
        for (let key of Object.keys(fabricObjects)) {
            fabricObjects[key].discardActiveObject();
        }
        dispatch(resetContentMarkUps());
        dispatch(ActionCreators.clearHistory());
    }, [isControl]);

    //control 동기화
    React.useEffect(() => {
        if (!content.isFollow || isControl) return;

        if (zoom.current !== content.control.zoom) {
            console.log(`zoom changed : ${JSON.stringify(content.control)}`);
            changeZoom(content.control.zoom * stdRatio);
        }
    }, [content.control.zoom]);

    React.useEffect(() => {
        if (!content.isFollow || isControl) return;

        const scrollPosition = calculateScrollPosition(content.control.pan);

        // apply scroll related data
        applyScroll(scrollPosition);
    }, [content.control.pan]);

    //pdf가 activate 되었을때
    React.useEffect(() => {
        if (Object.keys(originImages.current).length == 0) return;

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

            //2.zoom, pan값 sync
            zoom.current = content.control.zoom ? content.control.zoom * stdRatio : stdRatio * 100;
            setPrintZoom(zoom.current);
            pan.current = content.control.pan
                ? content.control.pan
                : {
                      x: 0,
                      y: 0,
                  };

            applyPan(pan.current);

            const scrollPage = getScrollPage(pdfViewerRef.current);
            renderPages(scrollPage);
            garbageCollector();
        } else {
            clearIntervals();
        }
    }, [content.isActivated]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
        if (!fabricObjects || Object.keys(fabricObjects).length < 0 || !toolbar.mode) return;

        if (content.isActivated) {
            setToolEvents(toolbar);
        }
    }, [toolbar]);

    React.useEffect(() => {
        if (!fabricObjects || Object.keys(fabricObjects).length < 0 || !toolbar.mode) return;

        setToolEvents({ mode: types.WAND_TOOL });
        dispatch(
            setSpaceToolBar({
                mode: types.WAND_TOOL,
                option: null,
            }),
        );
    }, [isControl]);

    //markup 변경이 일어났을때
    React.useEffect(() => {
        if (isControl || !content.markups) return;
        if (content.markups.length === 0) {
            cleanObject();
        } else {
            for (let key of Object.keys(fabricObjects)) {
                let page = parseInt(key);
                const markups = fabricObjects[page]
                    .getObjects()
                    .filter(element => element.temporary === true);

                for (let markup of markups) {
                    let data = content.markups.find(element => element.id === markup.id);
                    if (!data) {
                        removeObject(markup.id, page);
                    }
                }

                for (let markup of content.markups.filter(element => element.data.page === page)) {
                    addObject(fabricObjects[page], markup, markup.data.page);
                }
            }
        }
    }, [content.markups]);

    //laser 변경이 일어났을때
    React.useEffect(() => {
        if (isControl || !content.tempData || !content.tempData.laser) return;

        initLaserBuffer();

        renderingManager({ data: content.tempData.laser.data, page: content.tempData.laser.page });
        // drawLaser(content.tempData.laser.data, content.tempData.laser.page);
    }, [content.tempData && content.tempData.laser]);

    React.useEffect(() => {
        if (content.isActivated && (isQuickCapture || isNoteCapture)) {
            html2canvas(pdfViewerRef.current).then(function (canvas) {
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
    }, [toolbar.option]);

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

    const initPdfInfo = async () => {
        if (!UrlExists(content.info.url)) return;
        setIsLoading(true);

        let div = document.createElement('div');
        div.className = `ScrollFrame`;
        div.id = `scroll-${content.info.id}`;
        pdfViewerRef.current.appendChild(div);

        const pdfjsLib = getPdfHandler();
        const loadingTask = pdfjsLib.getDocument(content.info.url);
        let images = {};
        await loadingTask.promise.then(async pdf => {
            pdfDoc.current = pdf;
            pageInfo.current = {
                ...pageInfo.current,
                totalPage: pdf.numPages,
            };

            for (let i = 1; i <= pdf.numPages; i++) {
                await pdf.getPage(i).then(element => {
                    try {
                        const scale = '2';
                        const viewport = element.getViewport({
                            scale: scale,
                        });
                        maxWidth =
                            maxWidth > (viewport.width || viewport.viewBox[2])
                                ? maxWidth
                                : viewport.width || viewport.viewBox[2];
                        totalHeight += viewport.height || viewport.viewBox[3];
                        images[i] = {
                            width: viewport.width || viewport.viewBox[2],
                            height: viewport.height || viewport.viewBox[3],
                        };

                        if (i === pdf.numPages) {
                            originImages.current = { ...images };

                            let ratio = 1;
                            let width = !splitScreenId
                                ? document.getElementsByClassName('ContentsScreen')[0] &&
                                  document.getElementsByClassName('ContentsScreen')[0].clientWidth
                                : document.getElementById(`${splitScreenId}`) &&
                                  document.getElementById(`${splitScreenId}`).clientWidth;
                            let height = !splitScreenId
                                ? document.getElementsByClassName('ContentsScreen')[0] &&
                                  document.getElementsByClassName('ContentsScreen')[0].clientHeight
                                : document.getElementById(`${splitScreenId}`) &&
                                  document.getElementById(`${splitScreenId}`).clientHeight;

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

                            div.style.width = maxWidth * ratio + 'px';
                            div.style.height = totalHeight * ratio + 'px';
                            div.style.zIndex = 0;

                            zoom.current = ratio * 100;
                            setPrintZoom(zoom.current);
                            setIsSendPan(false);
                            if (content.control.pan) {
                                applyPan(content.control.pan);
                                pan.current = content.control.pan;
                            }
                            const scrollPage = getScrollPage(pdfViewerRef.current);
                            renderPages(scrollPage);
                            setIsLoading(false);
                            dispatch(
                                setSpaceToolBar({
                                    mode: types.WAND_TOOL,
                                    option: null,
                                }),
                            );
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

    function clearIntervals() {
        if (garbageCollectorDOM.current) {
            clearInterval(garbageCollectorDOM.current);
            garbageCollectorDOM.current = null;
        }

        if (laserBuffer.current.sendIntervalObject) {
            clearInterval(laserBuffer.current.sendIntervalObject);
            laserBuffer.current.sendIntervalObject = null;
        }
    }

    function garbageCollector() {
        if (garbageCollectorDOM.current) return;

        garbageCollectorDOM.current = setInterval(async () => {
            try {
                const maxPage = pageInfo.current.totalPage;
                const currentPage = pageInfo.current.currentPage;
                const currentWindow = calculateRenderWindow(maxPage, currentPage);

                //find unnessary fabric object
                const outBoundFabrics = Object.keys(fabricObjects).filter(
                    page => !currentWindow.includes(parseInt(page)),
                );
                outBoundFabrics.map(async page => {
                    await removeFabricObject(parseInt(page));
                    console.log(`fabric garbage collected ${page}`);
                });

                //find unnessary DOM
                const targetDOMID = `pdfViewer_${content.info.id}`;
                const currentDOM = document.getElementById(targetDOMID).children;
                const desiredDOM = currentWindow.map(page => `page-${content.info.id}-${page}`);

                for (let i = 0; i < currentDOM.length; i++) {
                    let domID = currentDOM[i].id;
                    //find page DOM
                    if (domID.indexOf('page-') == 0) {
                        if (desiredDOM.indexOf(domID) == -1) {
                            await removeDOM(domID);
                            console.log(`dom garbage collected ${domID}`);
                        }
                    }
                }
            } catch (error) {
                console.log(error);
            }
        }, GARBAGE_INTERVAL);
    }

    function removeFabricObject(targetID) {
        return new Promise((resolve, reject) => {
            try {
                if (fabricObjects[targetID]._objects.length > 0) {
                    fabricObjects[targetID].dispose();
                }
                delete fabricObjects[targetID];
                resolve();
            } catch {
                reject(`${targetID} dispose failed`);
            }
        });
    }

    function removeDOM(targetID) {
        return new Promise((resolve, reject) => {
            try {
                let domObject = document.getElementById(targetID);
                domObject.remove();
                resolve();
            } catch {
                reject(`${targetID} DOM remove failed`);
            }
        });
    }

    const calculateRenderWindow = (maxPage, targetPage) => {
        let renderingWindow = [];

        if (targetPage) {
            const halfWindow = Math.floor(RENDER_WINDOW_SIZE / 2);
            const minPage = 1;

            let leftWindow, rightWindow;
            //calculaet left window
            leftWindow = targetPage - halfWindow;

            if (leftWindow < minPage) {
                //adjust left
                leftWindow = minPage;

                //calculate right
                rightWindow = leftWindow + RENDER_WINDOW_SIZE - 1;
            } else {
                //calculate right
                rightWindow = targetPage + halfWindow;

                if (rightWindow > maxPage) {
                    //adjust right
                    rightWindow = maxPage;

                    //calculate left
                    // leftWindow = rightWindow - RENDER_WINDOW_SIZE + 1;
                }
            }

            rightWindow = Math.min(maxPage, rightWindow);

            if (leftWindow && rightWindow) {
                //create window
                for (let i = leftWindow; i <= rightWindow; i++) {
                    renderingWindow.push(i);
                }
            } else {
                for (let i = minPage; i <= RENDER_WINDOW_SIZE; i++) {
                    renderingWindow.push(i);
                }
            }
        }

        return renderingWindow;
    };

    // fabric canvas render
    const initFabric = (num, object, url, ratio) => {
        try {
            let result = fabricObjects;
            let width = !splitScreenId
                ? document.getElementsByClassName('ContentsScreen')[0] &&
                  document.getElementsByClassName('ContentsScreen')[0].clientWidth
                : document.getElementById(`${splitScreenId}`) &&
                  document.getElementById(`${splitScreenId}`).clientWidth;

            console.log(width);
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

                    if (document.getElementById('page-' + content.info.id + '-' + num)) {
                        document.getElementById('page-' + content.info.id + '-' + num).style.width =
                            image.width * ratio + 'px';
                        document.getElementById(
                            'page-' + content.info.id + '-' + num,
                        ).style.height = image.height * ratio + 'px';
                        document.getElementById(
                            'page-' + content.info.id + '-' + num,
                        ).style.transform = `translateY(${
                            (num - 1) * image.height * ratio + num
                        }px)`;
                        if (width < image.width * ratio) {
                            document.getElementById(
                                'page-' + content.info.id + '-' + num,
                            ).style.left = '0px';
                        }

                        if (width >= image.width * ratio) {
                            document.getElementById(
                                'page-' + content.info.id + '-' + num,
                            ).style.left = '50%';
                            document.getElementById(
                                'page-' + content.info.id + '-' + num,
                            ).style.transform =
                                document.getElementById('page-' + content.info.id + '-' + num).style
                                    .transform + ' translateX(-50%)';
                        }
                    }

                    canvas.off('object:added');

                    if (content.markups && content.markups.length > 0) {
                        let markups = content.markups.filter(element => element.data.page === num);
                        markups.map(element => {
                            let markup = element;
                            let markup_data = {
                                content_id: content.info.id,
                                id: markup.id,
                                mode: markup.mode,
                                attribute: markup.attribute,
                                data: markup.data,
                            };
                            addObject(canvas, markup_data, markup.data.page);
                        });
                    }
                    let tool = toolbar && toolbar.mode ? toolbar : { mode: types.WAND_TOOL };
                    setToolEvent(tool, canvas);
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

    const handleScroll = () => {
        if (!isSendPan) {
            setIsSendPan(true);
            return;
        }

        const top = pdfViewerRef.current.scrollTop;
        const left = pdfViewerRef.current.scrollLeft;

        // update local scroll data
        updatePageInfo({ currentScrollTop: top, currentScrollLeft: left });

        // apply scroll related data
        applyScroll({ top, left });

        if (isControl) {
            sendPan();
        }
    };

    const applyScroll = scrollPosition => {
        //check if the data is not correct, then correct it
        if (
            pageInfo.current.currentScrollTop != scrollPosition.top ||
            pageInfo.current.currentScrollLeft != scrollPosition.left
        ) {
            //update local scroll data
            updatePageInfo({
                currentScrollTop: scrollPosition.top,
                currentScrollLeft: scrollPosition.left,
            });

            //scroll to position
            pdfViewerRef.current.scrollTop = scrollPosition.top;
            pdfViewerRef.current.scrollLeft = scrollPosition.left;
        }

        //get current page
        const page = getScrollPage(pdfViewerRef.current);

        // check if the page has changed
        if (page != pageInfo.current.currentPage) {
            //render page
            renderPages(page);
        }
    };

    const renderPages = async targetPage => {
        if (!targetPage) return;

        try {
            const maxPage = pageInfo.current.totalPage;
            const oldPage = pageInfo.current.currentPage;

            //update local page
            updatePageInfo({ currentPage: targetPage });
            console.log(`current page updated : ${JSON.stringify(pageInfo.current)}`);

            //1. get windows
            const newWindow = calculateRenderWindow(maxPage, targetPage);
            const oldWindow = calculateRenderWindow(maxPage, oldPage);

            //calculate new renderingQueue
            const validRemainingQueue = renderQueue.current.filter(page =>
                newWindow.includes(page),
            );
            const newPages = newWindow.filter(page => !oldWindow.includes(page));
            const renderingPages = validRemainingQueue.concat(newPages);
            const deletePages = oldWindow.filter(page => !newWindow.includes(page));
            renderQueue.current = renderingPages;

            //2. render pages
            if (renderQueue.current.length > 0) {
                console.log(
                    `rendering pages for target page ${targetPage} and QUEUE : ${renderQueue.current.toString()}`,
                );
                await addPages();
            }

            //3. remove unnecessary paegs
            destroyQueue.current = destroyQueue.current.concat(deletePages);

            //remove
            if (destroyQueue.current.length > 0) {
                console.log(
                    `removing pages for target page ${targetPage} and QUEUE : ${destroyQueue.current.toString()}`,
                );
                await removePages();
            }
        } catch (error) {
            console.log(`error while rendering page : ${targetPage}, ${error.message}`);
        }
    };

    const addPages = async retry => {
        //queue end condition
        if (renderQueue.current.length == 0 || retry > 50) {
            console.log(`renderQUEUE completed with ${retry} attempts`);
            return;
        }

        const page = renderQueue.current.shift();

        //add page
        await addPage(page);

        //check if the rendered page is still valid
        const currentWindow = calculateRenderWindow(
            pageInfo.current.totalPage,
            pageInfo.current.currentPage,
        );
        if (currentWindow.indexOf(page) == -1) {
            destroyQueue.current.push(page);
            console.log(
                `add unnessary page to destroy queue : ${page} for window [${currentWindow.toString()}]-> DQ : ${destroyQueue.current.toString()}`,
            );
        }

        await addPages((retry ? retry : 0) + 1);
    };

    const addPage = async page => {
        if (!pdfDoc.current) return;

        isRendering.current = true;

        const ratio = zoom.current * 0.01;
        let isRendered;

        await pdfDoc.current
            .getPage(page)
            .then(async function (pageObject) {
                var viewport = pageObject.getViewport({ scale: 2 });
                const canvas = document.createElement('canvas');
                canvas.id = 'page-' + content.info.id + '-' + page + '-canvas';
                const ctx = canvas.getContext('2d');
                canvas.height = viewport.height || viewport.viewBox[3]; /* viewport.height is NaN */
                canvas.width =
                    viewport.width || viewport.viewBox[2]; /* viewport.width is also NaN */

                // Render PDF page into canvas context
                var renderContext = {
                    canvasContext: ctx,
                    viewport: viewport,
                };

                var renderTask = pageObject.render(renderContext);
                // Wait for rendering to finish
                await renderTask.promise.then(function () {
                    let div = document.createElement('div');
                    div.className = `pdf-canvas pdf-canvas-${content.info.id}`;
                    div.id = 'page-' + content.info.id + '-' + page;
                    div.style.transform = `translateY(${
                        (page - 1) * originImages.current[page].height * ratio
                    }px)`;
                    pdfViewerRef.current.appendChild(div);
                    div.appendChild(canvas);

                    initFabric(page, canvas, canvas.toDataURL(), ratio);
                    isRendering.current = false;
                    isRendered = true;

                    // console.log(`[${page}] : rendering completed`);
                });
            })
            .catch(error => {
                isRendered = false;
                console.log(`[${page}] : rendering failed`);
            });

        return isRendered;
    };

    const removePages = async retry => {
        //queue end condition
        if (destroyQueue.current.length == 0 || retry > 50) {
            console.log(`removeQUEUE completed with ${retry} attempts`);
            return;
        }

        const page = destroyQueue.current.shift();

        //remove page
        await removePage(page);
        // const index = destroyQueue.current.indexOf(page);
        // destroyQueue.current.splice(index, 1);
        console.log(`exited removePage : ${page}`);

        await removePages((retry ? retry : 0) + 1);
    };

    const removePage = async page => {
        let isRemoved;

        //delete fabric object
        await removeFabricObject(page)
            .then(() => {
                isRemoved = true;
            })
            .catch(error => {
                isRemoved = false;
                console.log(`reomve fabric failed for page ${page}`);
            });

        //delete DOM
        await removeDOM('page-' + content.info.id + '-' + page)
            .then(() => {
                isRemoved = true;
            })
            .catch(error => {
                isRemoved = false;
                console.log(`reomve dom failed for page ${page}`);
            });

        // console.log(`[${page}] : page removed : ${isRemoved}`);

        return isRemoved;
    };

    const updatePageInfo = updateValue => {
        //update local data
        pageInfo.current = {
            ...pageInfo.current,
            ...updateValue,
        };
    };

    const calculateScrollPosition = scrollRatio => {
        try {
            const cumulatedTotalHeight = getCumulatedHeight(pageInfo.current.totalPage + 1);
            const cumulateMaxWidth = getMaxWidth(pageInfo.current.totalPage + 1);

            //calculate scroll position
            const top = cumulatedTotalHeight * scrollRatio.y;
            const left = cumulateMaxWidth * scrollRatio.x;

            return { top, left };
        } catch (error) {
            console.log(error.message);
            return null;
        }
    };

    const renderingManager = object => {
        //check duplicated data
        const newPoint = object.data;
        const lastPoint = laserBuffer.current.lastPoint;

        if (newPoint && newPoint.toString() != (lastPoint ? lastPoint.toString() : '')) {
            if (!isRendering.current) {
                //set buffer
                setLaserBufferData(object.data[0]);

                drawLaser(object.data, object.page);
                // drawLaser2(object.data, object.page);
            } else {
                console.log(
                    `[${newPoint.toString()}] currently something is rendering, skipping it`,
                );
            }
        }
    };

    const applyPan = pan => {
        //calculate total hegit by target page
        const cumulatedTotalHeight = getCumulatedHeight(pageInfo.current.totalPage + 1);
        const cumulateMaxWidth = getMaxWidth(pageInfo.current.totalPage + 1);

        if (cumulatedTotalHeight) {
            //calculate scroll position
            const scrollTop = cumulatedTotalHeight * pan.y;

            // update dom
            pdfViewerRef.current.scrollTop = scrollTop;

            //update variable
            pageInfo.current = {
                ...pageInfo.current,
                currentScrollTop: scrollTop,
            };
        }

        if (cumulateMaxWidth) {
            //calculate scroll position
            let scrollLeft = cumulateMaxWidth * pan.x;

            // update dom
            pdfViewerRef.current.scrollLeft = scrollLeft;
        }
    };

    const setToolEvents = toolbar => {
        const maxPage = pageInfo.current.totalPage;
        const currentPage = pageInfo.current.currentPage;
        const currentWindow = calculateRenderWindow(maxPage, currentPage);

        currentWindow.map(page => {
            if (fabricObjects[page]) {
                setToolEvent(toolbar, fabricObjects[page]);
            } else {
                console.log(`[${page}] failed to set tool bar`);
            }
        });
    };

    const setToolEvent = (tool, fCanvas) => {
        try {
            document.getElementById(`scroll-${content.info.id}`).style.zIndex =
                toolbar.mode === types.HAND_TOOL ? 2 : 0;

            if (isControl) {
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
                    document.getElementById(`scroll-${content.info.id}`).onmousedown =
                        handleMouseDown;
                    document.getElementById(`scroll-${content.info.id}`).ontouchstart =
                        handleMouseDown;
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
            } else {
                eventOff(fCanvas);
            }
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const eventOff = canvas => {
        try {
            if (!canvas) return;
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
        } catch (error) {
            console.log(error);
        }
    };

    const handleControlPage = value => {
        try {
            setIsSendPan(false);
            const scrolTop = getCumulatedHeight(value);

            updatePageInfo({ currentScrollTop: scrolTop });
            renderPages(parseInt(value));

            if (document.getElementById('page-' + content.info.id + '-' + value)) {
                //move to header of page directly
                window.location.href = '#page-' + content.info.id + '-' + value;
            } else {
                //scroll to page
                pdfViewerRef.current.scrollTop = scrolTop;
            }

            if (isControl) sendPan();
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const handleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            content_id: content.info.id,
            id: e.target.id,
            mode: types.ERASER_TOOL,
            attribute: null,
            data: { page: pageInfo.current.currentPage },
        };
        dispatch(removeSpaceContentMarkup({ content_id: content.info.id, id: e.target.id }));
        notifyRemoveMarkup(markup_data);
    };

    const handleAddedObject = e => {
        if (toolbar.mode === types.TEXT_TOOL) return;
        let page = Number(
            e.target.canvas
                .getElement()
                .id.replace('page-' + content.info.id + '-')
                .replace(/[^0-9]/g, ''),
        );
        e.target.set({
            id: uuid_v4(),
            type: toolbar.mode,
            selectable: false,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            absolutePositioned: true,
        });

        fabricObjects[page].renderAll();

        let markup_data = eventConvertData(e);
        dispatch(updateSpaceContentMarkup(markup_data));
        if (toolbar.mode === types.TEXT_TOOL) return;
        notifyAddMarkup(markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    const eventConvertData = e => {
        let result = null;
        let page = e.target.canvas
            .getElement()
            .id.replace('page-' + content.info.id + '-')
            .replace(/[^0-9]/g, '');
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
                    page: parseInt(page),
                    points: pathToCoordinateRatio(
                        e.target.path,
                        originImages.current[page].width,
                        originImages.current[page].height,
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
                    page: parseInt(page),
                    points: pathToCoordinateRatio(
                        e.target.path,
                        originImages.current[page].width,
                        originImages.current[page].height,
                    ),
                },
            };
        }
        return result;
    };

    const handleObjectTransform = e => {
        if (e === undefined) return;
        let page = Number(
            e.target.canvas
                .getElement()
                .id.replace('page-' + content.info.id + '-')
                .replace(/[^0-9]/g, ''),
        );
        let target = e.target;
        console.log(target);
        let markup_data = {
            content_id: content.info.id,
            id: target.id,
            mode: e.target.type,
            attribute: {
                color: colorCodeToColor(target.fill).type,
                align: target.textAlign,
            },
            data: {
                x: target.left / originImages.current[parseInt(page)].width,
                y: target.top / originImages.current[parseInt(page)].height,
                text: target.text.split('\n'),
                pt: target.fontSize * target.scaleX,
                page: page,
            },
        };

        notifyAddMarkup({ ...markup_data, mode: target.type });
        dispatch(updateContentMarkUps(markup_data));
    };
    const handleTextTransform = event => {
        setTextSubToolOption({
            ...textSubToolOption,
            isView: true,
            object: event.target,
        });
    };

    const handleAddText = event => {
        if (!event.absolutePointer) return;
        if (event.target && event.target.type !== 'text') return;
        if (fabricObjects[pageInfo.current.currentPage]) {
            fabricObjects[pageInfo.current.currentPage].off('object:modified');
        }
        if (event.target !== null) {
            fabricObjects[pageInfo.current.currentPage].on('object:modified', e => {
                handleObjectTransform(e.transform);
            });
            handleTextTransform(event);
            dispatch(
                setSpaceToolBar({
                    type: 'mode',
                    mode: toolbar.mode,
                    option: {
                        align: event.target.textAlign,
                        color: colorCodeToColor(event.target.fill),
                    },
                }),
            );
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
            lockScalingFlip: true,
            fontFamily: 'Noto Sans',
            temporary: true,
        });

        renderObjectConrol(target);
        fabricObjects[pageInfo.current.currentPage].add(target);
        fabricObjects[pageInfo.current.currentPage].setActiveObject(target);
        target.enterEditing();
        setActiveFabricObject(fabricObjects[pageInfo.current.currentPage].getActiveObject());
        target.on('editing:exited', () => {
            let page = Number(
                target.canvas
                    .getElement()
                    .id.replace('page-' + content.info.id + '-')
                    .replace(/[^0-9]/g, ''),
            );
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
                        x: target.left / originImages.current[parseInt(page)].width,
                        y: target.top / originImages.current[parseInt(page)].height,
                        text: target.text.split('\n'),
                        pt: target.fontSize * target.scaleX,
                        page: parseInt(page),
                    },
                };
                if (isEventControl.current) {
                    notifyAddMarkup(markup_data);
                    dispatch(addContentMarkUps(markup_data));
                    dispatch(updateSpaceContentMarkup(markup_data));
                } else {
                    fabricObjects[page].remove(target);
                }
            } else {
                fabricObjects[page].remove(target);
            }

            fabricObjects[page].renderAll();
            setActiveFabricObject(null);
        });
    };

    /** remote object control */
    const addObject = (canvas, markup, page) => {
        try {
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
                        selectable: false,
                        fontFamily: 'Noto Sans',
                        temporary: true,
                    });
                    renderObjectConrol(object);
                    canvas.discardActiveObject();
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
            canvas.discardActiveObject();
            if (isControl && toolbar.mode === types.TEXT_TOOL) {
                if (markup.mode !== types.TEXT_TOOL) return;
                object.set('selectable', true);
                renderObjectConrol(object);
                canvas.setActiveObject(object);
                canvas.renderAll();
            } else {
                canvas.renderAll();
            }
        } catch (error) {
            console.log(error);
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
        removeObject(target.id, pageInfo.current.currentPage);
    }

    const getScrollPage = screen => {
        const verticalScrollCenter = screen.scrollTop + screen.clientHeight * 0.5;

        let pageBoundIndex = 0;
        let page;

        // make page boundary index
        for (let i = 1; i <= pageInfo.current.totalPage; i++) {
            if (originImages.current[i]) {
                const targetPageSize = originImages.current[i].height * (zoom.current * 0.01);

                if (
                    verticalScrollCenter >= pageBoundIndex &&
                    verticalScrollCenter < pageBoundIndex + targetPageSize
                ) {
                    page = i;
                    break;
                } else {
                    pageBoundIndex += targetPageSize;
                }
            }
        }
        return page;
    };

    const getCumulatedHeight = page => {
        let height = 0;

        for (let i = 1; i < page; i++) {
            if (originImages.current[i]) {
                const targetPageSize = originImages.current[i].height * (zoom.current * 0.01);

                height += targetPageSize;
            }
        }

        return height;
    };

    const getMaxWidth = page => {
        let width = 0;

        for (let i = 1; i < page; i++) {
            if (originImages.current[i]) {
                const targetPageSize = originImages.current[i].width * (zoom.current * 0.01);

                width = targetPageSize >= width ? targetPageSize : width;
            }
        }

        return width;
    };

    const handleScrollPage = () => {
        if (!isSendPan) {
            setIsSendPan(true);
            return;
        }

        const scrollPage = getScrollPage(pdfViewerRef.current);

        if (scrollPage && pdfViewerRef.current.scrollTop != 1) {
            console.log(
                `scroll updated previsous page : ${pageInfo.current.currentPage}, scrolled page : ${scrollPage}`,
            );

            if (scrollPage != pageInfo.current.currentPage) {
                // console.log('SCROLL TOP UPDATED - handleScroll' + pdfViewerRef.current.scrollTop);
                //update page info
                pageInfo.current = {
                    ...pageInfo.current,
                    currentScrollTop: pdfViewerRef.current.scrollTop,
                };

                //request to render
                dispatch(setSpaceContentControlPage(content.info.id, scrollPage));
                renderPages(scrollPage);
            } else if (pageInfo.current.currentScrollTop != pdfViewerRef.current.scrollTop) {
                // console.log('SCROLL TOP UPDATED - handleScroll' + pdfViewerRef.current.scrollTop);
                // update scroll info
                pageInfo.current = {
                    ...pageInfo.current,
                    currentScrollTop: pdfViewerRef.current.scrollTop,
                };
            }

            if (isControl) {
                sendPan();
            }
        }
    };

    const sendPan = () => {
        const totalAdjustedHeight = getCumulatedHeight(pageInfo.current.totalPage + 1);
        const maxAdjustedWidth = getMaxWidth(pageInfo.current.totalPage + 1);

        const scrollTopRatio = pdfViewerRef.current.scrollTop / totalAdjustedHeight;
        const scrollLeftRatio = pdfViewerRef.current.scrollLeft / maxAdjustedWidth;

        let control_data = {
            content_id: content.info.id,
            mode: types.PAN,
            data: {
                point_ratio: {
                    x: scrollLeftRatio,
                    y: scrollTopRatio,
                },
            },
        };

        // console.log(`propagate data : ${JSON.stringify(control_data.data)}`);
        notifyUpdateNavigation(control_data);
        dispatch(setSpaceContentControlPan(control_data.content_id, control_data.data.point_ratio));
    };

    const handleMouseUp = function () {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.removeEventListener('touchmove', handleMouseMove);
        document.removeEventListener('touchend', handleMouseUp);

        document.getElementById(`scroll-${content.info.id}`).style.cursor = 'grab';
    };

    const handleMouseDown = function (e) {
        document.getElementById(`scroll-${content.info.id}`).style.cursor = 'grabbing';

        if (e.type === 'touchstart') {
            if (e.targetTouches.length > 1) {
            } else {
                pos = {
                    // The current scroll
                    left: pdfViewerRef.current.scrollLeft,
                    top: pdfViewerRef.current.scrollTop,
                    // Get the current mouse position
                    x: e.targetTouches[0].clientX,
                    y: e.targetTouches[0].clientY,
                };
                document.addEventListener('touchmove', handleMouseMove, false);
                document.addEventListener('touchend', handleMouseUp, false);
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
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
        }
    };

    const handleMouseMove = function (e) {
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
            currentScrollTop: pdfViewerRef.current.scrollTop,
        };
        sendPan();
    };

    /**laser 기능*/
    const initLaserBuffer = (contentID, page, mode) => {
        laserBuffer.current = {};

        //init
        laserBuffer.current.data = [];
        laserBuffer.current.lastPoint = [];

        //set additional info
        if (contentID && page && mode) {
            laserBuffer.current.content_id = contentID;
            laserBuffer.current.page = page;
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

    const startLaserBufferSender = (contentID, page, mode) => {
        laserBuffer.current.sendIntervalObject = null;
        initLaserBuffer(contentID, page, mode);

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

    const drawLaserStart = (x, y) => {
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

            if (laser.current.length >= 2) {
                isRendering.current = true;

                let arrPoint = laserBuffer.current.lastPoint.concat(laser.current);

                let path = new fabric.Path(
                    coordinateToPathRatio(
                        arrPoint,
                        originImages.current[page].width,
                        originImages.current[page].height,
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
                    duration: bufferSendRate,
                    onChange: fabricObjects[page].renderAll.bind(fabricObjects[page]),
                    onComplete: function () {
                        if (path.temporary === true) {
                            fabricObjects[page].remove(path);
                        } else {
                            console.log('FAIL TO REMOVE LASER');
                        }
                        isRendering.current = false;
                    },
                });

                laserBuffer.current.lastPoint = pathArray[pathArray.length - 1];
                laserBuffer.current.page = drawPage;

                laser.current = [];
                isRendering.current = false;
            }
        } catch (error) {
            isRendering.current = false;
            console.log(error.message);
        }
    };

    const drawLaserEnd = () => {
        // lastPoint.current = [];
        laser.current = [];
    };

    const handleLaserStart = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        isDrag = true;
        const page = event.e.target.offsetParent.offsetParent.id
            .replace('page-' + content.info.id + '-')
            .replace(/[^0-9]/g, '');

        if (!page) return;

        const x = event.absolutePointer.x / originImages.current[page].width;
        const y = event.absolutePointer.y / originImages.current[page].height;

        drawLaserStart(x, y);

        startLaserBufferSender(content.info.id, page, types.POINTING_TOOL);
    };

    const handleLaser = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        if (!isDrag) return;
        const page = event.e.target.offsetParent.offsetParent.id
            .replace('page-' + content.info.id + '-')
            .replace(/[^0-9]/g, '');

        if (!page) return;

        if (page == laserBuffer.current.page) {
            const x = event.absolutePointer.x / originImages.current[page].width;
            const y = event.absolutePointer.y / originImages.current[page].height;

            renderingManager({ data: [[x, y]], page });
        }
    };

    const handleLaserEnd = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        isDrag = false;

        const page = event.e.target.offsetParent.offsetParent.id
            .replace('page-' + content.info.id + '-')
            .replace(/[^0-9]/g, '');

        if (!page) return;

        drawLaserEnd();

        quitLaserBufferSender();
    };
    /** end laser 기능 */

    const handleZoom = result => {
        console.log(
            'split screen',
            document.getElementById(`${splitScreenId}`)?.clientWidth,
            'contentscreen',
            document.getElementsByClassName('ContentsScreen')[0].clientWidth,
        );
        if (result != zoom.current) {
            let control_data = {
                content_id: content.info.id,
                mode: types.ZOOM_TOOL,
                data: { ratio: (result * 0.01) / stdRatio },
            };

            notifyUpdateNavigation(control_data);
            dispatch(
                setSpaceContentControlZoom(control_data.content_id, control_data.data.ratio * 100),
            );

            if (isControl || (!isControl && !content.isFollow)) {
                changeZoom(result);
            }
        }
    };

    const changeZoom = async result => {
        if (
            !originImages.current ||
            Object.keys(originImages.current).length === 0 ||
            pageInfo.current.currentPage === 0
        )
            return;
        try {
            let width = originImages.current[pageInfo.current.currentPage].width * result * 0.01;
            let height = originImages.current[pageInfo.current.currentPage].height * result * 0.01;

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

            let tempDiv = document.getElementsByClassName('pdf-canvas-' + content.info.id);
            document.getElementById(`scroll-${content.info.id}`).style.width =
                originImages.current[pageInfo.current.currentPage].width * (result * 0.01) + 'px';

            let scrollHeight = 0;
            Object.keys(tempDiv).map((key, value) => {
                let pageNum = Number(
                    tempDiv[value].id
                        .replace('page-' + content.info.id + '-')
                        .replace(/[^0-9]/g, ''),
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
                    !splitScreenId
                        ? document.getElementsByClassName('ContentsScreen')[0] &&
                          document.getElementsByClassName('ContentsScreen')[0].clientWidth <= width
                        : document.getElementById(`${splitScreenId}`) &&
                          document.getElementById(`${splitScreenId}`).clientWidth <= width
                ) {
                    tempDiv[value].style.left = '0px';
                }

                if (
                    !splitScreenId
                        ? document.getElementsByClassName('ContentsScreen')[0] &&
                          document.getElementsByClassName('ContentsScreen')[0].clientWidth > width
                        : document.getElementById(`${splitScreenId}`) &&
                          document.getElementById(`${splitScreenId}`).clientWidth > width
                ) {
                    tempDiv[value].style.left = '50%';
                    tempDiv[value].style.transform =
                        tempDiv[value].style.transform + ' translateX(-50%)';
                }
            });

            document.getElementById(`scroll-${content.info.id}`).style.height =
                (pageInfo.current.totalPage - 1) *
                    originImages.current[pageInfo.current.totalPage].height *
                    (result * 0.01) +
                originImages.current[pageInfo.current.totalPage].height * (result * 0.01) +
                'px';

            Object.keys(fabricObjects).map((key, value) => {
                let page = Number(key);
                let width = originImages.current[page].width * (result * 0.01);
                let height = originImages.current[page].height * (result * 0.01);

                if (fabricObjects[page].lowerCanvasEl) {
                    fabricObjects[page].zoomToPoint(
                        {
                            x: 0,
                            y: 0,
                        },
                        result * 0.01,
                    );
                    fabricObjects[page].setWidth(width);
                    fabricObjects[page].setHeight(height);
                    fabricObjects[page].renderAll.bind(fabricObjects[page]);
                }
            });

            const currentWidth =
                originImages.current[pageInfo.current.currentPage].width * (zoom.current * 0.01);
            const currentHeight =
                originImages.current[pageInfo.current.currentPage].height * (zoom.current * 0.01);

            pdfViewerRef.current.scrollLeft =
                pdfViewerRef.current.scrollLeft + (width - currentWidth) / 2;

            const prePagePosition =
                (pageInfo.current.currentPage - 1) *
                originImages.current[pageInfo.current.currentPage].height *
                (zoom.current * 0.01);

            const nextPagePosition =
                (pageInfo.current.currentPage - 1) *
                originImages.current[pageInfo.current.currentPage].height *
                (result * 0.01);

            const Rh1 = pdfViewerRef.current.clientHeight / 2;
            const Rh2 = pageInfo.current.currentScrollTop - prePagePosition;

            const R1 = Rh1 + Rh2;

            const Rate1 = R1 / currentHeight;

            const R2 = height * Rate1;

            pdfViewerRef.current.scrollTop =
                nextPagePosition + R2 - pdfViewerRef.current.clientHeight / 2;

            zoom.current = result;
            setPrintZoom(zoom.current);
        } catch (error) {
            console.log(error);
        }
    };

    const removeObject = (id, page) => {
        if (!fabricObjects[page]) return;
        fabricObjects[page].getObjects().forEach(function (o) {
            if (o.temporary !== false && o.id === id) {
                fabricObjects[page].remove(o);
                fabricObjects[page].renderAll();
            }
        });
    };

    const removeLaserObject = page => {
        if (!fabricObjects[page]) return;
        try {
            console.log(`deleting lasers : ${fabricObjects[page]._objects.length}`);
            fabricObjects[page].getObjects().map(object => {
                if (object.type == 'laser') {
                    fabricObjects[page].remove(object);
                }
            });

            fabricObjects[page].renderAll();
        } catch (error) {
            console.log(`[${page}] error while removing laser ${error}`);
        }
    };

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
        for (let key of Object.keys(fabricObjects)) {
            fabricObjects[key].off('object:added');
            fabricObjects[key].off('object:removed');
            fabricObjects[key].discardActiveObject();
        }

        if (
            (sourceArray.length === 0 && sourceArray.length < targetArray.length) ||
            sourceArray.length < targetArray.length
        ) {
            for (let element of targetArray) {
                let event = types.MARKUP_LINE;
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;

                notifyAddMarkup(element);
                dispatch(updateSpaceContentMarkup(element));
                if (fabricObjects[element.data.page])
                    addObject(fabricObjects[element.data.page], element, element.data.page);
            }
        } else if (sourceArray.length > targetArray.length) {
            const removeArray = sourceArray.filter(x => !targetArray.includes(x));
            for (let element of removeArray) {
                notifyRemoveMarkup({
                    ...element,
                    mode: types.ERASER_TOOL,
                });
                removeObject(element.id, element.data.page);
                dispatch(removeSpaceContentMarkup({ content_id: content.info.id, id: element.id }));
            }
        } else if (sourceArray.length === targetArray.length) {
            for (let element of targetArray) {
                let event = types.MARKUP_LINE;
                if (element.mode === types.TEXT_TOOL) event = types.MARKUP_TEXT;
                notifyAddMarkup(element);
                dispatch(updateSpaceContentMarkup(element));
                addObject(fabricObjects[element.data.page], element, element.data.page);
            }
        }

        for (let key of Object.keys(fabricObjects)) {
            fabricObjects[key].on('object:added', handleAddedObject);
            fabricObjects[key].on('object:removed', handleRemoveObject);
            fabricObjects[key].renderAll();
        }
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
                    text: 'Content could not be added',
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

    return (
        <>
            <div
                className="PDFViewer"
                id={`pdfViewer_${content.info.id}`}
                ref={pdfViewerRef}
                onScroll={handleScroll}
                style={!isActiveSplitContent ? { overflow: 'hidden' } : null}
            >
                {Object.keys(toolbar).length !== 0 &&
                    !isNoteCapture &&
                    !isQuickCapture &&
                    isControl && (
                        <div className="BottomFrame">
                            <ToolBar
                                toolType={types.PDF_TOOL}
                                content={content}
                                zoom={printZoom}
                                totalPage={pageInfo.current.totalPage}
                                currentPage={pageInfo.current.currentPage}
                                onPage={handleControlPage}
                                onZoom={handleZoom}
                                onUndo={handleUndo}
                                onRedo={handleRedo}
                                onReset={handleReset}
                                orginWidth={
                                    !splitScreenId
                                        ? document.getElementsByClassName('ContentsScreen')[0] &&
                                          document.getElementsByClassName('ContentsScreen')[0]
                                              .clientWidth
                                        : document.getElementById(`${splitScreenId}`) &&
                                          document.getElementById(`${splitScreenId}`).clientWidth
                                }
                                activeObject={activeFabricObject}
                            />
                        </div>
                    )}
            </div>
            {isLoading && <PageLoading />}
        </>
    );
};

export default PDFViewer;
