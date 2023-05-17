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
import {
    notifyUpdateSplitContent,
    notifyRemoveSplitContent,
    notifyActivateContent,
} from '../../socket';
import {
    updateSpaceSplitScreen,
    removeSpaceSplitScreen,
    setSpaceActivatedContent,
} from '../../../../actions';
import ImageViewer from './ImageViewer';
import CamViewer from './CamViewer';
import BundleViewer from './BundleViewer';
import PDFViewer from './PDFViewer';
import VideoViewer from './VideoViewer/VideoViewer';

const RenderingViewer = props => {
    const {
        onSplitView,
        isQuickCapture,
        setIsQuickCapture,
        isNoteCapture,
        isVideoChapterOpen,
        setIsVideoChapterOpen,
        handleOpenShareVideoSteam,
    } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user.data);
    const splitContents = useSelector(state => state.space?.space_option?.split_screen);

    const [viewerList, setViewerList] = React.useState({});

    const [isSplitMode, setIsSplitMode] = React.useState(false);
    const [isControl, setIsControl] = React.useState(false);
    const [isContentTabMenu, setIsContentTabMenu] = React.useState(false);
    const [contentTabMenuAnchor, setContentTabMenuAnchor] = React.useState(null);
    const isContentTabMenuOpen = Boolean(contentTabMenuAnchor);

    const renderingViewerRef = React.useRef();
    const screen1Ref = React.useRef();
    const screen2Ref = React.useRef();
    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });

    const [closeContentId, setCloseCotnentId] = React.useState();

    function resizer(e) {
        window.addEventListener('mousemove', mousemove);
        window.addEventListener('mouseup', mouseup);
        window.addEventListener('touchmove', mousemove);
        window.addEventListener('touchend', mouseup);

        let prevX = e.screenX;
        if (e.type === 'touchstart') {
            prevX = e.touches[0].screenX;
        }
        const leftPanel = screen1Ref.current.getBoundingClientRect();

        function mousemove(e) {
            let newX = prevX - e.screenX;
            if (e.type === 'touchmove') {
                newX = prevX - e.touches[0].screenX;
            }
            screen1Ref.current.style.width = leftPanel.width - newX + 'px';
        }

        function mouseup() {
            window.removeEventListener('mousemove', mousemove);
            window.removeEventListener('mouseup', mouseup);
            window.removeEventListener('touchmove', mousemove);
            window.removeEventListener('touchend', mouseup);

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

    const isClosingSplitScreen = React.useRef(false);

    React.useEffect(() => {
        renderContents();
    }, [space, space.contents]);

    // 스페이스 콘텐츠가 없을때 화면분할 종료 에러처리
    React.useEffect(() => {
        if (!splitContents) return;
        const screen1Content = space.contents.find(
            element => element.info.id === splitContents[0].space_content_id,
        );
        const screen2Content = space.contents.find(
            element => element.info.id === splitContents[1].space_content_id,
        );

        if ((space.contents.length === 0 && isSplitMode) || !screen1Content || !screen2Content) {
            isClosingSplitScreen.current = true;
            if (screen1Content) {
                notifyActivateContent(screen1Content.info.id);
            }
            if (screen2Content) {
                notifyActivateContent(screen2Content.info.id);
            }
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
        if (isClosingSplitScreen.current) {
            isClosingSplitScreen.current = false;
            return;
        }

        let contents = splitContents;
        let idx = contents.findIndex(
            element => element.space_content_id === null || element.space_content_id === undefined,
        );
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
                                e.stopPropagation();
                                setCloseCotnentId(content.info.id);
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
                        onClose={(e) => {
                            e.stopPropagation();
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
                                <div
                                    className="ContentTabMenuButton"
                                    onClick={e => {
                                        if (e) e.stopPropagation();
                                        handleEndSplit(e);
                                    }}
                                >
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
            if (!viewerList || !viewerList[content.info.id])
                return;
            if (splitContents && splitContents[0] && splitContents[0].space_content_id && content) {
                result.push(renderTabTitle(content));
                result.push(viewerList[content.info.id][0]);
            } else {
                result.push(emptyScreen);
            }
        } else {
            content = space.contents.find(element => element.info.id === space.active_content);
            if (
                !content ||
                !viewerList ||
                !viewerList[content.info.id]
            )
                return;
            result.push(renderTabTitle(content));
            result.push(viewerList[content.info.id][0]);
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
            if (
                content &&
                splitContents[1].space_content_id !== undefined &&
                splitContents[1].space_content_id !== null
            ) {
                if (
                    !viewerList ||
                    !viewerList[content.info.id]
                )
                    return;
                result.push(renderTabTitle(content));
                result.push(viewerList[content.info.id][0]);
            } else {
                result.push(emptyScreen);
            }
        }
        return result;
    };

    const renderContents = () => {
        if (!space) return;
        if (!space.contents) return;
        const viewers = {}
        for (let i = 0; i < space.contents.length; i++) {
            if (!space.contents[i] || !space.contents[i].info || !space.contents[i].info.type)
                return;
            if (
                space.contents[i].info.type === types.IMAGE_TOOL ||
                space.contents[i].info.type === types.QUICK_CAPTURE_TOOL
            ) {
                viewers[space.contents[i].info.id] = [
                    <div
                        className={
                            space.contents[i].info.id === space.active_content
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <ImageViewer
                            content={space.contents[i]}
                            isControl={space.controller === currentUser.id}
                            isQuickCapture={isQuickCapture}
                            setIsQuickCapture={setIsQuickCapture}
                            isNoteCapture={isNoteCapture}
                            currentUserID={currentUser.id}
                            setNotificationStatus={setNotificationStatus}
                            notificationStatus={notificationStatus}
                            isActivated={space.contents[i].info.id === space.active_content}
                            style={{ flex: 1 }}
                            splitScreenId={null}
                        />
                    </div>,
                ];
            }
            if (space.contents[i].info.type === types.PDF_TOOL) {
                viewers[space.contents[i].info.id] = [
                    <div
                        className={
                            space.contents[i].info.id === space.active_content
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <PDFViewer
                            content={space.contents[i]}
                            isControl={space.controller === currentUser.id}
                            isQuickCapture={isQuickCapture}
                            setIsQuickCapture={setIsQuickCapture}
                            isNoteCapture={isNoteCapture}
                            currentUserID={currentUser.id}
                            setNotificationStatus={setNotificationStatus}
                            notificationStatus={notificationStatus}
                            isActivated={space.contents[i].info.id === space.active_content}
                            style={{ flex: 1 }}
                            splitScreenId={null}
                        />
                    </div>,
                ];
            }

            if (space.contents[i].info.type === types.VIDEO_TOOL) {
                viewers[space.contents[i].info.id] = [
                    <div
                        className={
                            space.contents[i].info.id === space.active_content
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                    >
                        <VideoViewer
                            content={space.contents[i]}
                            isControl={space.controller === currentUser.id}
                            isChapterOpen={isVideoChapterOpen}
                            onClickChapterButton={() => setIsVideoChapterOpen(false)}
                            isQuickCapture={isQuickCapture}
                            isNoteCapture={isNoteCapture}
                            setIsQuickCapture={setIsQuickCapture}
                            currentUserID={currentUser.id}
                            setNotificationStatus={setNotificationStatus}
                            notificationStatus={notificationStatus}
                        />
                    </div>,
                ];
            }

            if (space.contents[i].info.type === types.BUNDLE_TOOL) {
                viewers[space.contents[i].info.id] = [
                    <div
                        className={
                            space.contents[i].info.id === space.active_content
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                    >
                        <BundleViewer
                            content={space.contents[i]}
                            isControl={space.controller === currentUser.id}
                            spaceID={space.info.id}
                            isActivated={space.contents[i].info.id === space.active_content}
                        />
                    </div>,
                ];
            }
            if (
                space.contents[i].info.type === types.AR_CAM_TOOL ||
                space.contents[i].info.type === types.MODEL_TOOL ||
                space.contents[i].info.type === types.SCREEN_SHARE_TOOL
            ) {
                viewers[space.contents[i].info.id] = [
                    <div
                        className={
                            space.contents[i].info.id === space.active_content
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                    >
                        <CamViewer
                            content={space.contents[i]}
                            isControl={space.controller === currentUser.id}
                            spaceID={space.info.id}
                            isActivated={space.contents[i].info.id === space.active_content}
                            onOpenShareVideoSteam={handleOpenShareVideoSteam}
                            isQuickCapture={isQuickCapture}
                            setIsQuickCapture={setIsQuickCapture}
                            isNoteCapture={isNoteCapture}
                            currentUserID={currentUser.id}
                            setNotificationStatus={setNotificationStatus}
                            notificationStatus={notificationStatus}
                        />
                    </div>,
                ];
            }
        }
        setViewerList(viewers)
    };

    const renderContent = (content, splitScreenId) => {
        let result = [];

        if (!content || !content.info || !content.info.type) return;

        if (
            content.info.type === types.IMAGE_TOOL ||
            content.info.type === types.QUICK_CAPTURE_TOOL
        ) {
            result.push(
                <div
                    className={
                        content.info.id === space.active_content ? 'ContentOn' : 'ContentOff'
                    }
                    key={content.info.id}
                    style={{ width: '100%', height: '100%' }}
                >
                    <ImageViewer
                        content={content}
                        isControl={space.controller === currentUser.id}
                        isQuickCapture={isQuickCapture}
                        setIsQuickCapture={setIsQuickCapture}
                        isNoteCapture={isNoteCapture}
                        currentUserID={currentUser.id}
                        setNotificationStatus={setNotificationStatus}
                        notificationStatus={notificationStatus}
                        isActivated={content.info.id === space.active_content}
                        style={{ flex: 1 }}
                        splitScreenId={splitScreenId}
                    />
                </div>,
            );
        }

        if (content.info.type === types.PDF_TOOL) {
            result.push(
                <div
                    className={
                        content.info.id === space.active_content ? 'ContentOn' : 'ContentOff'
                    }
                    key={content.id}
                    style={{ width: '100%', height: '100%' }}
                >
                    <PDFViewer
                        content={content}
                        isControl={space.controller === currentUser.id}
                        isQuickCapture={isQuickCapture}
                        setIsQuickCapture={setIsQuickCapture}
                        isNoteCapture={isNoteCapture}
                        currentUserID={currentUser.id}
                        setNotificationStatus={setNotificationStatus}
                        notificationStatus={notificationStatus}
                        isActivated={content.info.id === space.active_content}
                        style={{ flex: 1 }}
                        splitScreenId={splitScreenId}
                    />
                </div>,
            );
        }

        if (content.info.type === types.VIDEO_TOOL) {
            result.push(
                <div
                    className={
                        content.info.id === space.active_content ? 'ContentOn' : 'ContentOff'
                    }
                    key={content.id}
                    style={{ width: '100%', height: '100%' }}
                >
                    <VideoViewer
                        content={content}
                        isControl={space.controller === currentUser.id}
                        isChapterOpen={isVideoChapterOpen}
                        onClickChapterButton={() => setIsVideoChapterOpen(false)}
                        isQuickCapture={isQuickCapture}
                        isNoteCapture={isNoteCapture}
                        setIsQuickCapture={setIsQuickCapture}
                        currentUserID={currentUser.id}
                        setNotificationStatus={setNotificationStatus}
                        notificationStatus={notificationStatus}
                    />
                </div>,
            );
        }

        if (content.info.type === types.BUNDLE_TOOL) {
            result.push(
                <div
                    className={
                        content.info.id === space.active_content ? 'ContentOn' : 'ContentOff'
                    }
                    key={content.id}
                    style={{ width: '100%', height: '100%' }}
                >
                    <BundleViewer
                        content={content}
                        isControl={space.controller === currentUser.id}
                        spaceID={space.info.id}
                        isActivated={content.info.id === space.active_content}
                    />
                </div>,
            );
        }

        if (
            content.info.type === types.AR_CAM_TOOL ||
            content.info.type === types.MODEL_TOOL ||
            content.info.type === types.SCREEN_SHARE_TOOL
        ) {
            result.push(
                <div
                    className={
                        content.info.id === space.active_content ? 'ContentOn' : 'ContentOff'
                    }
                    key={content.id}
                    style={{ width: '100%', height: '100%' }}
                >
                    <CamViewer
                        content={content}
                        isControl={space.controller === currentUser.id}
                        spaceID={space.info.id}
                        isActivated={content.info.id === space.active_content}
                        onOpenShareVideoSteam={handleOpenShareVideoSteam}
                        isQuickCapture={isQuickCapture}
                        setIsQuickCapture={setIsQuickCapture}
                        isNoteCapture={isNoteCapture}
                        currentUserID={currentUser.id}
                        setNotificationStatus={setNotificationStatus}
                        notificationStatus={notificationStatus}
                    />
                </div>,
            );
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

    const handleEndSplit = (e) => {
        const splitContentId = splitContents.find(
            element => element.space_content_id !== closeContentId,
        )?.space_content_id;
        notifyRemoveSplitContent();
        dispatch(removeSpaceSplitScreen());
        setContentTabMenuAnchor(null);
        setIsSplitMode(false);
        if (splitContentId) {
            const content = space.contents.find(element => element.info.id === splitContentId);
            notifyActivateContent(content.info.id);
            dispatch(setSpaceActivatedContent(content));
        }
        setCloseCotnentId(null)
    };

    const handleActiaveContent = contentId => {
        if (space.active_content === contentId || space.controller !== currentUser.id) return;

        const content = space.contents.find(element => element.info.id === contentId);
        notifyActivateContent(contentId);
        dispatch(setSpaceActivatedContent(content));
    };

    return (
        <div className="RenderingViewer" ref={renderingViewerRef}>
            {space.contents && space.contents.length ? (
                <>
                    <div
                        className="Screen1"
                        ref={screen1Ref}
                        onClick={() => {
                            if (splitContents && splitContents[0])
                                handleActiaveContent(splitContents[0].space_content_id);
                        }}
                        onTouchStart={() => {
                            if (splitContents && splitContents[0])
                                handleActiaveContent(splitContents[0].space_content_id);
                        }}
                    >
                        {isSplitMode &&
                        screen1Ref &&
                        screen1Ref.current &&
                        viewerList &&
                        
                        Object.keys(viewerList).length ? (
                            <div className="ContentFrame">{renderScreen1Viewer()}</div>
                        ) : (
                            <div className="ContentFrame">{renderScreen1Viewer()}</div>
                        )}
                    </div>
                    {isSplitMode && (
                        <>
                            <div
                                className="Screen2"
                                ref={screen2Ref}
                                onClick={() => {
                                    if (splitContents && splitContents[1])
                                        handleActiaveContent(splitContents[1].space_content_id);
                                }}
                                onTouchStart={() => {
                                    if (splitContents && splitContents[1])
                                        handleActiaveContent(splitContents[1].space_content_id);
                                }}
                            >
                                <div
                                    className={
                                        isControl
                                            ? 'ResizePanel ResizePanelActivation'
                                            : 'ResizePanel'
                                    }
                                    onClick={e => {
                                        e.stopPropagation();
                                    }}
                                    onMouseDown={
                                        space.controller === currentUser.id ? resizer : undefined
                                    }
                                    onTouchStart={
                                        space.controller === currentUser.id ? resizer : undefined
                                    }
                                >
                                    {isControl && <div className="sash"></div>}
                                </div>
                                {screen2Ref &&
                                screen2Ref.current &&
                                viewerList &&
                                Object.keys(viewerList).length ? (
                                    <div className="ContentFrame">{renderScreen2Viewer()}</div>
                                ) : (
                                    emptyScreen
                                )}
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
