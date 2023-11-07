import * as React from 'react';
import { useSelector } from 'react-redux';
import { fabric } from 'fabric';

const PointerViewer = ({ contentId}) => {
    const controllerId = useSelector(state => state.space.controller);
    const currentUserId = useSelector(state => state.current_user.data.id)
    const pointers = useSelector(state => state.pointer);
    const contents = useSelector(state => state.space.contents)
    const activeContent = useSelector(state => state.space.active_content);
    const windowInfo = useSelector(state => state.space.space_option.window_info.ratio);
    // const activeContent = useSelector(state => state.space.active_content);
    const canvasRef = React.useRef(null);
    const pointersRef = React.useRef(null);
    const audienceOffset =React.useRef(null);
    const cursorRef = React.useRef(null)
    const contentTabHeight = 44

    const handleScroll = React.useCallback(()=>{

        if(controllerId !== currentUserId){
            const viewerElement = document.getElementById(`imageViewer_${activeContent}`)
            if(!pointersRef.current)return
           const userPointers = pointersRef.current
            const userIDs = Object.keys(userPointers);
            if(userIDs.length === 0) return;
            const canvas = canvasRef.current;
            if(!canvas) return;

            canvas.clear();

            for(let i=0; i<userIDs.length; i++) {
                const userID = userIDs[i];
                const pointerInfo = userPointers[userID];
                let x, y;
                // x = (audienceOffset.current.x );
                // y = (audienceOffset.current.y);
                x = (audienceOffset.current.x + (audienceOffset.current.scrollLeft - viewerElement.scrollLeft));
                y = (audienceOffset.current.y + (audienceOffset.current.scrollTop - viewerElement.scrollTop));


                console.log(`POINTER: ${pointerInfo.coordinates[0]},${pointerInfo.coordinates[1]}->${x}, ${y}`)

                // const pointer = new fabric.Circle({
                //     radius: 5,
                //     fill: 'black',
                //     left: x,
                //     top: y,
                //   });
            
                //   const text = new fabric.Text(`${pointerInfo.first_name} ${pointerInfo.last_name}`, {
                //     left: x + 10,
                //     top: y - 10,
                //     fontSize: 12,
                //     fill: 'black',
                //   });
            
                //   const group = new fabric.Group([pointer, text], {
                //     selectable: false,
               
                //   });
                  
                //   canvas.add(group);
                cursorRef.current.set({
                    left: x,
                    top: y,
                })
                canvas.add(cursorRef.current);
            }

        }
    },[])

    React.useEffect(() => {
      
            initCanvas();
  
    }, []);
    React.useEffect(() => {
        if( document.getElementById(`imageViewer_${activeContent}`) && pointersRef.current){
            document.getElementById(`imageViewer_${activeContent}`).addEventListener('scroll', handleScroll)
        }
    }, [handleScroll, pointersRef.current]);


    React.useEffect(()=>{
        renderPointer(pointers[activeContent]);
    }, [pointers, activeContent]);



    const initCanvas = () => {
        //initialize canvas and save it to canvasRef
        const canvas = new fabric.Canvas(canvasRef.current, {
            width: document.getElementsByClassName("RenderingViewer")[0].clientWidth,
            height: document.getElementsByClassName("RenderingViewer")[0].clientHeight,
            selection: false, // 사용자가 객체를 선택할 수 없게 만듭니다.
            skipTargetFind: true, // 마우스 이벤트를 무시합니다.
            });
        canvas.enableRetinaScaling = false;
        canvas.backgroundColor="green";
        // canvas.onScroll((e)=> {
        //     if(controllerId !== currentUserId){
                
        //     }
        // })
        canvasRef.current = canvas;
    }

    const renderPointer = (userPointers) => {
        try {
            if (!userPointers) return;
            const contentElement = document.getElementById(`image-${activeContent}`)
            const viewerElement = document.getElementById(`imageViewer_${activeContent}`)

            pointersRef.current = userPointers;

            // if(Math.abs(viewerElement.scrollHeight - viewerElement.clientHeight - viewerElement.scrollTop) > 1) {
            //     syncRatioRef.current = {
            //         presenterOffsetLeft : contents[0].control?.sync_ratio.left * contentElement.clientWidth,
            //         presenterOffsetTop : contents[0].control?.sync_ratio.top * contentElement.clientHeight
            //     }
            // }

            const userIDs = Object.keys(userPointers);
            if(userIDs.length === 0) return;

            //render pointer on canvas useing pointer state
            const canvas = canvasRef.current;
            if(!canvas) return;

            canvas.clear();

            for(let i=0; i<userIDs.length; i++) {
                const userID = userIDs[i];
                const pointerInfo = userPointers[userID];
                // 컨텐츠상 포인터 위치(조정 전)
                let x = pointerInfo.coordinates[0] * contentElement.clientWidth
                let y = pointerInfo.coordinates[1] * contentElement.clientHeight

                if(viewerElement.scrollWidth === viewerElement.clientWidth){
                    // x축 scroll이 없을 때
                    x = x + contentElement.offsetLeft
                } else {
                    // x축 scroll이 있을 때
                   x = x - (viewerElement.scrollLeft)
                }

                if(viewerElement.scrollHeight === viewerElement.clientHeight){
                    // y축 scroll이 없을 때
                    y = y + contentElement.offsetTop + contentTabHeight
                } else {
                    // y축 scroll이 있을 때
                   y = y - (viewerElement.scrollTop) + contentTabHeight
                }

                // x = ((pointerInfo.coordinates[0] * contentElement.clientWidth) - (viewerElement.scrollLeft));
                // y = ((pointerInfo.coordinates[1] * contentElement.clientHeight) - (viewerElement.scrollTop) + contentTabHeight);


                audienceOffset.current = {
                    scrollLeft : viewerElement.scrollLeft,
                    scrollTop : viewerElement.scrollTop,
                    x,y
                }

                console.log(`POINTER: ${pointerInfo.coordinates[0]},${pointerInfo.coordinates[1]}->${x}, ${y}`)

                if(!cursorRef.current){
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
                        left: x,
                        top: y,
                      });
                      cursorRef.current = group
                      canvas.add(group);
                }

                cursorRef.current.set({
                    left: x,
                    top: y,
                })
                canvas.add(cursorRef.current);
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