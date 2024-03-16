import * as React from 'react';
import '../../Style/Space.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import * as types from '../../type';
import ToolBar from '../ToolBar/ToolBar';
import {
    notifyUpdateNavigation,
    notifyRemoveMarkup,
    notifyAddMarkup,
    notifyClearMarkups,
    notifyOpenContent,
    notifyPointer,
} from '../../socket';
import {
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
    resetCommand,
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
import FailedOpenContent from '../../../Common/ETC/FailedOpenContent';
import { ActionCreators } from 'redux-undo';
import html2canvas from 'html2canvas';
import {
    calculatePresenterCoordSync,
    calculateAudienceCoordSync,
    getTargetScreenSize,
    updateCanvasTranslate,
    updateFabricSize,
    calculateScrollArea,
    setScrollPosition,
    calculateAreaOfInterestAdjustment,
    checkDeviceScreenLimit,
    calculateFitRatio,
} from '../../../../utils/coord_sync';

import { captureUploader } from '../../../../utils/uploader';
import { findWindowContentIndex } from '../../../../utils/getWindowInfo';
import { pdfjs } from 'react-pdf';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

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
        isDisabledSplitContent,
        isActivated,
        isContentList,
        isChat,
        targetWindow,
        disableScroll,
        isResizing,
    } = props;

    const dispatch = useDispatch();
    const history = useHistory();
    const spaceInfo = useSelector(state => state.space.info);
    const spaceAttendees = useSelector(state => state.space.attendees);
    const contentMarkups = useSelector(state => state.content_markups);
    const toolbar = useSelector(state => state.space.toolbar);
    const reArrangeStatus = useSelector(state => state.space.rearrange_status);
    const command = useSelector(state => state.space.command);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);
    const currentUser = useSelector(state => state.current_user);
    const capturedContentId = useSelector(state => state.space.captured_content);

    const [textSubToolOption, setTextSubToolOption] = React.useState({
        isView: false,
        object: null,
    });
    const [activeFabricObject, setActiveFabricObject] = React.useState(null);
    const [isZoomPlusDisable, setIsZoomPlusDisable] = React.useState(false);
    const [fabricObjects, setFabricObjects] = React.useState({});
    const [isLoading, setIsLoading] = React.useState(false);
    const [isFailed, setIsFailed] = React.useState(false);
    const pageInfo = React.useRef({
        totalPage: 0,
        currentPage: 0,
        currentScrollTop: 0,
    });
    const originImages = React.useRef({});
    const pdfDoc = React.useRef();
    const pdfViewerRef = React.useRef();
    const laser = React.useRef([]);
    const renderLimitTimer = React.useRef();
    const isRendering = React.useRef(false);
    const isInitialized = React.useRef(false);
    const renderQueue = React.useRef([]);
    const destroyQueue = React.useRef([]);
    const isEventControl = React.useRef(false);

    const [zoomDisplay, setZoomDisplay] = React.useState(0);
    const localZoom = React.useRef(1.0);
    const localPan = React.useRef({});
    const localRatio = React.useRef({});
    const isActivatedRef = React.useRef();

    let pos = { top: 0, left: 0, x: 0, y: 0 };

    let isDrag = false;
    const bufferSendRate = 500; //0.5sec
    const laserBuffer = React.useRef({});
    const coordSyncRatio = React.useRef({});

    const RENDER_WINDOW_SIZE = 5;
    const GARBAGE_INTERVAL = 3000;
    const RENDERING_LIMIT = 3000;
    const garbageCollectorDOM = React.useRef();
    const scrollPosition = React.useRef();

    const isSendPan = React.useRef(true);

    //pdf가 열렸을 때 initialize pdf
    React.useEffect(() => {
        async function initPDF() {
            //1.page scroll 생성 및 총 page 정보 가져오기
            await initPdfInfo(content.info.id);

            checkDEAutoOpen();

            garbageCollector();
            isEventControl.current = isControl;
        }
        initPDF();

        return () => {
            clearIntervals();
        };
    }, [content?.info.id]);

    React.useEffect(() => {
        isActivatedRef.current = isActivated;
    }, [isActivated]);

    React.useEffect(() => {
        // side menu가 열릴때 isSendPan = false 방지
        isSendPan.current = true;
    }, [isChat, isContentList]);

    React.useEffect(() => {
        if (isResizing) {
            pdfViewerRef.current.style.overflow = 'hidden';
        } else {
            pdfViewerRef.current.style.overflow = 'auto';
        }
    }, [isResizing]);

    React.useEffect(() => {
        // if (!pageInfo.current ) return;
        if (!pageInfo.current || reArrangeStatus !== 'completed') return;
        if (!windowInfo?.ratio) return;
        if (JSON.stringify(localRatio.current) === windowInfo.ratio) {
            console.log('duplicated ratio adjustment, pass it');
            return;
        }

        //스왑 모드일 경우는 pan 데이터 전송금지
        if (command === 'WINDOW_SWAP') {
            console.log('window swap, pass it');
            isSendPan.current = false;
        }

        console.log(`applying window resize for content: ${content.info.title}`);
        /*윈도우의 비율이 변경됨
         -줌을 다시 맞춰야함
         -윈도우 사이즈가 바뀐다고 관심영역이 변경되는것은 아님 -> sync ratio는 변경 안됨
        */

        //현재 컨텐트에 해당되는 윈도우 사이즈 구하기
        const windowIndex = findWindowContentIndex(windowInfo.contents, content.info.id);
        if (windowIndex < 0) return;
        const renderingViewer = document.querySelector(`.RenderingViewer`);
        const widthAdjustment = windowIndex === 0 ? 0 : 30;
        const screenSize = {
            width: renderingViewer.clientWidth * windowInfo.ratio[windowIndex] - widthAdjustment,
            height: renderingViewer.clientHeight - 44,
        };

        //원본 컨텐트 사이즈 계산
        const totalHeight = getCumulatedHeight(pageInfo.current.totalPage);
        const maxWidth = getMaxWidth(pageInfo.current.totalPage);
        if (!totalHeight || !maxWidth) return;
        //새로운 줌배율 계산
        let syncData = calculateAudienceCoordSync(
            screenSize,
            { width: maxWidth, height: totalHeight },
            content.control.sync_ratio,
        );

        //줌배율 반영
        // if(isControl){

        applyZoom(syncData.zoom);
        // }

        //FIXME 순차적으로 윈도우 생성 사이즈 변경이 안되서 임의로 넣은 스크롤 반영
        setTimeout(() => {
            setScrollPosition(pdfViewerRef.current, syncData);
            setLocalPan(syncData);
        }, 10);

        localRatio.current = { ...windowInfo.ratio };
    }, [windowInfo.ratio]);

    React.useEffect(() => {
        isEventControl.current = isControl;
        setActiveFabricObject(null);
        setTextSubToolOption({
            isView: false,
            object: null,
        });
        for (let key of Object.keys(fabricObjects)) {
            fabricObjects[key].discardActiveObject();
        }
        dispatch(resetContentMarkUps());
        for (let markup of content.markups) {
            dispatch(updateContentMarkUps(markup));
        }
        dispatch(ActionCreators.clearHistory());
    }, [isControl]);

    //control 동기화
    React.useEffect(() => {
        if (
            content.is_follow === false ||
            isControl ||
            !content.control.sync_ratio ||
            !pageInfo.current.totalPage
        )
            return;

        console.log(`content sync ratio updated: ${content.info.title}`);

        const totalHeight = getCumulatedHeight(pageInfo.current.totalPage);
        const maxWidth = getMaxWidth(pageInfo.current.totalPage);

        let screenSize;
        if (pdfViewerRef.current.clientWidth && pdfViewerRef.current.clientHeight) {
            screenSize = {
                width: pdfViewerRef.current.clientWidth,
                height: pdfViewerRef.current.clientHeight,
            };
        } else {
            screenSize = getTargetScreenSize(content.info.id);
        }

        let syncData = calculateAudienceCoordSync(
            screenSize,
            { width: maxWidth, height: totalHeight },
            content.control.sync_ratio,
        );

        handleZoom(syncData.zoom);

        //mobile device limit adjust logic
        if (isMobile && syncData.zoom !== localZoom.current) {
            let screenSize;
            if (pdfViewerRef.current.clientWidth && pdfViewerRef.current.clientHeight) {
                screenSize = {
                    width: pdfViewerRef.current.clientWidth,
                    height: pdfViewerRef.current.clientHeight,
                };
            } else {
                screenSize = getTargetScreenSize(content.info.id);
            }

            const data = calculatePresenterCoordSync(
                screenSize,
                { width: maxWidth * localZoom.current, height: totalHeight * localZoom.current },
                { left: localPan.current.left, top: localPan.current.top },
            );
            let diffTop =
                pdfViewerRef.current.scrollTop * (data.height - content.control.sync_ratio.height);
            let diffLeft =
                pdfViewerRef.current.scrollLeft * (data.width - content.control.sync_ratio.width);
            syncData.top = syncData.top * (localZoom.current / syncData.zoom) - diffTop;
            syncData.left = syncData.left * (localZoom.current / syncData.zoom) - diffLeft;
        }

        // apply scroll related data
        applyScroll(syncData);
    }, [content.control.sync_ratio]);

    //pdf가 activate 되었을때
    React.useEffect(() => {
        if (isFailed) return;
        if (Object.keys(originImages.current).length === 0 || !pdfViewerRef.current.clientWidth)
            return;

        if (isActivated) {
            console.log(`content activated changed: ${content.info.title}`);
            if (isControl) {
                //1. default toolbar 설정
                dispatch(
                    setSpaceToolBar({
                        type: types.WAND_TOOL,
                        option: null,
                    }),
                );
            }

            //re-adjust scroll, when pdf is initialized in background
            if (pdfViewerRef.current.clientTop !== localPan.current.top) {
                setScrollPosition(pdfViewerRef.current, localPan.current);
                const page = getScrollPage(pdfViewerRef.current);
                if (page !== pageInfo.current.currentPage) {
                    renderPages(page, { type: types.WAND_TOOL, option: null });
                }
            }
            dispatch(resetContentMarkUps());
            for (let markup of content.markups) {
                dispatch(updateContentMarkUps(markup));
            }
            dispatch(ActionCreators.clearHistory());

            garbageCollector();
        } else {
            clearIntervals();
        }
    }, [reArrangeStatus, isActivated]);

    //toolbar 변경이 일어났을때
    React.useEffect(() => {
        if (!fabricObjects || Object.keys(fabricObjects).length <= 0 || !toolbar.type) return;

        if (isActivated) {
            setToolEvents(toolbar);
        }
    }, [toolbar]);

    React.useEffect(() => {
        if (!fabricObjects || Object.keys(fabricObjects).length <= 0 || !toolbar.type) return;

        setToolEvents({ type: types.WAND_TOOL });
        dispatch(
            setSpaceToolBar({
                type: types.WAND_TOOL,
                option: null,
            }),
        );

        updateContentSize();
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
        if (isControl || !content.temp_data || !content.temp_data.laser) return;
        initLaserBuffer();
        renderingManager({
            data: content.temp_data.laser.data,
            page: content.temp_data.laser.page,
        });
    }, [content.temp_data && content.temp_data.laser]);

    React.useEffect(() => {
        if (
            capturedContentId === content.info.id &&
            (isQuickCapture || isNoteCapture) &&
            pageInfo.current.totalPage > 0
        ) {
            html2canvas(pdfViewerRef.current, {
                onclone: function (clonedDoc) {
                    if (isQuickCapture) return;
                    const clonedViewer = clonedDoc.getElementById(
                        `${content.info.type}_${content.info.id}`,
                    );
                    clonedViewer.style.display = 'flex';
                    clonedViewer.style.position = 'absolute';
                    clonedViewer.style.zIndex = '-9999';
                    clonedViewer.style.height = '100%';
                    clonedViewer.style.width = '100%';
                },
            }).then(function (canvas) {
                canvas.toBlob(async function (blob) {
                    const info = {
                        companyID: spaceInfo.company_id,
                        privacyLevel: spaceInfo.privacy_level,
                        userId: currentUserID,
                        originalTitle: content.info.title,
                        spaceGroup: spaceInfo.space_group,
                    };
                    const file = {
                        size: blob.size,
                        type: isQuickCapture ? 'quick_capture' : 'note',
                        blob,
                    };

                    try {
                        if (isQuickCapture) {
                            const result = await captureUploader(info, file, {
                                data: notificationStatus,
                                set: setNotificationStatus,
                            });
                            if (result.success) {
                                notifyOpenContent(targetWindow, result.contentId);
                                setIsQuickCapture(false);
                            }
                        }

                        if (isNoteCapture) {
                            dispatch(
                                updateSpaceTempNote({
                                    contentId: content.info.id,
                                    // imageContentId: result.imageContentId,
                                    // file: blob,
                                    file: blob,
                                }),
                            );
                        }
                    } catch (error) {
                        if (isQuickCapture) content = 'Quick Capture';
                        if (isNoteCapture) content = 'Note';
                    }
                });
            });
        }
    }, [isQuickCapture, isNoteCapture]);

    React.useEffect(() => {
        if (textSubToolOption === null || textSubToolOption.object === null || activeFabricObject)
            return;
        try {
            let markup = content.markups.find(
                element => element.id === textSubToolOption.object.id,
            );

            if (!markup) return;

            if (toolbar.type === types.TEXT_TOOL) {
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
    const UrlExists = url => {
        //FIXME: 이부분 공통 유틸로 이동
        try {
            let http = new XMLHttpRequest();
            http.open('HEAD', url, false);
            http.send();
            if (http.status != 404) {
                return true;
            } else {
                setIsFailed(true);
                return false;
            }
        } catch (e) {
            console.log('[ERROR] ' + e.message);
            setIsFailed(true);
            return false;
        }
    };

    const initPdfInfo = async contentID => {
        if (!UrlExists(content.info.url)) return;
        setIsLoading(true);

        let scrollDiv = document.createElement('div');
        scrollDiv.className = `ScrollFrame`;
        scrollDiv.id = `scroll-${contentID}`;
        pdfViewerRef.current.appendChild(scrollDiv);

        const loadingTask = pdfjs.getDocument(content.info.url);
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
                            scale,
                        });

                        images[i] = {
                            width: viewport.width || viewport.viewBox[2],
                            height: viewport.height || viewport.viewBox[3],
                        };

                        if (i === pdf.numPages) {
                            //store image
                            originImages.current = { ...images };

                            let screenSize;
                            if (
                                pdfViewerRef.current.clientWidth &&
                                pdfViewerRef.current.clientHeight
                            ) {
                                screenSize = {
                                    width: pdfViewerRef.current.clientWidth,
                                    height: pdfViewerRef.current.clientHeight,
                                };
                            } else {
                                screenSize = getTargetScreenSize(content.info.id);
                            }

                            //get original content size
                            const maxWidth = getMaxWidth(pdf.numPages);
                            const totalHeight = getCumulatedHeight(pdf.numPages);

                            //set zoom
                            if (content.control.sync_ratio) {
                                const syncData = calculateAudienceCoordSync(
                                    screenSize,
                                    { width: maxWidth, height: totalHeight },
                                    content.control.sync_ratio,
                                );

                                localZoom.current = syncData.zoom;
                            } else {
                                if (maxWidth > 0) {
                                    localZoom.current = screenSize.width / maxWidth;
                                } else {
                                    localZoom.current = 1.0;
                                }
                            }

                            setZoomDisplay(localZoom.current);

                            //set pan
                            localPan.current.top = 0;
                            localPan.current.left = 0;
                            localPan.current.right = 0;

                            //make scroll area
                            const scrollArea = calculateScrollArea(
                                maxWidth,
                                totalHeight,
                                localZoom.current,
                            );
                            scrollDiv.style.width = scrollArea.width;
                            scrollDiv.style.height = scrollArea.height;
                            scrollDiv.style.zIndex = 0;

                            const scrollPage = getScrollPage(pdfViewerRef.current);
                            renderPages(scrollPage, { type: types.WAND_TOOL, option: null });
                            dispatch(
                                setSpaceToolBar({
                                    type: types.WAND_TOOL,
                                    option: null,
                                }),
                            );

                            setIsLoading(false);
                            if (!content?.control?.sync_ratio && isControl) {
                                sendPan();
                            }
                        }
                    } catch (error) {
                        if (process.env.REACT_APP_START_TYPE === 'development') {
                            console.log('[ERROR] ' + error.message);
                        }
                        setIsLoading(false);
                    }
                });
            }
        });
    };

    const checkDEAutoOpen = () => {
        //DE로 자동 열린 경우 해당 페이지 스크롤링
        const pageRegex = /&page=(\d+)/;
        const matchedPageInfo = history.location.search.match(pageRegex);
        if (matchedPageInfo) {
            const page = parseInt(matchedPageInfo[1]);
            const scrollTop = getScrollPosition(page);
            setScrollPosition(pdfViewerRef.current, { top: scrollTop, left: 0 });

            // check if the page has changed
            if (page !== pageInfo.current.currentPage) {
                //render page
                renderPages(page, { type: types.WAND_TOOL, option: null });
            }
        }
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
                const desiredDOM = currentWindow.map(page => `pdf-${content.info.id}-${page}`);

                for (let i = 0; i < currentDOM.length; i++) {
                    let domID = currentDOM[i].id;
                    //find page DOM
                    if (domID.indexOf('pdf-') == 0) {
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
            if (maxPage == targetPage && maxPage > RENDER_WINDOW_SIZE) {
                leftWindow = targetPage - RENDER_WINDOW_SIZE + 1;
            } else {
                leftWindow = targetPage - halfWindow;
            }

            if (leftWindow < minPage) {
                //adjust left
                // leftWindow = minPage;

                //calculate right
                rightWindow = leftWindow + RENDER_WINDOW_SIZE - 1;
            } else {
                //calculate right
                rightWindow = targetPage + halfWindow;
            }

            //total page boundray adjustment
            leftWindow = Math.max(minPage, leftWindow);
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
    const initFabric = async (num, object, url, zoomRatio, tool) => {
        try {
            let result = fabricObjects;

            let screenSize;
            if (pdfViewerRef.current.clientWidth && pdfViewerRef.current.clientHeight) {
                screenSize = {
                    width: pdfViewerRef.current.clientWidth,
                    height: pdfViewerRef.current.clientHeight,
                };
            } else {
                screenSize = getTargetScreenSize(content.info.id);
            }

            let canvas = new fabric.Canvas(object.id, {
                width: screenSize.width,
                id: num,
            });
            //to prevent ipad white screen
            canvas.enableRetinaScaling = false;

            await fabric.Image.fromURL(
                url,
                function (image, isError) {
                    if (!isError) {
                        canvas.off('object:added');
                        image.set('selectable', false);
                        image.set('evented', false);
                        image.set('erasable', false);
                        image.set('temporary', false);

                        canvas.add(image);

                        const renderSize = {
                            width: image.width * zoomRatio,
                            height: image.height * zoomRatio,
                        };
                        // const yAdjustment = (num - 1) * renderSize.height + num;
                        const yAdjustment = getCumulatedHeight(num - 1) * localZoom.current;
                        updateFabricSize(canvas, renderSize, zoomRatio);

                        updateCanvasTranslate(
                            document.getElementById('pdf-' + content.info.id + '-' + num),
                            renderSize,
                            screenSize,
                            yAdjustment,
                            false,
                        );

                        if (content.markups && content.markups.length > 0) {
                            let markups = content.markups.filter(
                                element => element.data.page === num,
                            );
                            markups.map(element => {
                                let markup = element;
                                let markup_data = {
                                    space_content_id: content.info.id,
                                    id: markup.id,
                                    type: markup.type,
                                    attribute: markup.attribute,
                                    data: markup.data,
                                };
                                addObject(canvas, markup_data, markup.data.page);
                            });
                        }
                        setToolEvent(tool, canvas);
                        canvas.renderAll();
                        result[num] = canvas;
                        setFabricObjects({ ...result });
                    }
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
        if (disableScroll.current) {
            disableScroll.current = false;
            return;
        }
        if (!isSendPan.current) {
            isSendPan.current = true;
            return;
        }

        const top = pdfViewerRef.current.scrollTop;
        const left = pdfViewerRef.current.scrollLeft;

        console.log(`HANDLE SCROLL:${top}`);
        // apply scroll related data
        if (applyScroll({ top, left })) {
            if (isControl) {
                sendPan();
            } else {
                console.log(`window swapping, skip propagation`);
                dispatch(resetCommand());
            }
        }
    };

    const applyZoom = async targetZoom => {
        if (
            !originImages.current ||
            Object.keys(originImages.current).length === 0 ||
            pageInfo.current.currentPage === 0
        )
            return;

        const renderingPageSize = {
            width: originImages.current[pageInfo.current.currentPage].width * targetZoom,
            height: originImages.current[pageInfo.current.currentPage].height * targetZoom,
        };
        // if (checkDeviceScreenLimit(renderingPageSize) && isActivated) {
        //     setNotificationStatus({
        //         success: false,
        //         open: true,
        //         text: `The maximum zoom size has been exceeded.`,
        //     });
        //     return;
        // }

        try {
            //update local zoom value
            localZoom.current = targetZoom;
            setZoomDisplay(localZoom.current);

            // scroll area adjust
            updateContentSize();

            updateScrollPanel(renderingPageSize, localZoom.current);
            console.log(`zoom changed : ${content.info.title} ${localZoom.current}`);
        } catch (error) {
            console.log(error);
        }
    };

    const updateScrollPanel = (renderingSize, zoom) => {
        if (isNaN(renderingSize.width) || isNaN(zoom)) return;

        let screenSize;
        // if (pdfViewerRef.current.clientWidth && pdfViewerRef.current.clientHeight) {
        //     screenSize = {
        //         width: pdfViewerRef.current.clientWidth,
        //         height: pdfViewerRef.current.clientHeight,
        //     };
        // } else {
        //     screenSize = getTargetScreenSize(content.info.id);
        // }
        const windowIndex = findWindowContentIndex(windowInfo.contents, content.info.id);
        if (windowIndex < 0) return;

        const renderingViewer = document.querySelector(`.RenderingViewer`);
        const widthAdjustment = windowIndex === 0 ? 0 : 30;
        screenSize = {
            width: renderingViewer.clientWidth * windowInfo.ratio[windowIndex] - widthAdjustment,
            height: renderingViewer.clientHeight - 44,
        };

        document.getElementById(`scroll-${content.info.id}`).style.width =
            originImages.current[pageInfo.current.currentPage].width * zoom + 'px';

        if (screenSize.width <= renderingSize.width) {
            document.getElementById(`scroll-${content.info.id}`).style.left = '0px';
            document.getElementById(`scroll-${content.info.id}`).style.transform = null;
        } else {
            document.getElementById(`scroll-${content.info.id}`).style.left = '50%';
            document.getElementById(`scroll-${content.info.id}`).style.transform =
                'translateX(-50%) ';
        }

        let height = 0;
        for (let key of Object.keys(originImages.current)) {
            height = height + originImages.current[key].height * zoom;
        }

        document.getElementById(`scroll-${content.info.id}`).style.height = height + 'px';
    };

    const applyScroll = syncData => {
        if (isInitialized && !isInitialized.current) return;
        scrollPosition.current = syncData;
        let isUpdated = false;
        //check if the data is changed
        if (localPan.current.top != syncData.top || localPan.current.left != syncData.left) {
            //scroll to position
            setScrollPosition(pdfViewerRef.current, syncData);

            //update local pan data
            setLocalPan(syncData);

            //get current page
            const page = getScrollPage(pdfViewerRef.current);

            console.log(`scroll to page [${page}]`);

            // check if the page has changed
            if (page != pageInfo.current.currentPage) {
                //render page
                renderPages(page, toolbar);
            }

            isUpdated = true;
            console.log(`pan changed : ${JSON.stringify(localPan.current)}`);
        }

        return isUpdated;
    };

    const renderPages = async (targetPage, tool) => {
        if (!targetPage) return;

        try {
            const maxPage = pageInfo.current.totalPage;
            const oldPage = pageInfo.current.currentPage;

            //update local page
            updatePageInfo({ currentPage: targetPage });
            console.log(`render page updated : ${pageInfo.current.currentPage}`);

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
                    `initiate render queue for page ${targetPage} and QUEUE : ${renderQueue.current.toString()}`,
                );
                await addPages(tool);
            }

            //3. remove unnecessary paegs
            destroyQueue.current = destroyQueue.current.concat(deletePages);

            //remove
            if (destroyQueue.current.length > 0) {
                console.log(
                    `initiate delete queue for page ${targetPage} and QUEUE : ${destroyQueue.current.toString()}`,
                );
                await removePages();
            }
        } catch (error) {
            console.log(`error while rendering page : ${targetPage}, ${error.message}`);
        }
    };

    const addPages = async tool => {
        // console.log(`renderQUEUE completed with ${retry ? retry : 1} attempts`);
        //queue end condition
        if (renderQueue.current.length == 0) {
            return;
        }

        //add page
        if (!isRendering.current) {
            const page = renderQueue.current.shift();
            await addPage(page, tool);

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
        }
    };

    const addPage = async (targetPage, tool) => {
        if (!pdfDoc.current) {
            return;
        }

        console.log(`[${targetPage}] initiate rendering page`);

        isRendering.current = true;

        //set timer for rendering makeup
        renderLimitTimer.current = setTimeout(() => {
            //check rendering status
            if (isRendering.current) {
                isRendering.current = false;

                //move to rendering queue
                renderQueue.current.push(targetPage);

                if (renderQueue.current.length > 0) {
                    addPages(tool);
                }

                console.log(`[${targetPage}] page rendering failed, move it to render queue`);
            }
        }, RENDERING_LIMIT);

        await pdfDoc.current
            .getPage(targetPage)
            .then(async function (pageObject) {
                var viewport = pageObject.getViewport({ scale: 2 });
                const canvas = document.createElement('canvas');
                canvas.id = 'pdf-' + content.info.id + '-' + targetPage + '-canvas';
                canvas.dataset.page = targetPage;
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
                await renderTask.promise.then(async function () {
                    let div = document.createElement('div');
                    div.className = `pdf-canvas pdf-canvas-${content.info.id}`;
                    div.id = 'pdf-' + content.info.id + '-' + targetPage;
                    div.style.top = `${
                        (targetPage - 1) *
                        originImages.current[targetPage].height *
                        localZoom.current
                    }px`;
                    // div.style.transform = `translateY(${
                    //     (targetPage - 1) *
                    //     originImages.current[targetPage].height *
                    //     localZoom.current
                    // }px)`;
                    pdfViewerRef.current.appendChild(div);
                    div.appendChild(canvas);

                    await initFabric(
                        targetPage,
                        canvas,
                        canvas.toDataURL(),
                        localZoom.current,
                        tool,
                    );

                    isRendering.current = false;
                    clearTimeout(renderLimitTimer.current);
                    renderLimitTimer.current = null;

                    if (renderQueue.current.length > 0) {
                        addPages(tool);
                    } else {
                        // check first time init
                        if (!isInitialized.current) {
                            isInitialized.current = true;

                            //scroll
                            const maxWidth = getMaxWidth(pageInfo.current.totalPage);
                            const totalHeight = getCumulatedHeight(pageInfo.current.totalPage);

                            let screenSize;
                            if (
                                pdfViewerRef.current.clientWidth &&
                                pdfViewerRef.current.clientHeight
                            ) {
                                screenSize = {
                                    width: pdfViewerRef.current.clientWidth,
                                    height: pdfViewerRef.current.clientHeight,
                                };
                            } else {
                                screenSize = getTargetScreenSize(content.info.id);
                            }

                            if (!content.control.sync_ratio) return;
                            const syncData = calculateAudienceCoordSync(
                                screenSize,
                                { width: maxWidth, height: totalHeight },
                                content.control.sync_ratio,
                            );

                            applyZoom(syncData.zoom);

                            applyScroll(syncData);

                            console.log('document init finished, scroll to target position');
                        }
                    }
                });
            })
            .catch(error => {
                console.log(`[${targetPage}] : getting page failed`);
            });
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
        await removeDOM('pdf-' + content.info.id + '-' + page)
            .then(() => {
                isRemoved = true;
            })
            .catch(error => {
                isRemoved = false;
                console.log(`reomve dom failed for page ${page}`);
            });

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
            const totalRenderHeight =
                getCumulatedHeight(pageInfo.current.totalPage) * localZoom.current;
            const maxRenderWidth = getMaxWidth(pageInfo.current.totalPage) * localZoom.current;

            //calculate scroll position
            const top = totalRenderHeight * scrollRatio.y;
            const left = maxRenderWidth * scrollRatio.x;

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
                setLaserBufferData(object.data);

                drawLaser(object.data, object.page);
                // drawLaser2(object.data, object.page);
            } else {
                console.log(
                    `[${newPoint.toString()}] currently something is rendering, skipping it`,
                );
            }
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
                tool.type === types.HAND_TOOL ? 2 : 0;

            if (isControl) {
                eventOff(fCanvas);

                fCanvas.on('mouse:move', handlePointer);

                if (tool.type !== types.TEXT_TOOL) {
                    fCanvas.discardActiveObject();
                    setTextSubToolOption({
                        ...textSubToolOption,
                        object: null,
                    });
                }

                if (tool.type === types.WAND_TOOL) {
                    fCanvas.defaultCursor = 'crosshair';
                    fCanvas.selection = false;
                    fCanvas.on('mouse:up', handleLaserEnd);
                    fCanvas.on('mouse:down', handleLaserStart);
                    fCanvas.on('mouse:move', handleLaser);
                } else {
                    fCanvas.on('object:added', handleAddedObject);
                    fCanvas.on('object:removed', handleRemoveObject);
                }

                if (tool.type === types.HAND_TOOL) {
                    fCanvas.discardActiveObject();
                    document.getElementById(`scroll-${content.info.id}`).onmousedown =
                        handleMouseDown;
                    document.getElementById(`scroll-${content.info.id}`).ontouchstart =
                        handleMouseDown;
                }

                if (tool.type === types.PEN_TOOL) {
                    fCanvas.isDrawingMode = true;
                    fCanvas.freeDrawingBrush = new fabric.PencilBrush(fCanvas);
                    let brush = fCanvas.freeDrawingBrush;
                    brush.color = tool.option.color.colorCode;
                    brush.width = tool.option.weight * 4 + 5;
                }

                if (tool.type === types.HIGHLIGHT_TOOL) {
                    fCanvas.isDrawingMode = true;
                    fCanvas.freeDrawingBrush = new fabric.PencilBrush(fCanvas);
                    let brush = fCanvas.freeDrawingBrush;
                    brush.color = tool.option.color.colorACode;
                    brush.width = tool.option.weight * 4 + 15;
                }

                if (tool.type === types.TEXT_TOOL) {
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

                if (tool.type === types.ERASER_TOOL) {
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
            console.log(`[${value}] page change requested`);

            isSendPan.current = false;
            const renderScrolTop = getCumulatedHeight(value - 1) * localZoom.current;

            localPan.current.top = renderScrolTop;
            updatePageInfo({ currentScrollTop: renderScrolTop });
            renderPages(parseInt(value), toolbar);

            //scroll to page
            pdfViewerRef.current.scrollTop = renderScrolTop;

            isSendPan.current = true;
            if (isControl) sendPan();
            isSendPan.current = true;
        } catch (e) {
            if (process.env.REACT_APP_START_TYPE === 'development') {
                console.log('[ERROR] ' + e.message);
            }
        }
    };

    const handleRemoveObject = e => {
        let markup_data = null;
        markup_data = {
            space_content_id: content.info.id,
            id: e.target.id,
            type: types.ERASER_TOOL,
            attribute: null,
            data: { page: parseInt(e.target.canvas.lowerCanvasEl.dataset.page, 10) },
            // data: { page: pageInfo.current.currentPage },
        };
        dispatch(removeSpaceContentMarkup({ space_content_id: content.info.id, id: e.target.id }));
        notifyRemoveMarkup(markup_data);
        if (e.target.type === 'text' && e.target.text) {
            setTextSubToolOption({
                ...textSubToolOption,
                object: null,
            });
        }
    };

    const handleAddedObject = e => {
        if (toolbar.type === types.TEXT_TOOL) return;
        let page = Number(
            e.target.canvas
                .getElement()
                .id.replace('pdf-' + content.info.id + '-')
                .replace(/[^0-9]/g, ''),
        );
        e.target.set({
            id: uuid_v4(),
            type: toolbar.type,
            selectable: false,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            absolutePositioned: true,
        });

        fabricObjects[page].renderAll();

        let markup_data = eventConvertData(e);
        dispatch(updateSpaceContentMarkup(markup_data));
        if (toolbar.type === types.TEXT_TOOL) return;
        notifyAddMarkup(markup_data);
        dispatch(addContentMarkUps(markup_data));
    };

    const eventConvertData = e => {
        let result = null;
        let page = e.target.canvas
            .getElement()
            .id.replace('pdf-' + content.info.id + '-')
            .replace(/[^0-9]/g, '');
        if (e.target.type === types.PEN_TOOL) {
            result = {
                space_content_id: content.info.id,
                id: e.target.id,
                type: toolbar.type,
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
                space_content_id: content.info.id,
                id: e.target.id,
                type: toolbar.type,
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
        if (!e.target.canvas) return;
        let page = Number(
            e.target.canvas
                .getElement()
                .id.replace('pdf-' + content.info.id + '-')
                .replace(/[^0-9]/g, ''),
        );
        let target = e.target;

        let markup_data = {
            space_content_id: content.info.id,
            id: target.id,
            type: e.target.type,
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

        notifyAddMarkup({ ...markup_data, type: target.type });
        dispatch(updateContentMarkUps(markup_data));
        dispatch(updateSpaceContentMarkup(markup_data));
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
        if (event.target !== null) {
            handleObjectTransform(event);
            handleTextTransform(event);
            return;
        }

        let target = new fabric.IText('', {
            id: uuid_v4(),
            type: toolbar.type,
            selectable: true,
            selectionLineWidth: 3,
            defaultCursor: 'default',
            left: event.absolutePointer.x,
            top: event.absolutePointer.y,
            fill: toolbar.option.color.colorCode,
            type: toolbar.type,
            borderColor: '#ffffff',
            textAlign: toolbar.option.align,
            editingBorderColor: '#ffffff',
            lockScalingFlip: true,
            fontFamily: 'Noto Sans',
            temporary: true,
            erasable: false,
            lockRotation: true,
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
                    .id.replace('pdf-' + content.info.id + '-')
                    .replace(/[^0-9]/g, ''),
            );
            if (target.text !== '' && target.text !== null) {
                let markup_data = {
                    space_content_id: content.info.id,
                    id: target.id,
                    type: toolbar.type,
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
                if (markup.type === types.WAND_TOOL) {
                    object = new fabric.Path(
                        coordinateToPathRatio(
                            markup.data.points,
                            originImages.current[page].width,
                            originImages.current[page].height,
                        ),
                        {
                            id: markup.id,
                            type: markup.type,
                            strokeWidth: 5,
                            stroke: 'red',
                            strokeLineCap: 'round',
                            strokeLineJoin: 'round',
                            fill: null,
                            selectable: false,
                            temporary: true,
                            lockRotation: true,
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

                if (markup.type === types.PEN_TOOL) {
                    object = new fabric.Path(
                        coordinateToPathRatio(
                            markup.data.points,
                            originImages.current[page].width,
                            originImages.current[page].height,
                        ),
                        {
                            id: markup.id,
                            type: markup.type,
                            strokeWidth: markup.attribute.weight * 4 + 5,
                            stroke: colorTypeToColor(markup.attribute.color).colorCode,
                            strokeLineCap: 'round',
                            strokeLineJoin: 'round',
                            fill: null,
                            selectable: false,
                            temporary: true,
                            lockRotation: true,
                        },
                    );
                }

                if (markup.type === types.HIGHLIGHT_TOOL) {
                    object = new fabric.Path(
                        coordinateToPathRatio(
                            markup.data.points,
                            originImages.current[page].width,
                            originImages.current[page].height,
                        ),
                        {
                            id: markup.id,
                            type: markup.type,
                            strokeWidth: markup.attribute.weight * 4 + 15,
                            stroke: colorTypeToColor(markup.attribute.color).colorACode,
                            strokeLineCap: 'round',
                            strokeLineJoin: 'round',
                            fill: null,
                            selectable: false,
                            temporary: true,
                            lockRotation: true,
                        },
                    );
                }

                if (markup.type === types.TEXT_TOOL) {
                    object = new fabric.Text(markup.data.text.join('\n'), {
                        id: markup.id,
                        type: markup.type,
                        fill: colorTypeToColor(markup.attribute.color).colorCode,
                        top: markup.data.y * originImages.current[page].height,
                        left: markup.data.x * originImages.current[page].width,
                        borderColor: '#ffffff',
                        textAlign: markup.attribute.align,
                        lockScalingFlip: true,
                        selectable: false,
                        fontFamily: 'Noto Sans',
                        temporary: true,
                        erasable: false,
                        lockRotation: true,
                    });
                    renderObjectConrol(object);
                    canvas.discardActiveObject();
                }
                canvas.add(object);
            }

            object.setCoords();

            object.set({
                scaleX: !markup.data.pt ? 1 : markup.data.pt / 40,
            });

            object.set({
                scaleY: !markup.data.pt ? 1 : markup.data.pt / 40,
            });

            if (isControl && toolbar.type === types.TEXT_TOOL) {
                if (markup.type !== types.TEXT_TOOL) return;
                object.set('selectable', true);
                renderObjectConrol(object);
                canvas.setActiveObject(object);
                canvas.renderAll();
            } else {
                canvas.renderAll();
            }
            canvas.discardActiveObject();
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

    const getScrollPosition = page => {
        let topPosition = 0;

        for (let i = 1; i < pageInfo.current.totalPage; i++) {
            if (i === page) {
                break;
            }

            topPosition += originImages.current[i].height * localZoom.current;
        }

        return topPosition;
    };

    const getScrollPage = screen => {
        if (!screen) return;
        const verticalScrollCenter = screen.scrollTop + screen.clientHeight * 0.5;

        let pageBoundIndex = 0;
        let page = 1;

        // make page boundary index
        for (let i = 1; i <= pageInfo.current.totalPage; i++) {
            if (originImages.current[i]) {
                const targetPageSize = originImages.current[i].height * localZoom.current;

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

            if (i == pageInfo.current.totalPage) {
                console.log(`scroll exceed max page`);
                page = i;
            }
        }

        return page;
    };

    const getCumulatedHeight = page => {
        console.log(content.info.title);
        // 컨텐트의 높이 합
        let height = 0;

        for (let i = 1; i <= page; i++) {
            if (originImages.current[i]) {
                const targetPageSize = originImages.current[i].height;
                height += targetPageSize;
            }
        }
        return height;
    };

    const getMaxWidth = page => {
        // 컨텐트의 최대 가로 값
        let width = 0;

        for (let i = 1; i <= page; i++) {
            if (originImages.current[i]) {
                const targetPageSize = originImages.current[i].width;
                width = targetPageSize >= width ? targetPageSize : width;
            }
        }

        return width;
    };

    const setLocalPan = pan => {
        try {
            localPan.current.top = pan.top;
            localPan.current.left = pan.left;

            console.log(`LOCAL PAN updated: ${pan.top}`);
        } catch (error) {
            console.log(error.message);
        }
    };

    const displayNoti = message => {
        setNotificationStatus({
            success: true,
            open: true,
            text: message,
        });
    };

    const sendPan = () => {
        const totalRenderHeight =
            getCumulatedHeight(pageInfo.current.totalPage) * localZoom.current;
        const maxRenderWidth = getMaxWidth(pageInfo.current.totalPage) * localZoom.current;

        //FIXME: DELETE those 2 params
        const scrollTopRatio = pdfViewerRef.current.scrollTop / totalRenderHeight;
        const scrollLeftRatio = pdfViewerRef.current.scrollLeft / maxRenderWidth;

        let screenSize;
        if (pdfViewerRef.current.clientWidth && pdfViewerRef.current.clientHeight) {
            screenSize = {
                width: pdfViewerRef.current.clientWidth,
                height: pdfViewerRef.current.clientHeight,
            };
        } else {
            screenSize = getTargetScreenSize(content.info.id);
        }

        // calculate sync ratio
        coordSyncRatio.current = calculatePresenterCoordSync(
            screenSize,
            { width: maxRenderWidth, height: totalRenderHeight },
            { left: localPan.current.left, top: localPan.current.top },
        );

        const control_data = {
            space_content_id: content.info.id,
            type: types.PAN,
            data: {
                point_ratio: {
                    x: scrollLeftRatio,
                    y: scrollTopRatio,
                },
                sync_ratio: coordSyncRatio.current,
                current_page: pageInfo.current.currentPage,
            },
        };

        notifyUpdateNavigation(control_data);
        dispatch(
            setSpaceContentControlPan(
                control_data.space_content_id,
                control_data.data.point_ratio,
                control_data.data.sync_ratio,
                control_data.data.current_page,
            ),
        );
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

        console.log(`grab event (${dx},${dy}), pos: ${JSON.stringify(pos)}`);
        const pan = {
            top: pos.top - dy,
            left: pos.left - dx,
        };
        // Scroll the element
        setScrollPosition(pdfViewerRef.current, pan);

        //update local pan data
        setLocalPan(pan);

        pageInfo.current = {
            ...pageInfo.current,
            currentScrollTop: pdfViewerRef.current.scrollTop,
        };
        sendPan();
    };

    /**laser 기능*/
    const initLaserBuffer = (contentID, page, type) => {
        laserBuffer.current = {};

        //init
        laserBuffer.current.data = [];
        laserBuffer.current.lastPoint = [];

        //set additional info
        if (contentID && page && type) {
            laserBuffer.current.space_content_id = contentID;
            laserBuffer.current.page = page;
            laserBuffer.current.type = type;
        }
    };

    const setLaserBufferData = data => {
        if (data) {
            if (!laserBuffer.current.data) {
                laserBuffer.current.data = [];
            }

            data.map(point => {
                laserBuffer.current.data.push(point);
            });
        } else {
            laserBuffer.current.data = [];
        }
    };

    const sendLaserBuffer = () => {
        if (laserBuffer.current.data.length > 1) {
            const { lastPoint, sendIntervalObject, ...sendData } = laserBuffer.current;

            console.log(`${sendData.data.length} points sent`);

            //send data
            notifyAddMarkup({
                ...sendData,
                data: { page: parseInt(sendData.page), points: sendData.data },
            });

            //clear sent window buffer
            setLaserBufferData();
        }
    };

    const startLaserBufferSender = (contentID, page, type) => {
        laserBuffer.current.sendIntervalObject = null;
        initLaserBuffer(contentID, page, type);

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

            laser.current = pathArray;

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
                        lockRotation: true,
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

                laserBuffer.current.lastPoint = [
                    laser.current[laser.current.length - 2],
                    laser.current[laser.current.length - 1],
                ];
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
            .replace('pdf-' + content.info.id + '-')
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
            .replace('pdf-' + content.info.id + '-')
            .replace(/[^0-9]/g, '');

        if (!page) return;

        if (page == laserBuffer.current.page) {
            const x = event.absolutePointer.x / originImages.current[page].width;
            const y = event.absolutePointer.y / originImages.current[page].height;

            renderingManager({ data: [x, y], page });
        }
    };

    const handleLaserEnd = event => {
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        isDrag = false;

        const page = event.e.target.offsetParent.offsetParent.id
            .replace('pdf-' + content.info.id + '-')
            .replace(/[^0-9]/g, '');

        if (!page) return;

        drawLaserEnd();

        quitLaserBufferSender();
    };
    /** end laser 기능 */

    const handleZoom = (targetZoom, isFit) => {
        if (targetZoom === localZoom.current || !originImages.current[pageInfo.current.currentPage])
            return;
        if (targetZoom > 4 && isControl) targetZoom = 4;
        // if(targetZoom < .5)targetZoom = .5
        setIsZoomPlusDisable(false);

        let screenSize;
        if (pdfViewerRef.current.clientWidth && pdfViewerRef.current.clientHeight) {
            screenSize = {
                width: pdfViewerRef.current.clientWidth,
                height: pdfViewerRef.current.clientHeight,
            };
        } else {
            screenSize = getTargetScreenSize(content.info.id);
        }

        if (isFit) {
            targetZoom = calculateFitRatio(
                types.FIT_WIDTH,
                screenSize,
                originImages.current[pageInfo.current.currentPage],
            );
        }

        if (!isSendPan.current) {
            isSendPan.current = true;
        }

        const renderingSize = {
            width: originImages.current[pageInfo.current.currentPage].width * targetZoom,
            height: originImages.current[pageInfo.current.currentPage].height * targetZoom,
        };

        if (checkDeviceScreenLimit(renderingSize) && isActivated && isControl) {
            setNotificationStatus({
                success: false,
                open: true,
                text: 'The maximum zoom size has been exceeded.',
            });
            setIsZoomPlusDisable(true);
            return;
        }

        const renderingPageSize = {
            width: originImages.current[pageInfo.current.currentPage].width * targetZoom,
            height: originImages.current[pageInfo.current.currentPage].height * targetZoom,
        };

        if (isMobile) {
            if (checkDeviceScreenLimit(renderingPageSize) && isActivated) {
                setNotificationStatus({
                    success: false,
                    open: true,
                    text: `The maximum zoom size has been exceeded.`,
                });
                return;
            }
        }

        //calculate original AOI center
        const panAdjustment = calculateAreaOfInterestAdjustment(
            screenSize,
            { top: pdfViewerRef.current.scrollTop, left: pdfViewerRef.current.scrollLeft },
            localZoom.current,
            targetZoom,
        );

        //prevent sending duplicated scroll data
        isSendPan.current = false;
        applyZoom(targetZoom);
        setNotificationStatus({
            ...notificationStatus,
            open: true,
            success: undefined,
            text: isFit ? 'Zoom to fit' : `${parseInt(targetZoom * 100)}%`,
            progress: null,
        });

        //adjust scroll
        setScrollPosition(pdfViewerRef.current, panAdjustment);

        //update local pan data
        setLocalPan(panAdjustment);

        updateScrollPanel(renderingPageSize, localZoom.current);
        if (isControl) {
            sendPan();
        } else {
            console.log(`window swapping, skip propagation`);
            dispatch(resetCommand());
        }
    };

    const updateContentSize = () => {
        let canvasDOM = document.getElementsByClassName('pdf-canvas-' + content.info.id);

        let screenSize;
        // if (pdfViewerRef.current.clientWidth && pdfViewerRef.current.clientHeight) {
        //     screenSize = {
        //         width: pdfViewerRef.current.clientWidth,
        //         height: pdfViewerRef.current.clientHeight,
        //     };
        // } else {
        //     screenSize = getTargetScreenSize(content.info.id);
        // }
        const windowIndex = findWindowContentIndex(windowInfo.contents, content.info.id);
        if (windowIndex < 0) return;

        const renderingViewer = document.querySelector(`.RenderingViewer`);
        const widthAdjustment = windowIndex === 0 ? 0 : 30;
        screenSize = {
            width: renderingViewer.clientWidth * windowInfo.ratio[windowIndex] - widthAdjustment,
            height: renderingViewer.clientHeight - 44,
        };

        //DOM object resize
        Object.keys(canvasDOM).map((key, value) => {
            try {
                const pageNum = Number(
                    canvasDOM[value].id
                        .replace('pdf-' + content.info.id + '-')
                        .replace(/[^0-9]/g, ''),
                );

                const width = originImages.current[pageNum].width * localZoom.current;
                const height = originImages.current[pageNum].height * localZoom.current;
                const renderingSize = { height, width };
                // const yAdjustment = (pageNum - 1) * renderingSize.height + pageNum;
                const yAdjustment = getCumulatedHeight(pageNum - 1) * localZoom.current;

                //update fabric size and translate
                updateFabricSize(fabricObjects[pageNum], renderingSize, localZoom.current);
                updateCanvasTranslate(
                    canvasDOM[value],
                    renderingSize,
                    screenSize,
                    yAdjustment,
                    false,
                );
            } catch (error) {
                console.log(error.message);
            }
        });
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

    const objectCompareProcess = (sourceArray, targetArray, type) => {
        for (let key of Object.keys(fabricObjects)) {
            fabricObjects[key].off('object:added');
            fabricObjects[key].off('object:removed');
            fabricObjects[key].discardActiveObject();
        }

        if (
            (sourceArray.length === 0 && sourceArray.length < targetArray.length) ||
            sourceArray.length < targetArray.length
        ) {
            const removeArray = targetArray.filter(x => !sourceArray.includes(x));
            for (let element of removeArray) {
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
                    type: types.ERASER_TOOL,
                });
                removeObject(element.id, element.data.page);
                dispatch(
                    removeSpaceContentMarkup({ space_content_id: content.info.id, id: element.id }),
                );
            }
        } else if (sourceArray.length === targetArray.length) {
            for (let element of targetArray) {
                let event = types.MARKUP_LINE;
                if (element.type === types.TEXT_TOOL) event = types.MARKUP_TEXT;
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
            space_content_id: content.info.id,
            id: null,
            type: types.CLEAN_TOOL,
            attribute: null,
            data: null,
        });
    };

    const handlePointer = event => {
        // console.log(event.e)
        if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;
        const targetPage = parseInt(event.e.target.offsetParent.children[0].dataset.page, 10);
        const pointerColor = spaceAttendees[currentUserID].info.border_color;
        if (!isActivatedRef.current || !targetPage) return;
        const x = event.absolutePointer.x / originImages.current[targetPage].width;
        const y = event.absolutePointer.y / originImages.current[targetPage].height;
        const space_content_id = content.info.id;

        const pointerInfo = {
            user_id: currentUser.data.id,
            first_name: currentUser.data.first_name,
            last_name: currentUser.data.last_name,
            page: targetPage,
            color: `${pointerColor}`,
            coordinates: [x, y],
        };

        //포인터 위치 전송
        notifyPointer({ space_content_id, pointer: pointerInfo });
    };

    return (
        <>
            {isFailed ? (
                <FailedOpenContent />
            ) : (
                <>
                    <div
                        className="PDFViewer"
                        id={`pdfViewer_${content.info.id}`}
                        ref={pdfViewerRef}
                        onScroll={handleScroll}
                        style={isDisabledSplitContent ? { overflow: 'hidden' } : null}
                    >
                        {isFailed && <FailedOpenContent />}
                        {Object.keys(toolbar).length !== 0 &&
                            isActivated &&
                            !isNoteCapture &&
                            !isQuickCapture &&
                            isControl && (
                                <div className="BottomFrame">
                                    <ToolBar
                                        toolType={types.PDF_TOOL}
                                        content={content}
                                        zoom={zoomDisplay}
                                        totalPage={pageInfo.current.totalPage}
                                        currentPage={pageInfo.current.currentPage}
                                        onPage={handleControlPage}
                                        onZoom={handleZoom}
                                        onUndo={handleUndo}
                                        onRedo={handleRedo}
                                        onReset={handleReset}
                                        isZoomPlusDisable={isZoomPlusDisable}
                                        orginWidth={
                                            !splitScreenId
                                                ? document.getElementsByClassName(
                                                      'RenderingViewer',
                                                  )[0] &&
                                                  document.getElementsByClassName(
                                                      'RenderingViewer',
                                                  )[0].clientWidth
                                                : document.getElementById(`${splitScreenId}`) &&
                                                  document.getElementById(`${splitScreenId}`)
                                                      .clientWidth
                                        }
                                        activeObject={activeFabricObject}
                                    />
                                </div>
                            )}
                    </div>
                    {isLoading && <PageLoading />}
                </>
            )}
        </>
    );
};

export default PDFViewer;
