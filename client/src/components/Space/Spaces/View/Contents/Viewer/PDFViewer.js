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
    let textContents = [];
    let canvases = [];

    React.useEffect(() => {
        if (!ref) return;
        ref.current = new fabric.Canvas('c');
        const text = new fabric.Text('Upload PDF');
        ref.current.add(new fabric.Circle({ radius: 100, fill: 'green' }), text);
        printPDF();
    }, [ref]);

    const handleZoom = zoom => {
        setZoom(zoom);
    };

    function getPdfHandler() {
        return window['pdfjs-dist/build/pdf'];
    }


    let pages_rendered = 0;
    let number_of_pages = 0;
    let fabricObjects = [];
    let fabricObjectsData = [];

    const renderCanvas = (index, page) => {
        let canvas = document.createElement('canvas');
        canvas.className = 'pdf-canvas';
        canvas.id = 'page-' + index + '-canvas';

        let scale = zoom * 0.01;
        let viewport = page.getViewport({ scale: scale });
        let context = canvas.getContext('2d');
        let renderContext = {
            canvasContext: context,
            viewport: viewport,
        };

        page.getTextContent().then(textContent => {
            let tempContent = {};

            tempContent.page = index;
            tempContent.content = textContent;
            tempContent.viewport = viewport;
            tempContent.canvas = canvas;
            tempContent.scale = 1;

            textContents.push(tempContent);
        });

        let renderTask = page.render(renderContext);
        renderTask.promise.then(function () {
            pages_rendered++;
        });
        canvases.push({page:index, data: canvas})
        if(canvases.length === 1)
        testRef.current.appendChild(canvases[0].data);
        console.log(canvases)
    };

    

    async function printPDF() {
        const pdfjsLib = await getPdfHandler();
        const loadingTask = pdfjsLib.getDocument(content.url);
        return loadingTask.promise.then(pdf => {
            let scale = 1;
            for (let i = 1; i <= pdf.numPages; i++) {
                pdf.getPage(i).then(function (page) {
                    renderCanvas(i, page);
                    // let viewport = page.getViewport({ scale: scale });
                    // let canvas = document.createElement('canvas');
                    // testRef.current.appendChild(canvas);

                    // canvas.className = 'pdf-canvas';
                    // canvas.id = 'page-' + i + '-canvas';
                    // canvas.height = viewport.height;
                    // canvas.width = viewport.width;

                    // let context = canvas.getContext('2d');

                    // let renderContext = {
                    //     canvasContext: context,
                    //     viewport: viewport,
                    // };

                    // //get text contents
                    // page.getTextContent().then(textContent => {
                    //     let tempContent = {};

                    //     tempContent.page = i;
                    //     tempContent.content = textContent;
                    //     tempContent.viewport = viewport;
                    //     tempContent.canvas = canvas;
                    //     tempContent.scale = scale;

                    //     textContents.push(tempContent);
                    // });

                    // let renderTask = page.render(renderContext);
                    // renderTask.promise.then(function () {
                    //     pages_rendered++;
                    //     console.log(`render page : ${i}`);

                    //     if (pdf.numPages == i) {
                    //         initFabric();
                    //     }
                    // });
                });
            }
        });
    }

    const initFabric = function () {
        console.log(testRef.current.childNodes);
        const canvases = testRef.current.childNodes;
        canvases.forEach(function (el, index) {
            var background = el.toDataURL('image/png');
            //draw objects
            var canvas = new fabric.Canvas(el.id);
            canvas.setBackgroundImage(background, canvas.renderAll.bind(canvas));
        });
    };

    return (
        <>
        <div ref={testRef}></div>
            <ToolBar toolType={types.PDF_TOOL} content={content} onZoom={handleZoom} />
        </>
    );
};

export default PDFViewer;
