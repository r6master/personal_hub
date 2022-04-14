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
        currentPage:1
    });
    let textContents = [];
    let canvases = [];
    let totalPageCount =0;

    React.useEffect(() => {
        if (!ref) return;
        ref.current = new fabric.Canvas('c');
        const text = new fabric.Text('Upload PDF');
        ref.current.add(new fabric.Circle({ radius: 100, fill: 'green' }), text);
        printPDF();
    }, [ref]);

    const handleControlPage = value => {
        document.getElementById('page-' + page.currentPage + '-canvas').style.display = 'none';
        document.getElementById('page-' + value + '-canvas').style.display = 'block';

        setPage({
            ...page,
            currentPage:value
        })
    };


    function getPdfHandler() {
        return window['pdfjs-dist/build/pdf'];
    }

    let pages_rendered = 0;
    let number_of_pages = 0;
    let fabricObjects = [];
    let fabricObjectsData = [];

    async function printPDF() {
        const pdfjsLib = await getPdfHandler();
        const loadingTask = pdfjsLib.getDocument(content.url);
        return loadingTask.promise.then(pdf => {
            let scale = 1;
            setPage({
                ...page,
                totalPage: pdf.numPages
            })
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
        const canvases = testRef.current.childNodes;
        canvases.forEach(function (el, index) {
            if (index === 0) {
                console.log(document.getElementById('page-1-canvas'));
                el.style.display = 'block';
            }
            var background = el.toDataURL('image/png');
            var canvas = new fabric.Canvas(el.id);
            canvas.setBackgroundImage(background, canvas.renderAll.bind(canvas));
        });
    };

    return (
        <>
            <div className="PDFViewer" ref={testRef}></div>
            <ToolBar toolType={types.PDF_TOOL} content={content}  totalPage={page.totalPage} currentPage={page.currentPage} onPage={handleControlPage}/>
        </>
    );
};

export default PDFViewer;
