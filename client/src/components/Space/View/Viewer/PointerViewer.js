import * as React from 'react';
import { useSelector } from 'react-redux';
import { fabric } from 'fabric';

const PointerViewer = ({ contentId}) => {
    const pointers = useSelector(state => state.pointer);
    const contents = useSelector(state => state.space.contents)
    const activeContent = useSelector(state => state.space.active_content);
    const windowInfo = useSelector(state => state.space.space_option.window_info.ratio);
    // const activeContent = useSelector(state => state.space.active_content);
    const canvasRef = React.useRef(null);
    const contentTabHeight = 44

    React.useEffect(() => {
      
            initCanvas();
        
    }, []);
    // React.useEffect(() => {
    //     if(viewerElement){
    //         initCanvas();
    //     }
    // }, [viewerElement]);

    React.useEffect(()=>{
        renderPointer(pointers[activeContent]);
    }, [pointers, activeContent]);

    const initCanvas = () => {
        //initialize canvas and save it to canvasRef
        const canvas = new fabric.Canvas(canvasRef.current, {
            width: document.getElementsByClassName("RenderingViewer")[0].clientWidth,
            height: document.getElementsByClassName("RenderingViewer")[0].clientHeight,
            // width: viewerElement?.clientWidth,
            // height: viewerElement?.clientHeight,
            selection: false, // 사용자가 객체를 선택할 수 없게 만듭니다.
            skipTargetFind: true, // 마우스 이벤트를 무시합니다.
            });
        canvas.enableRetinaScaling = false;
        canvas.backgroundColor="green";

        canvasRef.current = canvas;
    }

    const renderPointer = (userPointers) => {
        try {
            if (!userPointers) return;
            const contentElement = document.getElementById(`image-${activeContent}`)
            const viewerElement = document.getElementById(`imageViewer_${activeContent}`)
            const userIDs = Object.keys(userPointers);
            if(userIDs.length === 0) return;

            //render pointer on canvas useing pointer state
            const canvas = canvasRef.current;
            if(!canvas) return;

            canvas.clear();

            for(let i=0; i<userIDs.length; i++) {
                const userID = userIDs[i];
                const pointerInfo = userPointers[userID];
                let x, y;
                x = ((pointerInfo.coordinates[0] * contentElement.clientWidth) - (contents[0].control?.sync_ratio.left * contentElement.clientWidth));
                y = ((pointerInfo.coordinates[1] * contentElement.clientHeight) - viewerElement.scrollTop + contentTabHeight);
                // x = ((pointerInfo.coordinates[0] * contentElement.clientWidth) - viewerElement.scrollLeft);
                // y = ((pointerInfo.coordinates[1] * contentElement.clientHeight) - viewerElement.scrollTop + contentTabHeight);
                // x = ((pointerInfo.coordinates[0] * contentElement.clientWidth) + (contentElement.clientWidth - document.getElementsByClassName("RenderingViewer")[0].clientWidth));
                // x = ((pointerInfo.coordinates[0] * contentElement.clientWidth)+ contentElement.offsetLeft);
                // y = ((pointerInfo.coordinates[1] * contentElement.clientHeight)+ contentElement.offsetTop) + contentTabHeight;
                // x = pointerInfo.coordinates[0] * canvas.width;
                // y = pointerInfo.coordinates[1] * canvas.height;

                console.log(`POINTER: ${pointerInfo.coordinates[0]},${pointerInfo.coordinates[1]}->${x}, ${y}`)

                const pointer = new fabric.Circle({
                    radius: 5,
                    fill: 'black',
                    left: x,
                    top: y,
                  });
            
                  const text = new fabric.Text(`${pointerInfo.first_name} ${pointerInfo.last_name}`, {
                    left: x + 10,
                    top: y - 10,
                    fontSize: 12,
                    fill: 'black',
                  });
            
                  const group = new fabric.Group([pointer, text], {
                    selectable: false,
                  });
            
                  canvas.add(group);
            }
        } catch (error) {
            console.log(error);
        }
    }



    return (
    <canvas 
        ref={canvasRef}
        style={{ position: 'absolute', top: '10px', left: '10px', border: '1px solid black', pointerEvents: 'none' }}
    />
    )
};

export default PointerViewer;