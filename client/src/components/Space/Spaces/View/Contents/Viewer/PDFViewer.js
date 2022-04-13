import * as React from 'react';
import '../../../../Style/Spaces.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../../type';

const PDFViewer = props => {
    const { content } = props;
    const [numPages, setNumPages] = React.useState({});
    const ref = React.useRef();
    const testRef = React.useRef();
    const toolBarOption = useSelector(state => state.spaces.toolBarOption);

    React.useEffect(() => {
        if (!ref) return;
        ref.current = new fabric.Canvas('c');
        const text = new fabric.Text('Upload PDF');
        ref.current.add(new fabric.Circle({ radius: 100, fill: 'green' }), text);
        printPDF();
    }, [ref]);

    const onDocumentLoadSuccess = ({ numPages }) => {
        setNumPages(numPages);
    };

    const Base64Prefix = 'data:application/pdf;base64,';
    function getPdfHandler() {
        return window['pdfjs-dist/build/pdf'];
    }

    function readBlob(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.addEventListener('load', () => resolve(reader.result));
            reader.addEventListener('error', reject);
            reader.readAsDataURL(blob);
        });
    }

    let textContents = [];
    let pages_rendered = 0;
    let number_of_pages = 0;
    let fabricObjects = [];
    let fabricObjectsData = [];

    async function printPDF() {
        const pdfjsLib = await getPdfHandler();
        const loadingTask = pdfjsLib.getDocument(content.url);
        return loadingTask.promise.then(pdf => {
            let scale = 1;
            for (let i = 1; i <= pdf.numPages; i++) {
                pdf.getPage(i).then(function (page) {
                    let viewport = page.getViewport({ scale: scale });
                    let canvas = document.createElement('canvas');
                    testRef.current.appendChild(canvas);

                    canvas.className = 'pdf-canvas';
                    canvas.id = 'page-' + i + '-canvas';
                    canvas.height = viewport.height;
                    canvas.width = viewport.width;

                    let context = canvas.getContext('2d');

                    let renderContext = {
                        canvasContext: context,
                        viewport: viewport,
                    };

                    //get text contents
                    page.getTextContent().then(textContent => {
                        let tempContent = {};

                        tempContent.page = i;
                        tempContent.content = textContent;
                        tempContent.viewport = viewport;
                        tempContent.canvas = canvas;
                        tempContent.scale = scale;

                        textContents.push(tempContent);
                    });

                    let renderTask = page.render(renderContext);
                    renderTask.promise.then(function () {
                        pages_rendered++;
                        console.log(`render page : ${i}`);

                        if (pdf.numPages == i) {
                            initFabric();
                        }
                    });
                });
            }
        });
    }

    const initFabric = function () {
        // console.log(testRef.current.childNodes);
        // const canvases = testRef.current.childNodes;
        // canvases.forEach(function (el, index) {
        //     var background = el.toDataURL('image/png');

        //     //draw objects
        //     var fabricObj = new fabric.Canvas(el.id, {
        //         freeDrawingBrush: {
        //             width: 1,
        //             color: 'red',
        //         },
        //     });
        //     fabricObjects.push(fabricObj);

        //     if (typeof options.onPageUpdated == 'function') {
        //         fabricObj.on('object:added', function () {
        //             console.log('object added to canvas');
        //             var oldValue = Object.assign({}, fabricObjectsData[index]);
        //             fabricObjectsData[index] = fabricObj.toJSON();
        //             options.onPageUpdated(index + 1, oldValue, fabricObjectsData[index]);
        //         });
        //     }
        //     fabricObj.setBackgroundImage(background, fabricObj.renderAll.bind(fabricObj));
        //     $(fabricObj.upperCanvasEl).click(function (event) {
        //         active_canvas = index;
        //         fabricClickHandler(event, fabricObj);
        //         console.log(event.clientX, event.clientY);
        //     });

        //     fabricObj.on('mouse:move', function (options) {
        //         fabricMoveHandler(options.e, fabricObj);
        //     });
        //     fabricObj.on('after:render', function () {
        //         fabricObjectsData[index] = fabricObj.toJSON();
        //         fabricObj.off('after:render');
        //     });

        //     //display text
        //     inst.displayTextLayer(el, index);

        //     if (index === canvases.length - 1 && typeof options.ready === 'function') {
        //         options.onLoading(`pdf rendering completed`);
        //         options.ready();
        //     }
        // });
    };

    return (
        <>
            <div ref={testRef}></div>
        </>
    );
};

export default PDFViewer;
