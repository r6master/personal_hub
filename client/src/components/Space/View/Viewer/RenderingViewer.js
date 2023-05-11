import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import '../../Style/Space.css';

const RenderingViewer = props => {
    const { setIsSplitView } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user.data);
    const split_screen = useSelector(state => state.space?.space_option?.split_screen);

    const [isSplitMode, setIsSplitMode] = React.useState(false);
    const [isControl, setIsControl] = React.useState(false);

    const leftPane = document.querySelector('.Screen1');
    const rightPane = document.querySelector('.Screen2');
    const gutter = document.querySelector('.gutter');

    function resizer(e) {
        window.addEventListener('mousemove', mousemove);
        window.addEventListener('mouseup', mouseup);

        let prevX = e.screenX;
        const leftPanel = leftPane.getBoundingClientRect();

        function mousemove(e) {
            let newX = prevX - e.screenX;
            leftPane.style.width = leftPanel.width - newX + 'px';
        }

        function mouseup() {
            window.removeEventListener('mousemove', mousemove);
            window.removeEventListener('mouseup', mouseup);
        }
    }

    React.useEffect(() => {
        if (currentUser.id === space.controller) {
            setIsControl(true);
        } else {
            setIsControl(false);
        }
    }, [space]);

    return (
        <div className="RenderingViewer">
            {space.contents && space.contents.length ? (
                <>
                    <div className="Screen1"></div>
                    {isSplitMode && (
                        <>
                            <div className="Screen2">
                                <div
                                    className={
                                        isControl
                                            ? 'ResizePanel ResizePanelActivation'
                                            : 'ResizePanel'
                                    }
                                    onMouseDown={resizer}
                                >
                                    {isControl && <div className="sash"></div>}
                                </div>
                            </div>
                        </>
                    )}
                </>
            ) : (
                <img alt="temp-screen" className="EmptyScreen" src="/icon/EmptySpace.png" />
            )}
        </div>
    );
};

export default RenderingViewer;
