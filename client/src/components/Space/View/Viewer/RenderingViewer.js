import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import '../../Style/Space.css';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import * as types from '../../type';
import MeatBallsMenu from '../../../Common/Icon/MeatBallsMenu';
import { Menu, MenuItem, Popover } from '@mui/material';
import { contentTapMenuStyle } from '../../Style/SpaceStyle';
import SplitViewIcon from '../../../Common/Icon/SplitViewIcon';

const RenderingViewer = props => {
    const { setIsSplitView } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user.data);
    const split_screen = useSelector(state => state.space?.space_option?.split_screen);

    const [isSplitMode, setIsSplitMode] = React.useState(false);
    const [isControl, setIsControl] = React.useState(false);
    const [isContentTabMenu, setIsContentTabMenu] = React.useState(false);
    const [contentTabMenuAnchor, setContentTabMenuAnchor] = React.useState(null);
    const isContentTabMenuOpen = Boolean(contentTabMenuAnchor);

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

    const renderTabTitle = () => {
        const content = space.contents.find(element => element.info.id === space.active_content);

        if (content) {
            return (
                <div
                    className={
                        content.info.id === space.active_content
                            ? 'ContentTab'
                            : 'ContentTab TabDisabled'
                    }
                >
                    {space.controller === currentUser.id ? (
                        <div
                            className={`ContentTabButton ${
                                isContentTabMenu ? 'ContentTabMenuOn' : null
                            }`}
                            onMouseDown={e => {
                                setContentTabMenuAnchor(e.currentTarget);
                            }}
                        >
                            <MeatBallsMenu
                                color={'#E6E6E6'}
                            />
                        </div>
                    ) : (
                        <div style={{ height: '24px' }}></div>
                    )}
                    <Popover
                        open={isContentTabMenuOpen}
                        anchorEl={contentTabMenuAnchor}
                        PaperProps={{
                            sx: contentTapMenuStyle,
                        }}
                        onClose={() => {
                            setContentTabMenuAnchor(null);
                        }}
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'center',
                        }}
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'center',
                        }}
                    >
                        <div
                            className="ContentTabMenuButton"
                            onClick={() => {
                                handleSplitView();
                                setContentTabMenuAnchor(null);
                            }}
                        >
                            <SplitViewIcon />
                            <span className="Body1">Split view</span>
                        </div>
                    </Popover>
                </div>
                // <span className="Body2 ContentTabTitle">
                //     <ContentIcon type={content?.info.type} size={24} />
                //     {types.CONTENT_TITLE(content)}
                // </span>
            );
        }
    };

    const renderViewer = () => {
        let result = [];
        result.push(renderTabTitle());
        return result;
    };

    const handleSplitView = () => {};

    return (
        <div className="RenderingViewer">
            {space.contents && space.contents.length ? (
                <>
                    <div className="Screen1">{renderViewer()}</div>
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
