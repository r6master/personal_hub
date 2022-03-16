import * as React from 'react';
import '../../../Style/Spaces.css';
import { Document, Page, pdfjs } from '@react-pdf/renderer';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const PDFViewer = props => {
    const { content } = props;
    const [numPages, setNumPages] = React.useState(null);
    const [canvasRef, setCanvasRef] = React.useState([]);
    const [contextRef, setContextRef] = React.useState([]);
    const [isDrawing, setIsDrawing] = React.useState(false);
    const [ctx, setCtx] = React.useState();

    React.useEffect(() => {
        if (canvasRef.length === numPages) {
            Array.from(new Array(numPages), (el, index) => {
                // const canvas = canvasRef[el].current;
                // const context = canvas.getContext('2d');
                // context.strokeStyle="black";
                // context.lineWidth=2.5;
                // contextRef.current[el] = context;
            });
        }
    }, [canvasRef.length]);

    function onDocumentLoadSuccess({ numPages }) {
        setNumPages(numPages);
    }

    const getCoordinates = e => {
        let x = e.nativeEvent.offsetX / canvasRef[e.target.pageNum].current.offsetWidth;
        let y = e.nativeEvent.offsetY / canvasRef[e.target.pageNum].current.offsetHeight;
        return { x: x, y: y };
    };

    const startDrawing = e => {
        const context = canvasRef[e.target.getAttribute('pageNum')].getContext('2d');
        context.strokeStyle = 'black';
        context.lineWidth = 2.5;

        setCtx(context);
        setIsDrawing(true);
    };

    const finishDrawing = e => {
        setIsDrawing(false);
        setCtx(null);
    };

    const drawing = ({ nativeEvent }) => {
        const { offsetX, offsetY } = nativeEvent;
        if (ctx) {
            if (!isDrawing) {
                ctx.beginPath();
                ctx.moveTo(offsetX, offsetY);
            } else {
                ctx.lineTo(offsetX, offsetY);
                ctx.stroke();
            }
        }
    };

    const renderPage = () => {
        let result = [];
        for (let i = 0; i < numPages; i++) {
            result.push(
                <>
                    <canvas
                        ref={ref => {
                            let canvasRefs = canvasRef;
                            canvasRefs.push(ref);
                            setCanvasRef(canvasRefs);
                            return ref;
                        }}
                        onMouseMove={drawing}
                        onMouseUp={finishDrawing}
                        onMouseDown={startDrawing}
                        onMouseLeave={finishDrawing}
                        pageNum={i}
                    ></canvas>
                    {/* <canvas
                    ref={ref => (canvasRef.current[el] = ref)}
                    onMouseMove={drawing}
                    onMouseUp={finishDrawing}
                    onMouseDown={startDrawing}
                    onMouseLeave={finishDrawing}
                    pageNum={el}
                ></canvas> */}
                    <Page key={`page_${i + 1}`} pageNumber={i + 1} />
                </>,
            );
        }
        return result;
    };

    return (
        <div className="PDFViewerLayout">
            <Document file={content.url} onLoadSuccess={onDocumentLoadSuccess}>
                {numPages && renderPage()}
            </Document>
        </div>
    );
};

export default PDFViewer;
