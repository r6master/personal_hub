import * as React from 'react';
import { useSelector } from 'react-redux';
import { fabric } from 'fabric';

const PointerViewer = ({ isSplitModeLocal, screen1Width }) => {
    const controllerId = useSelector(state => state.space.controller);
    const currentUserId = useSelector(state => state.current_user.data.id);
    const pointers = useSelector(state => state.pointer);
    const contents = useSelector(state => state.space.contents);
    const activeContentId = useSelector(state => state.space.active_content);
    const windowInfo = useSelector(state => state.space.space_option.window_info.ratio);
    // const activeContentId = useSelector(state => state.space.active_content);
    const canvasRef = React.useRef(null);
    const audienceOffset = React.useRef(null);
    const cursorRef = React.useRef(null);
    const contentOpenBy = React.useRef(null);

    // event handler에 최신 state정보를 주기 위해 ref사용(useState정보는 업데이트 x)
    const pointersRef = React.useRef(null);
    const contentTypeRef = React.useRef(null);
    const activeContentIdRef = React.useRef(null);
    const CONTENT_TAB_HEIGHT = 42;
    const RESIZE_PANEL_WIDTH = 16;

    const [contentType, setContentType] = React.useState(null);

    const handleScroll = React.useCallback(() => {
        if (controllerId !== currentUserId) {
            let viewerElement

            if(contentTypeRef.current === 'camera' || contentTypeRef.current === 'screen_share'){
                // camViewer일때 element
                viewerElement = document.getElementById(
                    `${contentTypeRef.current}_${contentOpenBy.current}`,
                );
            } else{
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
        initCanvas();
    }, []);

    React.useEffect(() => {
        let type 
        const currentContent = contents.find(content => {
            return content.space_content_id === activeContentId;
        });

        if (currentContent) {
            contentOpenBy.current = currentContent.open_by.id

            // 컨텐츠 타입이 노트면 image뷰어를 선택하도록
            type = currentContent.info.type === 'note' ? 'image' : currentContent.info.type
            activeContentIdRef.current = activeContentId;

            contentTypeRef.current = type;
            setContentType(type);
        }
    }, [activeContentId]);

    React.useEffect(() => {
        if (contentType) {
            // const type = contentType === 'note' ? 'image' : contentType;
            if (document.getElementById(`${contentType}Viewer_${activeContentId}`) && pointersRef.current)
                document
                    .getElementById(`${contentType}Viewer_${activeContentId}`)
                    .addEventListener('scroll', handleScroll);
        }
        return () => {
            if (contentType) {
                // const type = contentType === 'note' ? 'image' : contentType;

                if (!document.getElementById(`${contentType}Viewer_${activeContentId}`)) return;
                document
                    .getElementById(`${contentType}Viewer_${activeContentId}`)
                    .removeEventListener('scroll', handleScroll);
            }
        };
    }, [handleScroll, pointersRef.current, contentType]);

    React.useEffect(() => {
        renderPointer(pointers[activeContentId]);
    }, [pointers, activeContentId]);

    const initCanvas = () => {
        //initialize canvas and save it to canvasRef
        const canvas = new fabric.Canvas(canvasRef.current, {
            width: document.getElementsByClassName('RenderingViewer')[0].clientWidth,
            height: document.getElementsByClassName('RenderingViewer')[0].clientHeight,
            selection: false, // 사용자가 객체를 선택할 수 없게 만듭니다.
            skipTargetFind: true, // 마우스 이벤트를 무시합니다.
        });
        canvas.enableRetinaScaling = false;
        canvas.backgroundColor = 'green';
        // canvas.onScroll((e)=> {
        //     if(controllerId !== currentUserId){

        //     }
        // })
        canvasRef.current = canvas;
    };

    const renderPointer = userPointers => {
        try {
            if (!userPointers) return;
            let splitScreenOffset = 0;
            // const type = contentType === 'note' ? 'image' : contentType;
            pointersRef.current = userPointers;

            if (isSplitModeLocal) {
                splitScreenOffset = screen1Width + RESIZE_PANEL_WIDTH;
            }
            // if(Math.abs(viewerElement.scrollHeight - viewerElement.clientHeight - viewerElement.scrollTop) > 1) {
            //     syncRatioRef.current = {
            //         presenterOffsetLeft : contents[0].control?.sync_ratio.left * contentElement.clientWidth,
            //         presenterOffsetTop : contents[0].control?.sync_ratio.top * contentElement.clientHeight
            //     }
            // }

            const userIDs = Object.keys(userPointers);
            if (userIDs.length === 0) return;

            //render pointer on canvas useing pointer state
            const canvas = canvasRef.current;
            if (!canvas) return;

            canvas.clear();

            for (let i = 0; i < userIDs.length; i++) {
                let pdfYAdjustment = null;
                const userID = userIDs[i];
                const pointerInfo = userPointers[userID];
                const currentPdfPage = pointerInfo.page;
                const contentElement = document.getElementById(
                    `${contentType}-${activeContentId}${currentPdfPage ? '-' + currentPdfPage : ''}`,
                );
        

                let viewerElement
                if(contentTypeRef.current === 'camera' || contentTypeRef.current === 'screen_share'){
                    // camViewer일때 element
                    viewerElement = document.getElementById(
                        `${contentTypeRef.current}_${contentOpenBy.current}`,
                    );
                } else{
                    viewerElement = document.getElementById(
                        `${contentTypeRef.current}Viewer_${activeContentIdRef.current}`,
                    );
                }


                if (contentTypeRef.current === 'pdf') {
                    // pdf페이지의 top정보 가져오기
                    pdfYAdjustment = parseInt(contentElement.style.top.split('px')[0], 10);
                }

                // 컨텐츠상 포인터 위치(조정 전)
                let x = pointerInfo.coordinates[0] * contentElement.clientWidth;
                let y = pointerInfo.coordinates[1] * contentElement.clientHeight;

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

                // x = ((pointerInfo.coordinates[0] * contentElement.clientWidth) - (viewerElement.scrollLeft));
                // y = ((pointerInfo.coordinates[1] * contentElement.clientHeight) - (viewerElement.scrollTop) + CONTENT_TAB_HEIGHT);

                audienceOffset.current = {
                    scrollLeft: viewerElement.scrollLeft,
                    scrollTop: viewerElement.scrollTop,
                    x,
                    y,
                };

                console.log(
                    `POINTER: ${pointerInfo.coordinates[0]},${pointerInfo.coordinates[1]}->${x}, ${y}`,
                );

                if (!cursorRef.current) {
                    // const pointer = new fabric.Circle({
                    //     radius: 5,
                    //     fill: 'black',
                    //     left: x,
                    //     top: y,
                    //   });

                    const cursorColor = pointerInfo.color;
                    const userName = `${pointerInfo.first_name} ${pointerInfo.last_name}`;

                    const pointer = new fabric.Path(
                        'M20.8,9.4,4.87,2.18A2,2,0,0,0,2.18,4.87h0L9.4,20.8A2,2,0,0,0,11.27,22h.25a2.26,2.26,0,0,0,2-1.8l1.13-5.58,5.58-1.13a2.26,2.26,0,0,0,1.8-2A2,2,0,0,0,20.8,9.4Z',
                        {
                            fill: cursorColor,
                            stroke: cursorColor,
                            left: x,
                            top: y,
                        },
                    );

                    //   const text = new fabric.Text(`${pointerInfo.first_name} ${pointerInfo.last_name}`, {
                    //     left: x + 15,
                    //     top: y + 20,
                    //     fontSize: 14,
                    //     fill: cursorColor,
                    //   });

                    const nameText = new fabric.Text(userName, {
                        fontSize: 14,
                        fill: '#fff',
                        fontFamily: 'Inter',
                        top: y + 20,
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
                        fill: cursorColor,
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
                    cursorRef.current = group;
                    canvas.add(group);
                }

                cursorRef.current.set({
                    left: x,
                    top: y,
                });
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
                border: '1px solid black',
                pointerEvents: 'none',
            }}
        />
    );
};

export default PointerViewer;
