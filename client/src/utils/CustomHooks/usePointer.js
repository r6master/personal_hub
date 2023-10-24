import React from 'react';
import { fabric } from 'fabric';
// import { useSelector } from 'react-redux';
// import { notifyPointer } from '../../components/Space/socket';
// import throttle from 'lodash.throttle';
function usePointer({fabricCanvas ,originSize, pointers, zoom, isControl,isActivated}) {
    // const currentUser = useSelector(state => state.current_user.data);
    const pointerPositions = React.useRef({});
    const cursorObject = React.useRef();


    React.useEffect(() => {
        if (!fabricCanvas || !originSize.width || !pointers ) return;

        // audience => presenter로 전환 되거나  
        // content의 isActivated === false일때 canvas에서 포인터를 제거
        if (isControl || !isActivated) {
            fabricCanvas.remove(cursorObject.current);
            return;
        }

        drawPointer(pointers);
    }, [pointers, isControl, originSize.width,fabricCanvas, isActivated]);

    React.useEffect(()=>{
        // presenter => audience로 전환 됐을때 
        //포인터object가 이미 존재하면 canvas에 추가
        if(!isControl && cursorObject.current && isActivated){
            fabricCanvas.add(cursorObject.current);
        }
    },[isControl, isActivated])

    React.useEffect(()=>{
        // 커서 크기 유지
        if(cursorObject.current){
            cursorObject.current.set({ scaleX: 1 / zoom, scaleY: 1 / zoom });
        }
    },[zoom])

    // React.useEffect(() => {
    //     if (!fabricCanvas ) return;
    //     if (isControl) {
    //         fabricCanvas?.on('mouse:move', handlePointer);
    //         return;
    //     }
    // }, [isControl,fabricCanvas]);

    // React.useEffect(()=>{
    //     if (isControl) {
 
      
    //     }
    // },[fabricCanvas, isControl])



    // const handlePointer = event => {
    //     if(!isControl)return
    //     if (!event.e.target.offsetParent || !event.e.target.offsetParent.offsetParent) return;

    //     const x = event.absolutePointer.x / originSize.width;
    //     const y = event.absolutePointer.y / originSize.height;
    //     console.log([x,y])

    //     const space_content_id = contentId;

    //     const pointerInfo = {
    //         user_id: currentUser.id,
    //         first_name: currentUser.first_name,
    //         last_name: currentUser.last_name,
    //         color: '#ED5565',
    //         coordinates: [x, y],
    //     };

    //     //포인터 위치 전송
    //     notifyPointer({ space_content_id, pointer: pointerInfo });
    // };

    // const throttledPointerHandler = React.useMemo(() => throttle(handlePointer, 200), [fabricCanvas,originSize.width]);


    const drawPointer = pointers => {

        // 커서 렌더링 로직
        for (let i = 0; i < Object.keys(pointers).length; i++) {
            const userID = Object.keys(pointers)[i];
            const usersPointerData = pointers[userID];

            //포인터 위치 변동 감지
            if (!pointerPositions.current[userID] ) {
                //신규 포인터 드로잉
                const userName = `${usersPointerData.first_name} ${usersPointerData.last_name}`;
                const cursorColor = usersPointerData.color;

                pointerPositions.current = { [userID]: usersPointerData.coordinates };

                const cursor = new fabric.Path(
                    'M20.8,9.4,4.87,2.18A2,2,0,0,0,2.18,4.87h0L9.4,20.8A2,2,0,0,0,11.27,22h.25a2.26,2.26,0,0,0,2-1.8l1.13-5.58,5.58-1.13a2.26,2.26,0,0,0,1.8-2A2,2,0,0,0,20.8,9.4Z',
                    {
                        fill: cursorColor,
                        stroke: cursorColor,
                        top: 0,
                        left: 0,
                    },
                );

                const nameText = new fabric.Text(userName, {
                    fontSize: 16,
                    fill: '#FFF',
                    fontFamily: 'Inter',
                });

                const textBox = new fabric.Rect({
                    width: nameText.width + 15,
                    height: 20,
                    top: 20,
                    left: 20,
                    rx: 5,
                    ry: 5,
                    fill: cursorColor,
                });

                // nameText를 textBox중앙에 정렬
                nameText.set({
                    left: textBox.left + (textBox.width - nameText.width) / 2,
                    top: 20,
                });

                const namedCursor = new fabric.Group([textBox, nameText, cursor], {
                    // 커서 object임을 특정하기 위해 추가
                    objectType: 'custom-cursor',
                    left: pointerPositions.current[userID][0] * originSize.width,
                    top: pointerPositions.current[userID][1] * originSize.height,
                });

                namedCursor.set({ scaleX: 1 / zoom, scaleY: 1 / zoom });

                fabricCanvas.add(namedCursor);
                cursorObject.current = namedCursor;
            } else {
                const oldPosition = pointerPositions.current[userID];
                const newPosition = usersPointerData.coordinates;
                if (JSON.stringify(oldPosition) !== JSON.stringify(newPosition)) {
                    //새로운 포인터 위치 저장
                    pointerPositions.current = { [userID]: newPosition };

                    // 위치변동 -> 포인터 이동
                    smoothingCursorMovement(cursorObject.current, pointerPositions.current[userID]);
                }
            }
        }

        // 커서를 렌더링하려면 캔버스를 다시 렌더링
        // fabricObject.current.renderAll();
    };

    const smoothingCursorMovement = (cursorObj, newCoordinates) => {
        const newX = newCoordinates[0] * originSize.width;
        const newY = newCoordinates[1] * originSize.height;

        fabric.util.animate({
            startValue: { left: cursorObj.left, top: cursorObj.top },
            endValue: { left: newX, top: newY },
            duration: 100,
            onChange: value => {
                // value의 dataType이 object인지 확인
                if (typeof value === 'string') return;

                cursorObj.set({ left: value.left, top: value.top });
                fabricCanvas.renderAll();
            },
            // onComplete: function () {
            //     fabricCanvas.renderAll();
            // },
        });
    };

    return ;
}

export default usePointer;