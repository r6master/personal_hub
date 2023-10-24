import React from 'react';
import { fabric } from 'fabric';
import { resetSpaceContentPointer } from '../../actions';
import { useDispatch, useSelector } from 'react-redux';
// import { useSelector } from 'react-redux';
// import { notifyPointer } from '../../components/Space/socket';
// import throttle from 'lodash.throttle';
function usePointer({
    fabricCanvas,
    originSize,
    pointers,
    zoom,
    isControl,
    isActivated,
    contentId,
    page,
}) {
    // const currentUser = useSelector(state => state.current_user.data);
  
    const controllerId = useSelector(state => state.space.controller);
    const currentUserId = useSelector(state => state.current_user.data.id);
    const spaceActivatedContentId = useSelector(state => state.space.active_content)
    const pointerPositions = React.useRef(null);
    const cursorObject = React.useRef();

    React.useEffect(() => {
        if (!fabricCanvas || !originSize.width || !pointers) return;

        // audience => presenter로 전환 되거나
        // content의 active된 content가 아닐때 canvas에서 포인터를 제거
        if (controllerId === currentUserId ) {
            fabricCanvas.remove(cursorObject.current);
            return;
        }

        if (!pointerPositions.current) {
            const userID = Object.keys(pointers)[0];
            pointerPositions.current = { ...pointers[userID] };
        }

        drawPointer(pointers);
    }, [pointers, controllerId, originSize.width, fabricCanvas, spaceActivatedContentId,page]);

    React.useEffect(() => {
        // presenter => audience로 전환 됐을때
        //포인터object가 이미 존재하면 canvas에 추가
        if (!isControl && cursorObject.current && spaceActivatedContentId === contentId) {
            fabricCanvas.add(cursorObject.current);
        }
    }, [isControl, spaceActivatedContentId]);

    React.useEffect(() => {
        // 커서 크기 유지
        if (cursorObject.current) {
            cursorObject.current.set({ scaleX: 1 / zoom, scaleY: 1 / zoom });
        }
    }, [zoom]);

    const drawPointer = pointers => {
        // 커서 렌더링 로직
        for (let i = 0; i < Object.keys(pointers).length; i++) {
            const userID = Object.keys(pointers)[i];
            const usersPointerData = pointers[userID];
            // pointerPositions.current = { [userID]: usersPointerData.coordinates };
            //포인터 위치 변동 감지
            // if (!cursorObject.current || cursorObject.current.userId !== userID ) {
            if (pointerPositions.current.user_id !== userID || !cursorObject.current) {

                // 기존 유저의 포인터와 다른 새로운 포인터라면 canvas삭제 후 업데이트
                if (pointerPositions.current.user_id !== userID) {
                    fabricCanvas.remove(cursorObject.current);
                    pointerPositions.current = {
                        ...usersPointerData,
                    };
                }

                //신규 포인터 드로잉
                const userName = `${usersPointerData.first_name} ${usersPointerData.last_name}`;
                const cursorColor = usersPointerData.color;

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
                    userId: userID,
                    left: pointerPositions.current.coordinates[0] * originSize.width,
                    top: pointerPositions.current.coordinates[1] * originSize.height,
                });

                namedCursor.set({ scaleX: 1 / zoom, scaleY: 1 / zoom });

                fabricCanvas.add(namedCursor);
                cursorObject.current = namedCursor;
            } else {
                const oldPosition = pointerPositions.current.coordinates;
                const newPosition = usersPointerData.coordinates;
                if (JSON.stringify(oldPosition) !== JSON.stringify(newPosition)) {
                    //새로운 포인터 위치 저장
                    pointerPositions.current = { ...pointerPositions.current,
                        coordinates: newPosition };

                    // 위치변동 -> 포인터 이동
                    smoothingCursorMovement(cursorObject.current, pointerPositions.current.coordinates);
                }
            }
        }

        // 커서를 렌더링하려면 캔버스를 다시 렌더링
        // fabricObject.current.renderAll();
    };

    const smoothingCursorMovement = (cursorObj, newCoordinates) => {
        const newX = newCoordinates[0] * originSize.width;
        const newY = newCoordinates[1] * originSize.height;

        const checkIfCursorObjectExist = fabricCanvas.getObjects().find(object => {
            return object.objectType ===  cursorObj.objectType
        })
        
        if(!checkIfCursorObjectExist){
            fabricCanvas.add(cursorObj);
        }

        fabric.util.animate({
            startValue: { left: cursorObj.left, top: cursorObj.top },
            endValue: { left: newX, top: newY },
            duration: 100,
            onChange: value => {
                // value의 dataType이 object인지 확인
                if (typeof value === 'string') return;
           
                cursorObj.set({ left: value.left, top: value.top });
                
                fabricCanvas.requestRenderAll();
            },
            onComplete: function () {
                fabricCanvas.requestRenderAll();
            },
        });
    };

    return;
}

export default usePointer;
