import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import '../../Style/Space.css';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import * as types from '../../type';
import MeatBallsMenu from '../../../Common/Icon/MeatBallsMenu';
import { Menu, MenuItem, Popover } from '@mui/material';
import { contentTapMenuStyle } from '../../Style/SpaceStyle';
import SplitViewIcon from '../../../Common/Icon/SplitViewIcon';
import Switch from '../../../Common/Icon/Switch';
import EndSplit from '../../../Common/Icon/EndSplit';
import { notifyUpdateSplitContent, notifyRemoveSplitContent } from '../../socket';
import { updateSpaceSplitScreen, removeSpaceSplitScreen } from '../../../../actions';

const RenderingViewer = props => {
    const { onSplitView } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user.data);
    const splitContents = useSelector(state => state.space?.space_option?.split_screen);

    const [isSplitMode, setIsSplitMode] = React.useState(false);
    const [isControl, setIsControl] = React.useState(false);
    const [isContentTabMenu, setIsContentTabMenu] = React.useState(false);
    const [contentTabMenuAnchor, setContentTabMenuAnchor] = React.useState(null);
    const isContentTabMenuOpen = Boolean(contentTabMenuAnchor);

    const renderingViewerRef = React.useRef();
    const screen1Ref = React.useRef();
    const screen2Ref = React.useRef();

    function resizer(e) {
        window.addEventListener('mousemove', mousemove);
        window.addEventListener('mouseup', mouseup);

        let prevX = e.screenX;
        const leftPanel = screen1Ref.current.getBoundingClientRect();

        function mousemove(e) {
            let newX = prevX - e.screenX;
            screen1Ref.current.style.width = leftPanel.width - newX + 'px';
        }

        function mouseup() {
            window.removeEventListener('mousemove', mousemove);
            window.removeEventListener('mouseup', mouseup);

            const renderingViewer = renderingViewerRef.current?.clientWidth;
            const leftWindow = screen1Ref.current?.clientWidth;
            const rightWindow = screen2Ref.current?.clientWidth;
            const leftRatio = leftWindow / renderingViewer;
            const rightRatio = rightWindow / renderingViewer;

            const newContents = [
                { ...splitContents[0], screen_ratio: leftRatio },
                { ...splitContents[1], screen_ratio: rightRatio },
            ];

            notifyUpdateSplitContent(JSON.stringify(newContents));
            dispatch(updateSpaceSplitScreen(newContents));
        }
    }

    React.useEffect(() => {
        if (currentUser.id === space.controller) {
            setIsControl(true);
        } else {
            setIsControl(false);
        }

        if (space.space_option.split_screen) {
            setIsSplitMode(true);
        } else {
            setIsSplitMode(false);
        }
    }, [space]);

    // 스페이스 콘텐츠가 없을때 화면분할 종료 에러처리
    React.useEffect(() => {
        if(!splitContents) return;
        const screen1Content = space.contents.find(
            element => element.info.id === splitContents[0].space_content_id,
        );
        const screen2Content = space.contents.find(
            element => element.info.id === splitContents[1].space_content_id,
        );

        if ((space.contents.length === 0 && isSplitMode) || !screen1Content || !screen2Content) {
            dispatch(removeSpaceSplitScreen());
            notifyRemoveSplitContent();
        }

    }, [space.contents]);

    React.useEffect(() => {
        if (isSplitMode && splitContents) {
            if (screen1Ref.current)
                screen1Ref.current.style.width = splitContents[0].screen_ratio * 100 + '%';
            if (screen2Ref.current)
                screen2Ref.current.style.width = splitContents[1].screen_ratio * 100 + '%';
        } else {
            if (screen1Ref.current) screen1Ref.current.style.width = '100%';
        }
    }, [isSplitMode, splitContents, screen1Ref.current, space.active_content]);

    React.useEffect(() => {
        if (space.controller !== currentUser.id || !splitContents || !isSplitMode) return;
        let contents = splitContents;
        let idx = contents.findIndex(element => element.space_content_id === null);
        if (
            idx === -1 &&
            !contents.find(element => element.space_content_id === space?.active_content)
        ) {
            idx = contents.findIndex(element => element.isActivated);
            contents[idx].isActivated = true;
        } else if (
            idx === -1 &&
            contents.find(element => element.space_content_id === space?.active_content)
        ) {
            let idx1 = contents.findIndex(
                element => element.space_content_id === space?.active_content,
            );
            let idx2 = contents.findIndex(
                element => element.space_content_id !== space?.active_content,
            );
            contents[idx1].isActivated = true;
            contents[idx2].isActivated = false;
        }
        if (
            idx !== -1 &&
            !contents.find(element => element.space_content_id === space?.active_content)
        ) {
            contents[idx].space_content_id = space?.active_content;
            contents[idx].isActivated = true;
        }

        notifyUpdateSplitContent(JSON.stringify(contents));
        dispatch(updateSpaceSplitScreen(contents));
    }, [space?.active_content]);

    const renderTabTitle = content => {
        const splitContent = splitContents?.find(
            element => element.space_content_id === content?.info?.id,
        );
        if (content) {
            return (
                <div
                    className={
                        splitContent?.isActivated || content.info.id === space.active_content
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
                            <button
                                className={
                                    isContentTabMenuOpen ? 'MeatBall MeatBallActivate' : 'MeatBall'
                                }
                            >
                                <MeatBallsMenu color={'#E6E6E6'} />
                            </button>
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
                        {!isSplitMode ? (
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
                        ) : (
                            <div className="ContentTabMenu">
                                <div
                                    className={`ContentTabMenuButton ${
                                        splitContent?.space_content_id === null ? 'Disabled' : ''
                                    }`}
                                    onClick={handleScreenSwitch}
                                >
                                    <Switch />
                                    <span className="Body1">Switch</span>
                                </div>
                                <div className="ContentTabMenuButton" onClick={handleEndSplit}>
                                    <EndSplit />
                                    <span className="Body1">End Split</span>
                                </div>
                            </div>
                        )}
                    </Popover>
                    <span className="Body2 ContentTabTitle">
                        <ContentIcon type={content?.info.type} size={24} />
                        {types.CONTENT_TITLE(content)}
                    </span>
                </div>
            );
        }
    };

    const renderScreen1Viewer = () => {
        let result = [];
        let content = null;
        if (isSplitMode && splitContents && splitContents[0]) {
            content = space.contents.find(
                element => element.info.id === splitContents[0].space_content_id,
            );
            if (splitContents && splitContents[0] && splitContents[0].space_content_id && content) {
                result.push(renderTabTitle(content));
            } else {
                result.push(emptyScreen);
            }
        } else {
            content = space.contents.find(element => element.info.id === space.active_content);
            result.push(renderTabTitle(content));
        }
        return result;
    };

    const renderScreen2Viewer = () => {
        let result = [];
        let content = null;
        if (splitContents && splitContents[1]) {
            content = space.contents.find(
                element => element.info.id === splitContents[1].space_content_id,
            );
            if (content) {
                result.push(renderTabTitle(content));
            } else {
                result.push(emptyScreen);
            }
        }
        return result;
    };

    const emptyScreen = (
        <div className="SelectionScreen">
            <span className="Title3">
                Click this screen, choose the content from contents list or open a new contents.
            </span>
            <img
                alt="temp-screen"
                className="SelectionScreenBackground"
                src="/icon/SelectionBackground.png"
            />
        </div>
    );

    const closeSplitScreen = () => {
        if (splitContents) {
            const leftContent = splitContents[0];
            const rightContent = splitContents[1];

            if (!leftContent.space_content_id || !rightContent.space_content_id) {
                setIsSplitMode(false);
            }
        }
    };

    const handleSplitView = () => {
        setIsSplitMode(true);
        onSplitView();
    };

    const handleScreenSwitch = e => {
        e.stopPropagation();
        const newContents = [{ ...splitContents[1] }, { ...splitContents[0] }];
        notifyUpdateSplitContent(JSON.stringify(newContents));
        dispatch(updateSpaceSplitScreen(newContents));
        setContentTabMenuAnchor(null);
    };

    const handleEndSplit = e => {
        if (e) e.stopPropagation();
        notifyRemoveSplitContent();
        setContentTabMenuAnchor(null);
        setIsSplitMode(false);
    };

    return (
        <div className="RenderingViewer" ref={renderingViewerRef}>
            {space.contents && space.contents.length ? (
                <>
                    <div className="Screen1" ref={screen1Ref}>
                        {renderScreen1Viewer()}
                    </div>
                    {isSplitMode && (
                        <>
                            <div className="Screen2" ref={screen2Ref}>
                                <div
                                    className={
                                        isControl
                                            ? 'ResizePanel ResizePanelActivation'
                                            : 'ResizePanel'
                                    }
                                    onMouseDown={space.controller === currentUser.id && resizer}
                                >
                                    {isControl && <div className="sash"></div>}
                                </div>
                                <div className='ContentFrame'>
                                {renderScreen2Viewer()}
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
