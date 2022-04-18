import * as React from 'react';
import '../../../../Style/Spaces.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';
import ToolBar from '../ToolBar';

const PDFViewer = props => {
    const { content } = props;
    const [numPages, setNumPages] = React.useState({});
    const ref = React.useRef();
    const testRef = React.useRef();
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);
    const [zoom, setZoom] = React.useState(100);
    const [page, setPage] = React.useState({
        totalPage: 0,
        currentPage: 1,
    });
    let canvases = [];
    let totalPageCount = 0;
    const [fabricObjects, setFabricObjects] = React.useState({});
    const [textObjects, setTextObjects] = React.useState({});
    const [originPDF, setOriginPDF] = React.useState({});
    const [textContents, setTextContents] = React.useState([]);
    const [objects, setObjects] = React.useState([]);
    const ID_TEXT_CONTAINER = 'text-container';
    const ID_PDF_CONTAINER = 'pdf-container';
    const ID_POSITION_CONTAINER = 'position-container';

    let lastClientX;
    let lastClientY;
    var isDrag = false;

    React.useEffect(() => {
        if (!ref) return;
        console.log(page);
        printPDF();
    }, []);

    React.useEffect(() => {
        if (Object.keys(fabricObjects).length === 0) return;
        fabricObjects[page.currentPage].defaultCursor = 'default';
        fabricObjects[page.currentPage].off('mouse:up');
        fabricObjects[page.currentPage].off('mouse:down');
        fabricObjects[page.currentPage].off('mouse:move');
        fabricObjects[page.currentPage].isDrawingMode = false;

        if (textObjects[page.currentPage])
            textObjects[page.currentPage].removeEventListener('mouseup', handlePDFHighlight);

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
            // textObjects[page.currentPage].addEventListener('mouseup', handlePDFHighlight);
            fabricObjects[page.currentPage].defaultCursor = 'crosshair';
            fabricObjects[page.currentPage].on('mouse:down', handleHighlightStart);
            fabricObjects[page.currentPage].on('mouse:move', handleHighlight);
            fabricObjects[page.currentPage].on('mouse:up', handleHighlightEnd);
        }

        if (toolBarOption.mode === types.TEXT_TOOL) {
            fabricObjects[page.currentPage].on('mouse:up', handlePDFAddText);
        }

        if (toolBarOption.mode === types.CURSOR_TOOL) {
            objects.forEach(element => {
                element.defaultCursor = 'move';
                element.selectable = true;
            });
        }

        if (toolBarOption.mode === types.WAND_TOOL) {
            
        }
    }, [toolBarOption, page.currentPage]);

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

    React.useEffect(() => {
        console.log(textContents);
    }, [textContents]);

    const handleControlPage = value => {
        document.getElementById('page' + page.currentPage).style.display = 'none';
        document.getElementById('page' + value).style.display = 'flex';

        setPage({
            ...page,
            currentPage: value,
        });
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

    let rect;
    let startPosition = {};
    const handleHighlightStart = event => {
        isDrag = true;
        console.log(event.pointer.x, event.pointer.y);
        startPosition.x = event.pointer.x;
        startPosition.y = event.pointer.y;
        console.log(startPosition);
        rect = new fabric.Rect({
            left: event.pointer.x,
            top: event.pointer.y,
            width: 0,
            height: 0,
            fill: toolBarOption.option.color,
            selectable: false,
            defaultCursor: 'default',
        });
    };

    const handleHighlight = event => {
        if (!isDrag) return;
        rect.width = Math.abs(event.pointer.x - startPosition.x);
        rect.height = Math.abs(event.pointer.y - startPosition.y);
    };

    const handleHighlightEnd = () => {
        isDrag = false;
        if (rect.width === 0) {
            rect = null;
            return;
        }
        let result = objects;
        fabricObjects[page.currentPage].add(rect);
        result.push(rect);
        setObjects(result);
        rect = null;
    };

    const handlePDFHighlight = () => {
        var length = window.getSelection().toString().length;
        if (length > 0) {
            console.log('highlighting...');
            showHighlight();
        }
    };

    const handlePDFAddText = event => {
        let result = objects;
        var text = new fabric.Text('GeeksforGeeks', {
            left: event.pointer.x,
            top: event.pointer.y,
            fill: toolBarOption.option.color,
            selectable: false,
            defaultCursor: 'default',
        });
        fabricObjects[page.currentPage].add(text);
        result.push(text);
        setObjects(result);
    };

    function getPdfHandler() {
        return window['pdfjs-dist/build/pdf'];
    }

    let pages_rendered = 0;
    let number_of_pages = 0;
    let fabricObjectsData = [];

    async function printPDF() {
        const pdfjsLib = await getPdfHandler();
        const loadingTask = pdfjsLib.getDocument(content.url);
        return loadingTask.promise.then(pdf => {
            setOriginPDF(pdf);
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

                    // let result = textContents;
                    // //get text contents
                    // await page.getTextContent().then(textContent => {
                    //     let tempContent = {};
                    //     tempContent.page = i;
                    //     tempContent.content = textContent;
                    //     tempContent.viewport = viewport;
                    //     tempContent.canvas = canvas;
                    //     tempContent.scale = scale;
                    //     result.push(tempContent);
                    // });
                    // setTextContents(result);

                    let renderTask = page.render(renderContext);
                    renderTask.promise.then(function () {
                        pages_rendered++;
                        console.log(`render page : ${i}`);
                        initFabric(pdfjsLib, i, canvas);
                    });
                });
            }
        });
    }

    const initFabric = function (pdfjsLib, index, object) {
        let result = fabricObjects;
        var background = object.toDataURL('image/png');
        var canvas = new fabric.Canvas(object.id);
        canvas.setHeight(testRef.current.clientHeight);
        canvas.setWidth(testRef.current.clientWidth);
        canvas.setBackgroundImage(background, canvas.renderAll.bind(canvas), {
            scaleX: 1,
            scaleY: 1,
            top: canvas.getCenter().top,
            left: canvas.getCenter().left,
            originX: 'center',
            originY: 'center',
        });
        canvas.renderAll();
        fabricObjects[index] = canvas;
        setFabricObjects(result);
        displayTextLayer(pdfjsLib, index);
    };

    const displayTextLayer = function (pdfjsLib, index) {
        let result = textObjects;
        //add highlight interaction layer
        if (document.getElementById(ID_POSITION_CONTAINER) === null) {
            let $positionContainerDiv = document.createElement('div');
            $positionContainerDiv.setAttribute('id', ID_POSITION_CONTAINER);
            testRef.current.appendChild($positionContainerDiv);
            console.log('added highlight interaction layer');
        }

        // Create TextLayer Div
        let targetContents = textContents.filter(d => d.page == index);
        if (targetContents.length > 0) {
            let textContent = targetContents[0];

            var canvasOffset = document
                .getElementById(`page-${index}-canvas`)
                .getBoundingClientRect();
            var $textLayerDiv = document.createElement('div');
            $textLayerDiv.classList.add('textLayer');
            $textLayerDiv.setAttribute('id', `page-${index}-text`);
            $textLayerDiv.setAttribute('page', index);
            document.getElementById('page' + index).appendChild($textLayerDiv);

            $textLayerDiv.style.width = Math.floor(textContent.viewport.width) + 'px';
            $textLayerDiv.style.height = Math.floor(textContent.viewport.height) + 'px';

            $textLayerDiv.style.top = `${canvasOffset.top}px`;
            $textLayerDiv.style.left = `${canvasOffset.left}px`;

            var textLayer = pdfjsLib.renderTextLayer({
                textContent: textContent.content,
                container: $textLayerDiv,
                viewport: textContent.viewport,
            });
            textLayer._render();

            console.log(`render text page : ${index}`);

            textObjects[index] = $textLayerDiv;
            setTextObjects(result);
        }
    };

    const showHighlight = function () {
        let { pageIndex, coordsPromise } = getSelectionCoords();
        originPDF.getPage(pageIndex).then(page => {
            //retrieve text content data
            let targetContent = textContents.filter(d => d.page == pageIndex);

            let viewport = page.getViewport({ scale: targetContent[0].scale });
            coordsPromise.then(coords => {
                let highlightColor = '#ffe351';

                coords.forEach(function (rect) {
                    let bounds = viewport.convertToViewportRectangle(rect);

                    let x1 = Math.min(bounds[0], bounds[2]);
                    let y1 = Math.min(bounds[1], bounds[3]);
                    let width = Math.abs(bounds[0] - bounds[2]);
                    let height = Math.abs(bounds[1] - bounds[3]);

                    let adjustedRect = handleOverlayHighlight(pageIndex, {
                        left: x1,
                        top: y1,
                        width,
                        height,
                    });

                    let toolObj = new fabric.Rect({
                        left: adjustedRect.left,
                        top: adjustedRect.top,
                        width: adjustedRect.width,
                        height: adjustedRect.height,
                        fill: highlightColor,
                        opacity: 0.3,
                        subType: 'highlight',
                    });

                    if (toolObj) {
                        fabricObjects[pageIndex].add(toolObj);
                    }
                });
            });
        });
    };

    function getSelectionCoords() {
        let selectedPromise = originPDF.getPage(page.currentPage).then(_page => {
            //retrieve text content data
            let targetContent = textContents.filter(d => d.page == page.currentPage);

            if (targetContent.length > 0) {
                let viewport = _page.getViewport({ scale: targetContent[0].scale });

                let pageRect = targetContent[0].canvas.getClientRects()[0];
                let selectionRects = Object.values(
                    window.getSelection().getRangeAt(0).getClientRects(),
                );
                let bottomLimit = Math.max.apply(
                    null,
                    selectionRects
                        .filter(d => d.bottom + d.height < pageRect.bottom + pageRect.height)
                        .map(d => d.bottom + d.height),
                );

                //refine selection rects
                let refinedSelections = refineSelectRect(selectionRects, bottomLimit);

                let selected = refinedSelections.map(function (r) {
                    let rect = viewport
                        .convertToPdfPoint(r.left - pageRect.x, r.top - pageRect.y)
                        .concat(
                            viewport.convertToPdfPoint(r.right - pageRect.x, r.bottom - pageRect.y),
                        );
                    return rect;
                });
                return selected;
            } else {
                console.log('failed to find text');
                return;
            }
        });

        function refineSelectRect(selectionRects, boundBottom) {
            let newLineIndex = 0;
            let refinedSelections = [];

            for (let i = 0; i < selectionRects.length; i++) {
                let selection = selectionRects[i];

                // check y bound
                if (selection.y >= boundBottom || i == selectionRects.length - 1) {
                    //get refined coord
                    let rect = createRefinedRect(
                        selectionRects.slice(newLineIndex, selection.y > boundBottom ? i : i + 1),
                    );

                    refinedSelections.push(rect);

                    //check line break
                    if (selection.y > boundBottom) {
                        newLineIndex = i + 1;
                    } else {
                        newLineIndex = i;
                    }
                }
            }

            return refinedSelections;
        }

        function createRefinedRect(domRects) {
            let left = Math.min.apply(
                null,
                domRects.map(d => d.left),
            );
            let top = Math.min.apply(
                null,
                domRects.map(d => d.top),
            );
            let right = Math.max.apply(
                null,
                domRects.map(d => d.right),
            );
            let bottom = Math.max.apply(
                null,
                domRects.map(d => d.bottom),
            );

            let rect = new DOMRect(left, top, right - left, bottom - top);

            return rect;
        }

        return { pageIndex: page.currentPage, coordsPromise: selectedPromise };
    }

    function handleOverlayHighlight(page, rect) {
        let adjustedRect = rect;
        console.log(fabricObjects[page]._objects);
        let highlights = fabricObjects[page]._objects.filter(d => d.subType == 'highlight');
        // let overlayIndex = [];

        for (let i = 0; i < highlights.length; i++) {
            let highlight = highlights[i];

            // check overlay : left, right, top, bottom
            if (
                highlight.left >= rect.left &&
                highlight.left + highlight.width <= rect.left + rect.width &&
                highlight.top == rect.top &&
                highlight.top + highlight.height == rect.top + rect.height
            ) {
                //totally included

                //delete
                fabricObjects[page].remove(highlight);
                console.log('delete totally overlayed object' + i);
            } else if (
                (highlight.left < rect.left &&
                    highlight.left + highlight.width > rect.left &&
                    highlight.top == rect.top &&
                    highlight.top + highlight.height == rect.top + rect.height) ||
                (highlight.left > rect.left &&
                    highlight.left < rect.left + rect.width &&
                    highlight.top == rect.top &&
                    highlight.top + highlight.height == rect.top + rect.height)
            ) {
                //partially included

                //adjust rect
                let x1 = Math.min(highlight.left, rect.left);
                let y1 = Math.min(highlight.top, rect.top);
                let x2 = Math.max(highlight.left + highlight.width, rect.left + rect.width);
                let y2 = Math.max(highlight.top + highlight.height, rect.top + rect.height);

                adjustedRect = {
                    left: x1,
                    top: y1,
                    width: Math.abs(x1 - x2),
                    height: Math.abs(y1 - y2),
                };

                //delete
                fabricObjects[page].remove(highlight);
                console.log('delete partially overlayed object' + i);
            }
        }

        return adjustedRect;
    }

    const handleZoom = zoom => {
        setZoom(zoom);
    };

    return (
        <>
            <div className="PDFViewer" ref={testRef}></div>
            <ToolBar
                toolType={types.PDF_TOOL}
                content={content}
                totalPage={page.totalPage}
                currentPage={page.currentPage}
                onPage={handleControlPage}
                onZoom={handleZoom}
            />
        </>
    );
};

export default PDFViewer;
