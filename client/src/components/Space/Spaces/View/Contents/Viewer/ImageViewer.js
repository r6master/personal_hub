import * as React from 'react';
import '../../../../Style/Spaces.css';
import { fabric } from 'fabric';

const ImageViewer = props => {
    const { content } = props;
    let text;
    let fill;

    const canvasContainerRef = React.useRef();
    const canvasRef = React.useRef();

    let sampleOutput = {};

    React.useEffect(() => {
        canvasRef.current = new fabric.Canvas('c');
        canvasRef.current.setDimensions({ width: '100%', height: '100%' }, { cssOnly: true });

        fabric.Image.fromURL(content.url, function (img) {
            // img.set({
            //     width: canvasRef.current.width,
            //     height: canvasRef.current.height,
            //     originX: 'left',
            //     scaleX : canvasRef.current.width/img.width, //new update
            //     scaleY: canvasRef.current.height/img.height, //new update
            //     originY: 'top'
            // });

            // canvasRef.current.add(img);

            canvasRef.current.setDimensions(
                { width: img.width, height: img.height },
                { cssOnly: true },
            );
            // img.scaleToHeight(300);
            // img.scaleToWidth(200);

            
            // canvasRef.current.renderAll();

            img.set({
                width: img.width,
                height: img.height,
                originX: 'left',
                scaleX: canvasRef.current.width/img.width, //new update
                scaleY: canvasRef.current.height/img.height, //new update
                originY: 'top',
            });

            // canvasRef.current.setDimensions({ width: img.width, height: img.height }, { cssOnly: true });

            // console.log(img.width);
            // console.log(img.height);
            // console.log(canvasRef.current.width);
            // console.log(canvasRef.current.height);
            // console.log(canvasRef.current.width/img.width);
            // console.log(canvasRef.current.height/img.height);
            canvasRef.current.setBackgroundImage(img, canvasRef.current.renderAll.bind(canvasRef.current));

            // canvasRef.current.add(img);
        });

        // canvasRef.current.setBackgroundImage(
        //     content.url,
        //     canvasRef.current.renderAll.bind(canvasRef.current),
        //     {
        //         backgroundImageOpacity: 1,
        //         backgroundImageStretch: false,
        //     },
        // );

        // canvasRef.current.isDrawingMode = true;
        // canvasRef.current.freeDrawingBrush.width = 5;
        // canvasRef.current.freeDrawingBrush.color = 'rgba(255,255,0,.5)';

        // canvasRef.current.on('path:created', function (e) {
        //     console.log(e)
        //     console.log(e)
        //     e.path.set();
        //     canvasRef.current.renderAll();
        // });
    }, []);

    const onMouseDown = ()=>{
        var c=document.getElementById("c");
        var ctx=c.getContext("2d");
        
        ctx.beginPath();
        ctx.lineWidth="5";
        ctx.strokeStyle="green"; // Green path
        ctx.moveTo(0,75);
        ctx.lineTo(250,75);
        ctx.stroke(); // Draw it
    }

    const onMouseUp = ()=>{
        
    }

    const onMouseMove = ()=>{
        
    }

    const onChange = (e, key) => {
        if (key === 'text') {
            console.log('a');
            text = e.target.value;
        } else if (key === 'fill') {
            fill = e.target.value;
        }
    };

    const addText = () => {
        var rect = new fabric.IText(text, {
            width: 500,
            height: 500,
            fill: '#000000',
        });
        canvasRef.current.add(rect);
    };

    const addfill = function () {
        canvasRef.current.getActiveObject().remove();
    };

    const getCoordinates = e => {
        let x = e.nativeEvent.offsetX / canvasRef[e.target.pageNum].current.offsetWidth;
        let y = e.nativeEvent.offsetY / canvasRef[e.target.pageNum].current.offsetHeight;
        return { x: x, y: y };
    };

    const deleteObject = function () {
        canvasRef.current.getActiveObject().remove();
    };

    return (
        <div className="ImageViewer" ref={canvasContainerRef}>
            {/* <input type="text" name="fill" onChange={e => onChange(e, 'fill')} />
            <button onClick={addfill}>색 변경 </button> <br /> */}
            <input type="text" name="text" onChange={e => onChange(e, 'text')} />
            <button onClick={addText}>텍스트 추가 </button> <br />
            <canvas ref={canvasRef} id="c" onMouseDown={onMouseDown} onMouseUp={onMouseUp} onMouseMove={onMouseMove}/>
        </div>
    );
};

export default ImageViewer;
