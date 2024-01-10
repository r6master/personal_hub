import * as React from 'react';
import { useSelector } from 'react-redux';
import { fabric } from 'fabric';
import { debounce } from 'lodash';
import * as types from '../../type';

const PointerViewer = ({ isSplitModeLocal, screen1Width }) => {
    const controllerId = useSelector(state => state.space.controller);
    const currentUserId = useSelector(state => state.current_user.data.id);
    const pointers = useSelector(state => state.pointer);
    const contents = useSelector(state => state.space.contents);
    const activeContentId = useSelector(state => state.space.active_content);
    const canvasRef = React.useRef(null);
    const isMirrorMode = useSelector(state => state.space.local_device.is_mirror_mode);
    const audienceOffset = React.useRef(null);
    const cursorRef = React.useRef(null);
    const contentOpenBy = React.useRef(null);

    // event handler에 최신 state정보를 주기 위해 ref사용(useState정보는 업데이트 x)
    const pointersRef = React.useRef(null);
    const contentTypeRef = React.useRef(null);
    const activeContentIdRef = React.useRef(null);
    const CONTENT_TAB_HEIGHT = 42;
    const RESIZE_PANEL_WIDTH = 16;
    const ANIMATION_INTERVAL = types.SOCKET_PREVENT_INTERVAL * 0.9;

    const [contentType, setContentType] = React.useState(null);

    React.useEffect(() => {
        initCanvas();
    }, []);
    React.useEffect(() => {
        if (document.getElementsByClassName('RenderingViewer')[0]) {
            window.addEventListener('resize', debouncedHandleResize);
        }

        return () => {
            window.removeEventListener('resize', debouncedHandleResize);
        };
    }, []);

    const handleScroll = React.useCallback(() => {
        if(!audienceOffset.current || !cursorRef.current)return
        if (controllerId !== currentUserId) {
            let viewerElement;

            if (contentTypeRef.current === 'camera' || contentTypeRef.current === 'screen_share') {
                // camViewer일때 element
                viewerElement = document.getElementById(
                    `${contentTypeRef.current}_${contentOpenBy.current}`,
                );
            } else {
                viewerElement = document.getElementById(
                    `${contentTypeRef.current}Viewer_${activeContentIdRef.current}`,
                );
            }

            if (!pointersRef.current) return;
            const userPointers = pointersRef.current;
            const userIDs = Object.keys(userPointers);
            if (userIDs.length === 0) return;
            const canvas = canvasRef.current;
            if (!canvas) return;

            canvas.clear();

            for (let i = 0; i < userIDs.length; i++) {
                const userID = userIDs[i];
                const pointerInfo = userPointers[userID];
                let x, y;

                x =
                    audienceOffset.current.x +
                    (audienceOffset.current.scrollLeft - viewerElement.scrollLeft);
                y =
                    audienceOffset.current.y +
                    (audienceOffset.current.scrollTop - viewerElement.scrollTop);

                console.log(
                    `POINTER: ${pointerInfo.coordinates[0]},${pointerInfo.coordinates[1]}->${x}, ${y}`,
                );

                cursorRef.current.set({
                    left: x,
                    top: y,
                });
                canvas.add(cursorRef.current);
            }
        }
    }, []);

    React.useEffect(() => {
        // if ((activeContentId === null) && cursorRef.current) {

            canvasRef.current.remove(cursorRef.current);
            cursorRef.current = null
        // }
    }, [activeContentId]);

    React.useEffect(() => {
        let type;
        const currentContent = contents.find(content => {
            return content.space_content_id === activeContentId;
        });

        if (currentContent) {
            contentOpenBy.current = currentContent.open_by.id;

            // type = currentContent.info.type === 'note' ? 'image' : currentContent.info.type;
            activeContentIdRef.current = activeContentId;
            
            // 컨텐츠 타입이 노트||퀵캡쳐면 image뷰어를 선택하도록
            if(currentContent.info.type === 'note' || currentContent.info.type === 'quick_capture'){
                type = 'image'
            } else {
                type = currentContent.info.type
            }


            contentTypeRef.current = type;
            setContentType(type);
        }
    }, [activeContentId]);

    React.useEffect(() => {
        const viewerElement = document.getElementById(`${contentType}Viewer_${activeContentId}`);

        if (contentType) {
            if (viewerElement && pointersRef.current)
                viewerElement.addEventListener('scroll', handleScroll);
        }
        return () => {
            if (contentType) {
                if (!viewerElement) return;
                viewerElement.removeEventListener('scroll', handleScroll);
            }
        };
    }, [handleScroll, pointersRef.current, contentType]);

    React.useEffect(() => {
      
        // 컨트롤 권한자가 나가서 포인터 정보가 없어지면 커서 삭제
        if(!pointers?.[activeContentId]?.[controllerId]){
            canvasRef.current.remove(cursorRef.current);
            cursorRef.current = null
            return
        }

        renderPointer(pointers[activeContentId]);
    }, [pointers, activeContentId, controllerId]);

    const initCanvas = () => {
        //initialize canvas and save it to canvasRef
        const canvas = new fabric.Canvas(canvasRef.current, {
            width: document.getElementsByClassName('RenderingViewer')[0].clientWidth,
            height: document.getElementsByClassName('RenderingViewer')[0].clientHeight,
            selection: false, // 사용자가 객체를 선택할 수 없게 만듭니다.
            skipTargetFind: true, // 마우스 이벤트를 무시합니다.
        });
        canvas.enableRetinaScaling = false;
        canvasRef.current = canvas;
    };

    const handleResize = () => {
        console.log('debounced');
        if (canvasRef.current) {
            canvasRef.current.setWidth(
                document.getElementsByClassName('RenderingViewer')[0].clientWidth,
            );
            canvasRef.current.setHeight(
                document.getElementsByClassName('RenderingViewer')[0].clientHeight,
            );
            canvasRef.current.renderAll(canvasRef.current);
        }
    };
    const debouncedHandleResize = debounce(handleResize, 300);

    function cursorAnimation(startX = 0, startY = 0, targetX, targetY, duration) {
        if (!cursorRef.current) return;
        let startTime;

        function animate(currentTime) {
            if (!cursorRef.current) return;
            if (!startTime) {
                startTime = currentTime;
            }

            let progress = (currentTime - startTime) / duration;
            if (progress > 1) {
                progress = 1;
            }

            const newPositionX = startX + (targetX - startX) * progress;
            const newPositionY = startY + (targetY - startY) * progress;

            cursorRef.current.set({ left: newPositionX, top: newPositionY });
            canvasRef.current.renderAll();

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        }

        requestAnimationFrame(animate);
    }

    const createCursor = (pointerColor, PointerName, coordinates) => {
        const { x, y } = coordinates;

        const pointer = new fabric.Path(
            'M20.8,9.4,4.87,2.18A2,2,0,0,0,2.18,4.87h0L9.4,20.8A2,2,0,0,0,11.27,22h.25a2.26,2.26,0,0,0,2-1.8l1.13-5.58,5.58-1.13a2.26,2.26,0,0,0,1.8-2A2,2,0,0,0,20.8,9.4Z',
            {
                fill: `#${pointerColor}`,
                stroke: `#${pointerColor}`,
                left: x,
                top: y,
            },
        );

        const nameText = new fabric.Text(PointerName, {
            fontSize: 14,
            fill: '#fff',
            fontFamily: 'Inter',
            top: y + 22,
            left: x + 20,
        });
        // nameText.bringToFront()
        const textBox = new fabric.Rect({
            width: nameText.width + 15,
            height: 20,
            top: y + 20,
            left: x + 20,
            rx: 5,
            ry: 5,
            fill: `#${pointerColor}`,
        });

        nameText.set({
            left: textBox.left + (textBox.width - nameText.width) / 2,
            // top: 20,
        });

        const group = new fabric.Group([pointer, textBox, nameText], {
            selectable: false,
            left: x,
            top: y,
        });

        return group;
    };

    const renderPointer = userPointers => {
        try {
            if (!userPointers) return;
            let splitScreenOffset = 0;
            pointersRef.current = userPointers;

            if (isSplitModeLocal) {
                splitScreenOffset = screen1Width + RESIZE_PANEL_WIDTH;
            }

            const userIDs = Object.keys(userPointers);
            if (userIDs.length === 0) return;

            //render pointer on canvas using pointer state
            const canvas = canvasRef.current;
            if (!canvas) return;

            canvas.clear();

            for (let i = 0; i < userIDs.length; i++) {
                const userID = userIDs[i];
                const pointerInfo = userPointers[userID];
                let xCoord = pointerInfo.coordinates[0]
                let yCoord = pointerInfo.coordinates[1]
                let pdfYAdjustment = null;
                const currentPdfPage = pointerInfo.page;

                const contentElement = document.getElementById(
                    `${contentType}-${activeContentId}${
                        currentPdfPage ? '-' + currentPdfPage : ''
                    }`,
                );

                let viewerElement;
                if (
                    contentTypeRef.current === 'camera' ||
                    contentTypeRef.current === 'screen_share'
                ) {
                    // camViewer일때 element
                    viewerElement = document.getElementById(
                        `${contentTypeRef.current}_${contentOpenBy.current}`,
                    );
                    
                } else {
                    viewerElement = document.getElementById(
                        `${contentTypeRef.current}Viewer_${activeContentIdRef.current}`,
                    );
                }


            //web 사용자 자신의 카메라일 때만 x축 반전
            if(contentTypeRef.current === 'camera' && contentOpenBy.current === currentUserId && isMirrorMode){
                //web 사용자 자신의 카메라일 때만 x축 반전
                xCoord = 1 - xCoord
            }


                // 컨텐츠상 포인터 위치(조정 전)
                let x = xCoord * contentElement.clientWidth;
                let y = yCoord * contentElement.clientHeight;

                if (contentTypeRef.current === 'pdf') {
                    // pdf페이지의 top정보 가져오기
                    pdfYAdjustment = parseInt(contentElement.style.top.split('px')[0], 10);
                }

                if (viewerElement.scrollWidth === viewerElement.clientWidth) {
                    // x축 scroll이 없을 때
                    x = x + splitScreenOffset + contentElement.offsetLeft;
                } else {
                    // x축 scroll이 있을 때
                    x = x + splitScreenOffset - viewerElement.scrollLeft;
                }

                if (viewerElement.scrollHeight === viewerElement.clientHeight) {
                    // y축 scroll이 없을 때
                    y = y + contentElement.offsetTop + CONTENT_TAB_HEIGHT + pdfYAdjustment;
                } else {
                    // y축 scroll이 있을 때
                    y = y - viewerElement.scrollTop + CONTENT_TAB_HEIGHT + pdfYAdjustment;
                }


          

                cursorAnimation(audienceOffset.current?.x, audienceOffset.current?.y, x, y, ANIMATION_INTERVAL);
                audienceOffset.current = {
                    scrollLeft: viewerElement.scrollLeft,
                    scrollTop: viewerElement.scrollTop,
                    x,
                    y,
                };

                // console.log(
                //     `POINTER: ${pointerInfo.coordinates[0]},${pointerInfo.coordinates[1]}->${x}, ${y}`,
                // );

                if (!cursorRef.current) {
                    // 커서 생성
                    const userName = `${pointerInfo.first_name} ${pointerInfo.last_name}`;
                    const customCursor = createCursor(pointerInfo.color, userName, { x, y });

                    cursorRef.current = customCursor;
                    canvas.add(customCursor);
                }

                // cursorRef.current.set({
                //     left: x,
                //     top: y,
                // });
                canvas.add(cursorRef.current);
            }
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                pointerEvents: 'none',
            }}
        />
    );
};

export default PointerViewer;
