import * as React from 'react';
import '../../Style/Space.css';
import { fabric } from 'fabric';
import { useDispatch, useSelector } from 'react-redux';

const PDFViewer = props => {
    const { content, isControl, isFollow } = props;
    const dispatch = useDispatch();
    const pdfViewerRef = React.useRef();
    const scrollRef = React.useRef();

    //pdf가 열렸을 때 initialize pdf
    React.useEffect(() => {
        //1.page scroll 생성 및 총 page 정보 가져오기
        initPdfInfo();
    }, []);

    var pdfjsLib = window['pdfjs-dist/build/pdf'];
    pdfjsLib.GlobalWorkerOptions.workerSrc = '//mozilla.github.io/pdf.js/build/pdf.worker.js';

    var pdfDoc = null,
        pageNum = 1,
        pageRendering = false,
        pageNumPending = null,
        scale = 0.8,
        totalHeight = 0;

    const initPdfInfo = async () => {
        const loadingTask = pdfjsLib.getDocument(content.info.url);
        loadingTask.promise.then(pdf => {
            for (let i = 1; i <= pdf.numPages; i++) {
                pdf.getPage(i).then(element => {
                    try {
                        const scale = '1';
                        const viewport = element.getViewport({
                            scale: scale,
                        });
                        totalHeight += viewport.height || viewport.viewBox[3];

                        if (i === pdf.numPages) {
                            let div = document.createElement('div');
                            div.className = `ScrollFrame`;
                            div.ref = scrollRef;
                            div.width='100px'
                            div.height = totalHeight + 'px';
                            // div.zIndex = ''
                            pdfViewerRef.current.appendChild(div);
                            loadingTask.destroy();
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

    const renderPage = num => {
        // pageRendering = true;
        // // Using promise to fetch the page
        // pdfDoc.getPage(num).then(function (page) {
        //     var viewport = page.getViewport({ scale: scale });
        //     canvas.height = viewport.height;
        //     canvas.width = viewport.width;
        //     // Render PDF page into canvas context
        //     var renderContext = {
        //         canvasContext: ctx,
        //         viewport: viewport,
        //     };
        //     var renderTask = page.render(renderContext);
        //     // Wait for rendering to finish
        //     renderTask.promise.then(function () {
        //         pageRendering = false;
        //         if (pageNumPending !== null) {
        //             // New page rendering is pending
        //             renderPage(pageNumPending);
        //             pageNumPending = null;
        //         }
        //     });
        // });
        // // Update page counters
        // document.getElementById('page_num').textContent = num;
    };

    const queueRenderPage = num => {
        if (pageRendering) {
            pageNumPending = num;
        } else {
            renderPage(num);
        }
    };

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

    return (
        <>
            <div
                className="PDFViewer"
                id={`pdfViewer_${content.id}`}
                ref={pdfViewerRef}
                // onScroll={handleScrollPage}
            ></div>
        </>
    );
};

export default PDFViewer;
