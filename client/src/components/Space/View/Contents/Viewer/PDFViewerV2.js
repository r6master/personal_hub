import * as React from 'react';
import '../../../Style/Spaces.css';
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
    updateSpaceContentMarkup,
    removeSpaceContentMarkup,
    resetSpaceContentMarkup,
} from '../../../../../actions';
import { ActionCreators } from 'redux-undo';
import {
    coordinateToPath,
    pathToCoordinate,
    colorCodeToColor,
    colorTypeToColor,
} from '../../../../../utils/convertDrawValue';
import PageLoading from '../../../../Common/ETC/PageLoading';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import { Document, Page, pdfjs } from 'react-pdf';
// pdfjs.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const PDFViewerV2 = props => {
    const { content, isControl, width, syncLoading, isFollow } = props;
    const dispatch = useDispatch();
    const contentMarkup = useSelector(state => state.content_markup);
    const contentMarkups = useSelector(state => state.content_markups);
    const contentControl = useSelector(state => state.content_control);
    const pdfViewerRef = React.useRef();
    const scrollRef = React.useRef();
    const [scrollInfo, setScrollInfo] = React.useState({
        width: 0,
        height: 0,
        scrollWidth: 0,
        scrollHeight: 0,
    });
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const [page, setPage] = React.useState({
        totalPage: 0,
        currentPage: 1,
    });
    const [pdfPages, setPdfPages] = React.useState([]);
    const [zoom, setZoom] = React.useState(100);
    const [stdRatio, setStdRatio] = React.useState(1);

    const [fabricObjects, setFabricObjects] = React.useState({});
    const [originImages, setOriginImages] = React.useState({});
    const [isLoading, setIsLoading] = React.useState(false);
    const [isScroll, setIsScroll] = React.useState(true);
    let isDrag = false;
    const [textSubToolOption, setTextSubToolOption] = React.useState({
        isView: false,
        object: null,
    });

    const pdfContainerRef = React.useRef();
    const pdfCanvasRef = React.useRef();
    const [numPages, setNumPages] = React.useState(null);
    const [pageNumber, setPageNumber] = React.useState(1);
    const [pdfWidth, setPdfWidth] = React.useState(null);
    const [pdfHeight, setPdfHeight] = React.useState(null);
    const [pdfScale, setPdfScale] = React.useState();

    const [addPage, setAddPage] = React.useState([]);
    // initialize
    React.useEffect(() => {
        if (!pdfViewerRef) return;
        // initPDF();
        dispatch(
            setSpaceToolBarOption({
                type: 'mode',
                mode: types.WAND_TOOL,
                option: null,
            }),
        );
        window.zoom = 100;
        // console.log(document.getElementsByClassName('pdf-canvas-' + content.id)[0].id);
        return () => {
            dispatch(resetContentMarkUps());
            initTextSubToolOption();
            dispatch(ActionCreators.clearHistory());
            delete window.laser;
            delete window.lastPoint;
        };
    }, [content.activate]);

    React.useEffect(() => {
        console.time('Page Loading');
    }, []);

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
    }, [isControl]);

    // control 동기화 logic
    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0) return;
        if (contentControl.control.content_id !== content.id) return;
        if (!isFollow && !isControl) return;

        if (contentControl.control.mode === types.ZOOM_TOOL) {
            console.log(contentControl.control.data);
            const zoom = contentControl.control.data.ratio * stdRatio * 100;
            changeZoom(zoom);
        }

        if (isControl) return;

        if (contentControl.control.mode === types.PAGED_PAN_TOOL) {
            console.log(contentControl.control.data);
            let currentPage = contentControl.control.data.page;
            handleControlPage(currentPage);

            const point_ratio = contentControl.control.data.point_ratio;

            const rtCenterW =
                pdfViewerRef.current.clientWidth / pdfViewerRef.current.scrollWidth / 2;

            let scrollTop =
                pdfViewerRef.current.scrollTop +
                point_ratio.y * originImages[currentPage].height * zoom * 0.01 -
                pdfViewerRef.current.clientHeight / 2;

            if (scrollTop < 0) {
                scrollTop = 0;
            }

            if (page.totalPage === currentPage) {
                scrollTop = pdfViewerRef.current.scrollHeight;
            }

            pdfViewerRef.current.scrollTop = scrollTop;
            pdfViewerRef.current.scrollLeft =
                (point_ratio.x - rtCenterW) * pdfViewerRef.current.scrollWidth;
        }
    }, [contentControl]);

    // React.useEffect(() => {
    //     let maxWidth = 0;
    //     let totalHeight = 0;
    //     Object.keys(originImages).map((key, value) => {
    //         let page = Number(key);
    //         if (maxWidth < originImages[page].width * zoom * 0.01)
    //             maxWidth = originImages[page].width * zoom * 0.01;

    //         totalHeight += originImages[page].height * zoom * 0.01;

    //         originImages[page].scrollTop =
    //             (page - 1) * originImages[page].height * zoom * 0.01 + page * 10;
    //     });

    //     setScrollInfo({
    //         ...scrollInfo,
    //         width: maxWidth,
    //         height: totalHeight,
    //     });
    // }, [originImages, zoom]);

    // markup 동기화 logic
    React.useEffect(() => {
        try {
            if (contentMarkup.content_markup.content_id !== content.id) return;
            if (contentMarkup.content_markup.mode === types.CLEAN_TOOL) {
                cleanObject();
                dispatch(resetSpaceContentMarkup(content.id));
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
                if (fabricObjects[contentMarkup.content_markup.data.page]) {
                    addObject(
                        fabricObjects[contentMarkup.content_markup.data.page],
                        contentMarkup.content_markup,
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

    // React.useEffect(async () => {
    //     if (Object.keys(originImages).length === page.totalPage && page.totalPage !== 0) {
    //         setPage({ ...page, currentPage: 1 });
    //         setZoom(null);
    //     }
    // }, [originImages]);

    // page rendering logic
    React.useEffect(async () => {
        try {
            if (pdfViewerRef.current && page.totalPage === 0) return;

            let tempDiv = document.getElementsByClassName('pdf-canvas-' + content.id);
            let pageNums = [];

            if (page.totalPage <= 5) {
                for (let i = 1; i <= page.totalPage; i++) {
                    pageNums.push(i);
                }
            } else {
                if (page.currentPage < 4) {
                    pageNums = [1, 2, 3, 4, 5];
                }

                if (page.currentPage >= 4) {
                    pageNums = [
                        page.currentPage - 2,
                        page.currentPage - 1,
                        page.currentPage,
                        page.currentPage + 1,
                        page.currentPage + 2,
                    ];
                }
                if (page.currentPage >= page.totalPage - 4) {
                    pageNums = [
                        page.totalPage - 4,
                        page.totalPage - 3,
                        page.totalPage - 2,
                        page.totalPage - 1,
                        page.totalPage,
                    ];
                }
            }
            console.log(pageNums);
            setAddPage(pageNums);

            let fabricNums = Object.keys(tempDiv).map((key, value) => {
                let page = Number(
                    tempDiv[value].id.replace('page-' + content.id + '-').replace(/[^0-9]/g, ''),
                );
                return page;
            });

            let addPage = pageNums.filter(x => !fabricNums.includes(x));

            let removePage = fabricNums.filter(x => !pageNums.includes(x));

            removePage.map(key => {
                delete fabricObjects[key];
                if (document.querySelector('.page-' + content.id + '-' + key))
                    document.querySelector('.page-' + content.id + '-' + key).remove();
            });

            // await Promise.all(
            //     addPage.map(key => {
            //         // if (document.querySelector('.page-' + content.id + '-' + key)) return;
            //         let contentContainer = document.querySelector(
            //             '.page-' + content.id + '-' + key,
            //         );

            //         // let div = document.createElement('div');
            //         // div.className = `pdf-canvas pdf-canvas-${content.id}`;
            //         // div.id = 'page-' + content.id + '-' + key;
            //         contentContainer.style.transform = `translateY(${
            //             (key - 1) * pdfCanvases[key].height
            //         }px)`;
            //         // pdfViewerRef.current.appendChild(div);
            //         contentContainer.appendChild(pdfCanvases[key]);
            //     }),
            // );

            // console.log(addPage);

            await Promise.all(
                addPage.map(key => {
                    initFabric(key, zoom);
                }),
            );
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    }, [page.currentPage, page.totalPage, pdfPages]);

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
            });
        } catch (e) {
            console.log('[ERROR] ' + e.message);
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
        var http = new XMLHttpRequest();
        http.open('HEAD', url, false);
        http.send();
        if (http.status != 404) return true;
        else return false;
    };

    const onDocumentLoadSuccess = async pdf => {
        setPage({ ...page, totalPage: pdf.numPages });

        let images = {};
        for (let i = 1; i <= pdf.numPages; i++) {
            pdf.getPage(i).then(element => {
                try {
                    const scale = '1';
                    const viewport = element.getViewport({
                        scale: scale,
                    });
                    const canvas = document.createElement('canvas');
                    canvas.id = 'page-' + content.id + '-' + i + '-canvas';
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
                                width: element.view[2],
                                height: element.view[3],
                            };
                            if (Object.keys(images).length === pdf.numPages) {
                                setOriginImages({ ...images });
                                setIsLoading(false);
                                syncLoading(false);
                                setPage({ ...page, totalPage: pdf.numPages });
                            }
                        });
                } catch (e) {
                    console.log(e);
                }
            });
        }
    };

    const onPageLoadSuccess = page => {
        const textLayers = document.querySelectorAll('.react-pdf__Page__textContent');
        const pdfLayers = document.querySelectorAll(`.pdf-canvas-${content.id}`);
        // const pdfLayers = document.querySelectorAll(`.pdf-canvas-${content.id} `);
        var viewport = page.getViewport({ scale: 1.0 });
        textLayers.forEach(layer => {
            const { style } = layer;
            style.top = '0';
            style.left = '0';
            style.transform = '';
        });
        console.log(pdfCanvasRef);
        if (pdfHeight !== page.height) {
            setPdfHeight(page.height);
        }
        if (pdfWidth !== page.width) {
            setPdfWidth(page.width);
        }

        // Get div#the-svg
        const container = document.getElementById('the-svg');

        // Set dimensions
        container.style.width = viewport.width + 'px';
        container.style.height = viewport.height + 'px';
        page.getOperatorList()
            .then(opList => {
                const svgGfx = new pdfjs.SVGGraphics(page.commonObjs, page.objs);
                console.log(viewport);
                return svgGfx.getSVG(opList, viewport);
            })
            .then(svg => {
                // console.log(svg);
                // container.appendChild(svg);
            });
        // console.log(page);

        setPdfPages([...pdfLayers]);
    };

    // const initPDF = () => {
    //     if (!UrlExists(content.url)) return;
    //     // setIsLoading(true);
    //     // syncLoading(true);
    //     // const pdfjsLib = await getPdfHandler();
    //     // const loadingTask = pdfjsLib.getDocument(content.url);

    //     // const renderedPdfPages = addPage.map(pageNumber => (
    //     //     <Page
    //     //         key={`page_${pageNumber}`}
    //     //         pageNumber={pageNumber}
    //     //         className={`pdf-canvas pdf-canvas-${content.id} page-${content.id}-${pageNumber}`}
    //     //         onLoadSuccess={onPageLoadSuccess}
    //     //         renderAnnotationLayer={false}
    //     //     >
    //     //         <canvas id={`page-${content.id}-${pageNumber}-canvas`}></canvas>
    //     //     </Page>
    //     // ));

    //     // setPdfPages(renderedPdfPages);

    //     // return (
    //     //     <Document
    //     //         file={content.url}
    //     //         onLoadSuccess={onDocumentLoadSuccess}
    //     //         inputRef={pdfContainerRef}
    //     //     >

    //     //         {/* {Array.from(new Array(numPages), (el, index) => ( */}
    //     //         {addPage.map(pageNumber => (
    //     //             <Page
    //     //                 key={`page_${pageNumber}`}
    //     //                 pageNumber={pageNumber}
    //     //                 className={`pdf-canvas pdf-canvas-${content.id} page-${content.id}-${pageNumber}`}
    //     //                 onLoadSuccess={onPageLoadSuccess}
    //     //             >
    //     //                 {/* <canvas id={`page-${content.id}-${index + 1}-canvas`}></canvas> */}
    //     //             </Page>
    //     //         ))}
    //     //     </Document>
    //     // );
    // };

    // fabric canvas render
    const initFabric = (index, currentZoom) => {
        try {
            if (
                document.querySelector(`#page-${content.id}-${index}-canvas`) &&
                document.querySelector(`#page-${content.id}-${index}-canvas`).parentNode
                    .className === 'canvas-container'
            )
                return;
            let result = fabricObjects;

            var canvas = new fabric.Canvas(`page-${content.id}-${index}-canvas`, {
                width: pdfWidth,
            });

            canvas.off('object:added');

            let ratio = 1;
            // if (!currentZoom) {
            //     ratio = width / pdfWidth;
            //     setStdRatio(ratio);
            //     setZoom(ratio * 100);
            //     window.zoom = ratio * 100;
            // } else {
            //     ratio = currentZoom * 0.01;
            // }

            canvas.setWidth(pdfWidth * ratio);
            canvas.setHeight(pdfHeight * ratio);

            canvas.zoomToPoint(
                {
                    x: 0,
                    y: 0,
                },
                ratio,
            );

            if (document.querySelector('.page-' + content.id + '-' + index) !== null) {
                document.querySelector('.page-' + content.id + '-' + index).style.width =
                    pdfWidth * ratio;
                document.querySelector('.page-' + content.id + '-' + index).style.height =
                    pdfHeight * ratio + 'px';
                document.querySelector(
                    '.page-' + content.id + '-' + index,
                ).style.transform = `translateY(${(index - 1) * pdfHeight * ratio + index * 10}px)`;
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
                addObject(canvas, markup_data);
            });

            canvas.renderAll();
            result[index] = canvas;
            setFabricObjects({ ...result });
            if (index === 5) {
                console.timeEnd('Page Loading');
            }
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    };
    /**End pdf render logic */

    //object 등록 event
    const handleAddedObject = e => {
        if (toolBarOption.mode === types.TEXT_TOOL) return;
        let page = Number(
            e.target.canvas
                .getElement()
                .id.replace('page-' + content.id + '-')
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
                pdfViewerRef.current.scrollTop = (parseInt(value) - 1) * pdfHeight * (zoom * 0.01);
            }

            if (isControl) sendSyncPageControl(parseInt(value));
        } catch (e) {
            console.log('[ERROR] ' + e.message);
        }
    };

    const sendSyncPageControl = value => {
        let control_data = {
            content_id: content.id,
            id: null,
            mode: types.PAGED_PAN_TOOL,
            data: {
                page: value,
                point_ratio: {
                    x: 0,
                    y: 0.5,
                },
            },
        };
        addControl(control_data);
    };

    /**local object add function */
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
            mode: toolBarOption.mode,
            attribute: {
                color: colorCodeToColor(target.fill).type,
                align: target.textAlign,
            },
            data: {
                x: target.left,
                y: target.top,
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
        let page = e.target.canvas
            .getElement()
            .id.replace('page-' + content.id + '-')
            .replace(/[^0-9]/g, '');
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
                    points: pathToCoordinate(e.target.path),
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
                    points: pathToCoordinate(e.target.path),
                },
            };
        }
        return result;
    };

    /**laser fade out 기능 개발중*/
    const drawLaserStart = (x, y) => {
        console.log(`(${x},${y})`);
        window.lastPoint = [];
        window.laser = [];
        window.laser.push(x);
        window.laser.push(y);
    };

    const drawLaser = (x, y, page) => {
        console.log(fabricObjects, page);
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
                path = new fabric.Path(coordinateToPath(arrPoint), {
                    id: uuid_v4,
                    type: types.WAND_TOOL,
                    strokeWidth: 5,
                    stroke: 'red',
                    strokeLineCap: 'round',
                    strokeLineJoin: 'round',
                    fill: null,
                });
                console.log({ page });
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
        console.log(event);
        isDrag = true;
        let page = event.e.target.offsetParent.offsetParent.id
            .replace('page-' + content.id + '-')
            .replace(/[^0-9]/g, '');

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
                    x: event.absolutePointer.x,
                    y: event.absolutePointer.y,
                },
                page: page,
            },
        };
        sendDataDataChannel(JSON.stringify(data));
    };

    const handleLaser = event => {
        if (!isDrag) return;
        let page = event.e.target.offsetParent.offsetParent.dataset.pageNumber;
        // .replace('page-' + content.id + '-')
        // .replace(/[^0-9]/g, '');
        console.log(page);
        drawLaser(event.absolutePointer.x, event.absolutePointer.y, page, {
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
                    x: event.absolutePointer.x,
                    y: event.absolutePointer.y,
                },
                page: page,
            },
        };
        sendDataDataChannel(JSON.stringify(data));
    };

    const handleLaserEnd = event => {
        isDrag = false;
        drawLaserEnd();

        // let page = event.e.target.offsetParent.offsetParent.id
        //     .replace('page-' + content.id + '-')
        //     .replace(/[^0-9]/g, '');

        let page = event.e.target.offsetParent.offsetParent.dataset.pageNumber;
        let eventType = types.POINTING.find(element => element.type === 'mouseup');
        let data = {
            content_id: content.id,
            id: null,
            mode: types.POINTING_TOOL,
            attribute: null,
            data: {
                event: eventType.value,
                point: {
                    x: event.absolutePointer.x,
                    y: event.absolutePointer.y,
                },
                page: page,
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
        if (fabricObjects[page.currentPage]) fabricObjects[page.currentPage].off('object:modified');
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
            let page = Number(
                target.canvas
                    .getElement()
                    .id.replace('page-' + content.id + '-')
                    .replace(/[^0-9]/g, ''),
            );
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
                        x: target.left,
                        y: target.top,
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
    const addObject = (canvas, markup) => {
        let object = null;
        canvas.getObjects().forEach(function (o) {
            if (o.id === markup.id) {
                canvas.remove(o);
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
                    strokeWidth: markup.attribute.weight * 4 + 5,
                    stroke: colorTypeToColor(markup.attribute.color).colorCode,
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
                    top: markup.data.y,
                    left: markup.data.x,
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
            Object.keys(fabricObjects).map(key => {
                fabricObjects[key].getObjects().forEach(function (o) {
                    if (o.type !== types.IMAGE_TOOL) fabricObjects[key].remove(o);
                });
            });
        } catch (e) {
            console.log('[ERROR] ' + e.message);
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
        let control_data = {
            content_id: content.id,
            mode: types.ZOOM_TOOL,
            data: { ratio: (zoom * 0.01) / stdRatio },
        };
        console.log(zoom);
        pdfContainerRef.current.style.transform = `scale(${zoom / 100}) `;
        setPdfScale(zoom / 100);
        addControl(control_data);
        sendPanData();

        // if (!isFollow) {
        //     changeZoom(zoom);
        // }
    };

    const changeZoom = async result => {
        let tempDiv = document.getElementsByClassName('pdf-canvas-' + content.id);
        scrollRef.current.style.width = pdfWidth * (result * 0.01) + 'px';
        const currentScrollHeight = pdfViewerRef.current.scrollHeight;

        let scrollHeight = 0;
        Object.keys(tempDiv).map((key, value) => {
            let pageNum = Number(
                tempDiv[value].id.replace('page-' + content.id + '-').replace(/[^0-9]/g, ''),
            );

            const width = pdfWidth * (result * 0.01);
            const height = pdfHeight * (result * 0.01);
            scrollHeight += height;

            tempDiv[value].style.width = width + 'px';
            tempDiv[value].style.height = height + 'px';
            tempDiv[value].style.transform = `translateY(${
                (pageNum - 1) * pdfHeight * (result * 0.01) + pageNum * 10
            }px)`;

            if (pdfViewerRef.current.clientWidth < width) {
                tempDiv[value].style.left = '0px';
            }

            if (pdfViewerRef.current.clientWidth > width) {
                tempDiv[value].style.left = '50%';
                tempDiv[value].style.transform =
                    tempDiv[value].style.transform + ' translateX(-50%)';
            }

            if (page.currentPage === pageNum) {
                const currentWidth = pdfWidth * (zoom * 0.01);
                const currentHeight = pdfHeight * (zoom * 0.01);

                pdfViewerRef.current.scrollLeft =
                    pdfViewerRef.current.scrollLeft + (width - currentWidth) / 2;
                pdfViewerRef.current.scrollTop =
                    pdfViewerRef.current.scrollTop + (height - currentHeight) / 2 + 20 * pageNum;
            }
            window.zoom = result;

            setZoom(result);
        });

        scrollRef.current.style.height =
            (page.totalPage - 1) * pdfHeight * (zoom * 0.01) +
            pdfHeight * (zoom * 0.01) +
            page.totalPage * 10 +
            'px';

        Object.keys(fabricObjects).map((key, value) => {
            let page = Number(key);
            fabricObjects[page].setWidth(pdfWidth * (zoom * 0.01));
            fabricObjects[page].setHeight(pdfHeight * (zoom * 0.01));
            fabricObjects[page].zoomToPoint(
                {
                    x: 0,
                    y: 0,
                },
                zoom * 0.01,
            );

            fabricObjects[page].renderAll.bind(fabricObjects[page]);
        });
    };

    let pos = { top: 0, left: 0, x: 0, y: 0 };

    const mouseDownHandler = function (e) {
        scrollRef.current.style.cursor = 'grabbing';

        pos = {
            // The current scroll
            left: pdfViewerRef.current.scrollLeft,
            top: pdfViewerRef.current.scrollTop,
            // Get the current mouse position
            x: e.clientX,
            y: e.clientY,
        };
        handleZoom(window.zoom);
        document.addEventListener('mousemove', mouseMoveHandler);
        document.addEventListener('mouseup', mouseUpHandler);
    };

    const mouseMoveHandler = function (e) {
        // How far the mouse has been moved
        const dx = e.clientX - pos.x;
        const dy = e.clientY - pos.y;

        // Scroll the element
        pdfViewerRef.current.scrollTop = pos.top - dy;
        pdfViewerRef.current.scrollLeft = pos.left - dx;
        sendPanData();
    };

    const sendPanData = () => {
        const rtCenterW = pdfViewerRef.current.clientWidth / pdfViewerRef.current.scrollWidth / 2;

        let page = window.page;

        const pageHeight = (page - 1) * pdfHeight * zoom * 0.01 + page * 10;

        const screenHeight = pdfViewerRef.current.clientHeight / 2;

        const imageHeight = pdfHeight * zoom * 0.01;

        let pointRatioY =
            (pdfViewerRef.current.scrollTop - pageHeight + screenHeight) / imageHeight;

        if (pointRatioY > 1) {
            pointRatioY = pointRatioY - 1;
            page += 1;
        }

        let control_data = {
            content_id: content.id,
            mode: types.PAGED_PAN_TOOL,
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

        addControl(control_data);
    };

    const mouseUpHandler = function () {
        document.removeEventListener('mousemove', mouseMoveHandler);
        document.removeEventListener('mouseup', mouseUpHandler);

        scrollRef.current.style.cursor = 'grab';
    };

    const handleScrollPage = e => {
        try {
            if (!isScroll) {
                setIsScroll(true);
                return;
            }

            const scrollY = pdfViewerRef.current.scrollTop;

            const currentPagePosition =
                (page.currentPage - 1) * pdfHeight * (window.zoom * 0.01) + 10;
            const nextPagePosition =
                page.currentPage + 1 >= page.totalPage
                    ? page.currentPage * pdfHeight * (window.zoom * 0.01) + 10
                    : page.currentPage * pdfHeight * (window.zoom * 0.01) + 10;

            // 이전의 스크롤 위치 비교
            if (!(scrollY > currentPagePosition && scrollY < nextPagePosition)) {
                console.log(currentPagePosition, nextPagePosition);
                let tempPage = page.currentPage;
                if (scrollY >= nextPagePosition) {
                    tempPage =
                        page.currentPage > page.totalPage ? page.totalPage : page.currentPage + 1;
                } else {
                    tempPage = page.currentPage <= 1 ? 1 : page.currentPage - 1;
                }
                console.log(tempPage);
                setPage({
                    ...page,
                    currentPage: tempPage,
                });
                if (isControl) sendSyncPageControl(tempPage);
            }
        } catch (ex) {
            console.log('[ERROR] ' + ex.message);
        }
    };

    return (
        <>
            {/* <div className="PDFViewer" ref={pdfViewerRef} onScroll={handleScrollPage}> */}
            <div className="PDFViewer" ref={pdfViewerRef} onScroll={handleScrollPage}>
                {/* <div style={{ transformOrigin: 'center 0' }} ref={pdfContainerRef}> */}
                <div
                    className="ScrollFrame"
                    ref={scrollRef}
                    style={{
                        width: scrollInfo.width,
                        height: scrollInfo.height,
                        zIndex: toolBarOption.mode === types.HAND_TOOL ? 2 : 0,
                    }}
                    onMouseDown={mouseDownHandler}
                ></div>

                {
                    <Document
                        className={'pdf-container'}
                        loading={<PageLoading />}
                        file={content.url}
                        onLoadSuccess={onDocumentLoadSuccess}
                        inputRef={pdfContainerRef}
                    >
                        {addPage.map(pageNumber => (
                            <Page
                                key={`page_${pageNumber}`}
                                pageNumber={pageNumber}
                                // renderMode={'svg'}
                                className={`pdf-canvas pdf-canvas-${content.id} page-${content.id}-${pageNumber}`}
                                onLoadSuccess={onPageLoadSuccess}
                                renderAnnotationLayer={false}
                                // scale={pdfScale}
                            >
                                <canvas id={`page-${content.id}-${pageNumber}-canvas`}></canvas>
                            </Page>
                        ))}
                    </Document>
                }
                {/* </div> */}
                <div id="the-svg"></div>
            </div>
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
            {/* {isLoading && <PageLoading />} */}
        </>
    );
};

export default PDFViewerV2;
