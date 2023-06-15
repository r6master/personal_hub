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
    updateSpaceSplitScreenRatio,
    updateSpaceSplitScreenContent,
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
        isQuickCapture,
        setIsQuickCapture,
        isNoteCapture,
        isVideoChapterOpen,
        setIsVideoChapterOpen,
        handleOpenShareVideoSteam,
        notificationStatus,
        setNotificationStatus,
        setIsSplitView,
        isNoteViewOpen,
        isContentList,
        isChat
    } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user.data);
    const splitContents = useSelector(state => state.space?.space_option?.split_screen);

    const [isSplitModeLocal, setSplitModeLocal] = React.useState(false);
    const [isControl, setIsControl] = React.useState(false);
    const [contentTabMenuAnchor, setContentTabMenuAnchor] = React.useState(null);
    const [timeUpdateSplitScreen, setTimeUpdateSplitScreen] = React.useState();
    const isContentTabMenuOpen = Boolean(contentTabMenuAnchor);

    const renderingViewerRef = React.useRef();
    const screen1Ref = React.useRef();
    const screen2Ref = React.useRef();
    const singleRef = React.useRef();
    const contentsLength = React.useRef();
    const localActiveWindow = React.useRef();
    const localActiveContent = React.useRef();
    const localCloseContent = React.useRef();

    React.useEffect(()=> {
        console.log('ischat',isChat,'isContentList',isContentList)
    },[isChat,isContentList])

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

            const renderingViewer = renderingViewerRef.current?.clientWidth;
            if ((leftPanel.width - newX) / renderingViewer <= 0.8)
                screen1Ref.current.style.width =
                    ((leftPanel.width - newX) / renderingViewer) * 100 + '%';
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
                { ...splitContents.content[0], screen_ratio: leftRatio },
                { ...splitContents.content[1], screen_ratio: rightRatio },
            ];
            notifyUpdateSplitContent(JSON.stringify(newContents));

            const splitScreen = newContents;
            let ratio = {};
            let content = [];

            for (let item of splitScreen) {
                content.push({
                    space_content_id: item.space_content_id,
                    isActivated: item.isActivated,
                });
                ratio[item.space_content_id] = item.screen_ratio;
            }

            dispatch(updateSpaceSplitScreenRatio(ratio));
            dispatch(updateSpaceSplitScreenContent(content));
        }
    }

    React.useEffect(() => {
        if (!space.active_content) return;
        applyActiveContentChange(space.active_content);
        if (splitContents) {
            const idx = splitContents.content.findIndex(
                element => element.space_content_id === space.active_content,
            );

            if (idx === -1) {
                let newContents = [
                    {
                        ...splitContents.content[0],
                        screen_ratio:
                            splitContents.ratio[splitContents.content[0].space_content_id],
                    },
                    {
                        ...splitContents.content[1],
                        screen_ratio:
                            splitContents.ratio[splitContents.content[1].space_content_id],
                    },
                ];

                if (localActiveWindow.current === 'Screen1') {
                    newContents[0].space_content_id = space.active_content;
                }

                if (localActiveWindow.current === 'Screen2') {
                    newContents[1].space_content_id = space.active_content;
                }

                if (space.controller === currentUser.id) {
                    notifyUpdateSplitContent(JSON.stringify(newContents));

                    const splitScreen = newContents;
                    let ratio = {};
                    let content = [];

                    for (let item of splitScreen) {
                        content.push({
                            space_content_id: item.space_content_id,
                            isActivated: item.isActivated,
                        });
                        ratio[item.space_content_id] = item.screen_ratio;
                    }

                    dispatch(updateSpaceSplitScreenRatio(ratio));
                    dispatch(updateSpaceSplitScreenContent(content));
                }
            }
        }
    }, [space.active_content]);

    React.useEffect(() => {
        setSplitModeLocal(false);
        if (!splitContents) {
            setIsSplitView(false);
        }
        applySplitStatusChange(splitContents?.content);
    }, [splitContents,isChat,isContentList]);


    React.useEffect(() => {
        console.log('STATE: space && space.controller');
        if (currentUser.id === space.controller) {
            setIsControl(true);
        } else {
            setIsControl(false);
        }
    }, [space && space.controller]);

    const renderTabTitle = content => {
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
                            className={`ContentTabButton`}
                            onMouseDown={e => {
                                e.stopPropagation();
                                localCloseContent.current = content.info.id;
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
                        onClose={e => {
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
                        {!isSplitModeLocal ? (
                            <div
                                className="ContentTabMenuButton"
                                onClick={() => {
                                    handleSplitScreen(true);
                                    setContentTabMenuAnchor(null);
                                }}
                            >
                                <SplitViewIcon />
                                <span className="Body1">Split view</span>
                            </div>
                        ) : (
                            <div className="ContentTabMenu">
                                <div
                                    className={`ContentTabMenuButton`}
                                    onClick={handleScreenSwitch}
                                >
                                    <Switch />
                                    <span className="Body1">Switch</span>
                                </div>
                                <div
                                    className="ContentTabMenuButton"
                                    onClick={e => {
                                        if (e) e.stopPropagation();
                                        handleSplitScreen(false);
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
                        <label>{types.CONTENT_TITLE(content)}</label>
                    </span>
                </div>
            );
        }
    };

    const getTargetScreenSize = contentId => {
        let size = {};

        try {
            const screenRatio = splitContents?.ratio[contentId];
            let width, height;

            if (renderingViewerRef.current && screenRatio) {
                width = renderingViewerRef.current.clientWidth * screenRatio;
                height = renderingViewerRef.current.clientHeight;
            } else {
                width = renderingViewerRef.current.clientWidth;
                height = renderingViewerRef.current.clientHeight;
            }

            size = {};
            size.width = width;
            size.height = height;
        } catch (error) {
            console.log(error.message);

            size.width = document.body.clientWidth;
            size.height = document.body.clientHeight;
        }

        return size;
    };

    const renderContents = () => {
        if (!space) return;
        if (!space.contents) return;
        contentsLength.current = 0;
        const result = [];
        for (let i = 0; i < space.contents.length; i++) {
            if (!space.contents[i] || !space.contents[i].info || !space.contents[i].info.type)
                return;
            if (
                space.contents[i].info.type === types.IMAGE_TOOL ||
                space.contents[i].info.type === types.QUICK_CAPTURE_TOOL
            ) {
                result.push(
                    <div
                        id={`${space.contents[i].info.type}_${space.contents[i].info.id}`}
                        className={
                            isSplitModeLocal ||
                            (!isSplitModeLocal &&
                                space.contents[i].info.id === space.active_content)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                let window = 'SingleScreen';
                                const idx = splitContents?.content.findIndex(
                                    element =>
                                        element.space_content_id === space.contents[i].info.id,
                                );
                                if (idx === 0) {
                                    window = 'Screen1';
                                }
                                if (idx === 1) {
                                    window = 'Screen2';
                                }
                                if(space.active_content === space.contents[i].info.id) return;
                                handleActiaveContent(space.contents[i].info.id, window);
                            }}
                            onTouchStart={() => {
                                let window = 'SingleScreen';
                                const idx = splitContents?.content.findIndex(
                                    element =>
                                        element.space_content_id === space.contents[i].info.id,
                                );
                                if (idx === 0) {
                                    window = 'Screen1';
                                }
                                if (idx === 1) {
                                    window = 'Screen2';
                                }
                                if(space.active_content === space.contents[i].info.id) return;
                                handleActiaveContent(space.contents[i].info.id, window);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
                            <ImageViewer
                                content={space.contents[i]}
                                isControl={space.controller === currentUser.id}
                                isQuickCapture={isQuickCapture}
                                setIsQuickCapture={setIsQuickCapture}
                                isNoteCapture={isNoteCapture}
                                isContentList={isContentList}
                                isChat={isChat}
                                currentUserID={currentUser.id}
                                setNotificationStatus={setNotificationStatus}
                                notificationStatus={notificationStatus}
                                isActivated={space.contents[i].info.id === space.active_content}
                                style={{ flex: 1 }}
                                isSplitMode={isSplitModeLocal}
                                getTargetScreenSize={() =>
                                    getTargetScreenSize(space.contents[i].info.id)
                                }
                                timeUpdateSplitScreen = {timeUpdateSplitScreen}
                            />
                        </div>
                    </div>,
                );
            }
            if (space.contents[i].info.type === types.PDF_TOOL) {
                result.push(
                    <div
                        id={`${space.contents[i].info.type}_${space.contents[i].info.id}`}
                        className={
                            isSplitModeLocal ||
                            (!isSplitModeLocal &&
                                space.contents[i].info.id === space.active_content)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                let window = 'SingleScreen';
                                const idx = splitContents?.content.findIndex(
                                    element =>
                                        element.space_content_id === space.contents[i].info.id,
                                );
                                if (idx === 0) {
                                    window = 'Screen1';
                                }
                                if (idx === 1) {
                                    window = 'Screen2';
                                }
                                if(space.active_content === space.contents[i].info.id) return;
                                handleActiaveContent(space.contents[i].info.id, window);
                            }}
                            onTouchStart={() => {
                                let window = 'SingleScreen';
                                const idx = splitContents?.content.findIndex(
                                    element =>
                                        element.space_content_id === space.contents[i].info.id,
                                );
                                if (idx === 0) {
                                    window = 'Screen1';
                                }
                                if (idx === 1) {
                                    window = 'Screen2';
                                }
                                if(space.active_content === space.contents[i].info.id) return;
                                handleActiaveContent(space.contents[i].info.id, window);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
                            <PDFViewer
                                content={space.contents[i]}
                                isControl={space.controller === currentUser.id}
                                isQuickCapture={isQuickCapture}
                                setIsQuickCapture={setIsQuickCapture}
                                isNoteCapture={isNoteCapture}
                                isContentList={isContentList}
                                isChat={isChat}
                                currentUserID={currentUser.id}
                                setNotificationStatus={setNotificationStatus}
                                notificationStatus={notificationStatus}
                                isActivated={space.contents[i].info.id === space.active_content}
                                style={{ flex: 1 }}
                                isSplitMode={isSplitModeLocal}
                                getTargetParentScreenSize={getTargetScreenSize}
                                timeUpdateSplitScreen = {timeUpdateSplitScreen}
                            />
                        </div>
                    </div>,
                );
            }

            if (space.contents[i].info.type === types.VIDEO_TOOL) {
                result.push(
                    <div
                        id={`${space.contents[i].info.type}_${space.contents[i].info.id}`}
                        className={
                            isSplitModeLocal ||
                            (!isSplitModeLocal &&
                                space.contents[i].info.id === space.active_content)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                let window = 'SingleScreen';
                                const idx = splitContents?.content.findIndex(
                                    element =>
                                        element.space_content_id === space.contents[i].info.id,
                                );
                                if (idx === 0) {
                                    window = 'Screen1';
                                }
                                if (idx === 1) {
                                    window = 'Screen2';
                                }
                                if(space.active_content === space.contents[i].info.id) return;
                                handleActiaveContent(space.contents[i].info.id, window);
                            }}
                            onTouchStart={() => {
                                let window = 'SingleScreen';
                                const idx = splitContents?.content.findIndex(
                                    element =>
                                        element.space_content_id === space.contents[i].info.id,
                                );
                                if (idx === 0) {
                                    window = 'Screen1';
                                }
                                if (idx === 1) {
                                    window = 'Screen2';
                                }
                                if(space.active_content === space.contents[i].info.id) return;
                                handleActiaveContent(space.contents[i].info.id, window);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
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
                                isSplitMode={isSplitModeLocal}
                            />
                        </div>
                    </div>,
                );
            }

            if (space.contents[i].info.type === types.BUNDLE_TOOL) {
                result.push(
                    <div
                        id={`${space.contents[i].info.type}_${space.contents[i].info.id}`}
                        className={
                            isSplitModeLocal ||
                            (!isSplitModeLocal &&
                                space.contents[i].info.id === space.active_content)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                let window = 'SingleScreen';
                                const idx = splitContents?.content.findIndex(
                                    element =>
                                        element.space_content_id === space.contents[i].info.id,
                                );
                                if (idx === 0) {
                                    window = 'Screen1';
                                }
                                if (idx === 1) {
                                    window = 'Screen2';
                                }
                                handleActiaveContent(space.contents[i].info.id, window);
                            }}
                            onTouchStart={() => {
                                let window = 'SingleScreen';
                                const idx = splitContents?.content.findIndex(
                                    element =>
                                        element.space_content_id === space.contents[i].info.id,
                                );
                                if (idx === 0) {
                                    window = 'Screen1';
                                }
                                if (idx === 1) {
                                    window = 'Screen2';
                                }
                                handleActiaveContent(space.contents[i].info.id, window);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
                            <BundleViewer
                                content={space.contents[i]}
                                isControl={space.controller === currentUser.id}
                                spaceID={space.info.id}
                                isActivated={space.contents[i].info.id === space.active_content}
                                isSplitMode={isSplitModeLocal}
                            />
                        </div>
                    </div>,
                );
            }
            if (
                space.contents[i].info.type === types.AR_CAM_TOOL ||
                space.contents[i].info.type === types.MODEL_TOOL ||
                space.contents[i].info.type === types.SCREEN_SHARE_TOOL
            ) {
                result.push(
                    <div
                        id={`${space.contents[i].info.type}_${space.contents[i].info.id}`}
                        className={
                            isSplitModeLocal ||
                            (!isSplitModeLocal &&
                                space.contents[i].info.id === space.active_content)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                let window = 'SingleScreen';
                                const idx = splitContents?.content.findIndex(
                                    element =>
                                        element.space_content_id === space.contents[i].info.id,
                                );
                                if (idx === 0) {
                                    window = 'Screen1';
                                }
                                if (idx === 1) {
                                    window = 'Screen2';
                                }

                                handleActiaveContent(space.contents[i].info.id, window);
                            }}
                            onTouchStart={() => {
                                let window = 'SingleScreen';
                                const idx = splitContents?.content.findIndex(
                                    element =>
                                        element.space_content_id === space.contents[i].info.id,
                                );
                                if (idx === 0) {
                                    window = 'Screen1';
                                }
                                if (idx === 1) {
                                    window = 'Screen2';
                                }
                                handleActiaveContent(space.contents[i].info.id, window);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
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
                                isSplitMode={isSplitModeLocal}
                            />
                        </div>
                    </div>,
                );
            }
        }
        contentsLength.current = result.length;
        return result;
    };

    const checkDomHasChild = (dom, key, value) => {
        let childDOM;

        try {
            //find matched child DOM
            for (const child of dom.children) {
                if (child[key] == value) {
                    childDOM = child;
                }
            }
        } catch (error) {
            console.log(error.message);
        }

        return childDOM;
    };

    const applyBlankScreen = () => {
        try {
            let blankDOM1 = checkDomHasChild(screen1Ref.current, 'className', 'SelectionScreen');
            let blankDOM2 = checkDomHasChild(screen2Ref.current, 'className', 'SelectionScreen');
            let hasScreen1Child = false;
            let hasScreen2Child = false;

            //find empty child screen
            for (let i = 0; i < space.contents.length; i++) {
                const content = space.contents[i];
                const targetID = `${content.info.type}_${content.info.id}`;

                //check target window has child content
                if (checkDomHasChild(screen1Ref.current, 'id', targetID)) {
                    hasScreen1Child = true;
                }
                if (checkDomHasChild(screen2Ref.current, 'id', targetID)) {
                    hasScreen2Child = true;
                }
            }

            if (hasScreen1Child) {
                blankDOM1.style.display = 'none';
            } else {
                blankDOM1.style.display = 'flex';
            }

            if (hasScreen2Child) {
                blankDOM2.style.display = 'none';
            } else {
                blankDOM2.style.display = 'flex';
            }
        } catch (error) {
            console.log(error.message);
        }
    };

    const applyActiveContentChange = activeContent => {
        console.log(`active content, applying change -> ${activeContent}`);

        //update local variable
        if (space.active_content) {
            localActiveContent.current = space.active_content;
        } else {
            localActiveContent.current = null;
        }
    };

    const applySplitStatusChange = splitInfo => {
        try {
            let isSplit = false;

            if (splitInfo) {
                isSplit = true;
                console.log(
                    `split status updated, applying change -> ${JSON.stringify(splitInfo)}`,
                );

                for (let i = 0; i < splitInfo.length; i++) {
                    const contentInfo = splitInfo[i];
                    if (contentInfo.isActivated && contentInfo.space_content_id) {
                        localActiveContent.current = contentInfo.space_content_id;
                    }

                    //swap content to target window
                    if (contentInfo.space_content_id) {
                        sendTargetContentToWindow(contentInfo.space_content_id, `Screen${i + 1}`);
                    }
                }

                applyBlankScreen();
            } else {
                //move contents to singleview window
                clearSplitWindow();
            }

            //set active window
            applyActiveWindow(isSplit);

            //FIXME: setSplitModeLocal 이부분이 왜 React.useState 쓰였는지 모르겠음
            setSplitModeLocal(isSplit);
            setTimeUpdateSplitScreen(new Date())
            console.log(`split screen DOM applied : ${isSplit}`);
        } catch (error) {
            console.log(error.message);
        }
    };

    const handleSplitScreen = isSplit => {
        // splitview의 상태값만 변경
        try {
            if (isSplit) {
                //make split info
                const content = space.contents.find(
                    element => element.info.id === space.active_content,
                );
                const splitInfo = [
                    { space_content_id: content.info.id, screen_ratio: 0.5, isActivated: true },
                    { space_content_id: null, screen_ratio: 0.5, isActivated: false },
                ];

                // update state and propagate
                if (space.controller === currentUser.id) {
                    notifyUpdateSplitContent(JSON.stringify(splitInfo));

                    const splitScreen = splitInfo;
                    let ratio = {};
                    let content = [];

                    for (let item of splitScreen) {
                        content.push({
                            space_content_id: item.space_content_id,
                            isActivated: item.isActivated,
                        });
                        ratio[item.space_content_id] = item.screen_ratio;
                    }

                    dispatch(updateSpaceSplitScreenRatio(ratio));
                    dispatch(updateSpaceSplitScreenContent(content));
                }

                console.log(`split screen initiated: ${JSON.stringify(splitInfo)}`);
            } else {
                // update state and propagate
                notifyRemoveSplitContent();
                setContentTabMenuAnchor(null);
                if (localCloseContent.current) {
                    disableCurrentActiveContent(localCloseContent.current);
                    console.log(`CLOSING: ${localCloseContent.current}`);
                    localCloseContent.current = null;
                }
                dispatch(removeSpaceSplitScreen());
                console.log(`split screen closed`);
            }
        } catch (error) {
            console.log(error.message);
        }
    };

    const disableCurrentActiveContent = contentID => {
        try {
            let newActiveContentID;
            let newActiveContent;

            //find alternative active content
            const otherContent = space.space_option.split_screen.content.find(
                content => content.space_content_id && content.space_content_id != contentID,
            );
            if (otherContent) {
                //set second screen as new active content
                newActiveContentID = otherContent.space_content_id;
                newActiveContent = space.contents.find(
                    element => element.info.id === newActiveContentID,
                );
            } else {
                //set last content as new active content
                newActiveContent = space.contents[space.contents.length - 1];
                newActiveContentID = newActiveContent.info.id;
            }

            if (space.active_content != newActiveContentID) {
                notifyActivateContent(newActiveContentID);
                dispatch(setSpaceActivatedContent(newActiveContent));
            }
        } catch (error) {
            console.log(error.message);
        }
    };

    const setActiveWindow = targetScreen => {
        localActiveWindow.current = targetScreen;
    };

    const applyActiveWindow = isSplitMode => {
        try {
            if (isSplitMode) {
                if (space.space_option && space.space_option.split_screen) {
                    //find and register active window
                    if (space.space_option.split_screen.content[1].isActivated) {
                        setActiveWindow('Screen2');
                    } else {
                        setActiveWindow('Screen1');
                    }

                    //apply DOM
                    if (screen1Ref.current) {
                        screen1Ref.current.style.display = 'flex';
                        screen1Ref.current.style.width =
                            splitContents.ratio[splitContents.content[0].space_content_id] *
                                100 +
                            '%';
                    }

                    if (screen2Ref.current) {
                        screen2Ref.current.style.display = 'flex';
                        screen2Ref.current.style.width =
                            splitContents.ratio[splitContents.content[1].space_content_id] *
                                100 +
                            '%';
                    }
                }
            } else {
                //register active window
                setActiveWindow('SingleScreen');

                //apply DOM
                if (screen1Ref.current) screen1Ref.current.style.display = 'none';
                if (screen2Ref.current) screen2Ref.current.style.display = 'none';
            }
        } catch (error) {
            console.log(error.message);
        }
    };

    const whereIsContent = contentID => {
        //get target content
        const content = space.contents.find(element => element.info.id === contentID);
        const targetID = `${content.info.type}_${content.info.id}`;
        let location;

        if (checkDomHasChild(screen1Ref.current, 'id', targetID)) {
            location = 'Screen1';
        } else if (checkDomHasChild(screen2Ref.current, 'id', targetID)) {
            location = 'Screen2';
        } else if (checkDomHasChild(singleRef.current, 'id', targetID)) {
            location = 'SingleScreen';
        }

        console.log(`find content in ${location}`);

        return location;
    };

    const sendTargetContentToWindow = (contentID, destination) => {
        try {
            //find source dom
            const from = whereIsContent(contentID);

            if (from != destination) {
                if (from != destination) {
                    //prepare target content info
                    const content = space.contents.find(element => element.info.id === contentID);
                    let contentDOM = null;
                    const targetID = `${content.info.type}_${content.info.id}`;
                    let singleDOM = singleRef.current;
                    let sourceDOM = document.getElementById(from);
                    let targetDOM = document.getElementById(destination);

                    //find proper content DOM
                    contentDOM = checkDomHasChild(sourceDOM, 'id', targetID);

                    //swap
                    if (contentDOM) {
                        if (targetDOM.id !== singleDOM.id)
                            for (let dom of targetDOM.children) {
                                if (
                                    dom.id !== 'ResizePanel' &&
                                    dom.id !== 'SelectionScreen1' &&
                                    dom.id !== 'SelectionScreen2'
                                )
                                    singleDOM.appendChild(dom);
                            }
                        targetDOM.appendChild(contentDOM);
                    }
                }
            }
        } catch (error) {
            console.log(error.message);
        }
    };

    const clearSplitWindow = () => {
        try {
            //find non empty child screen
            for (let i = 0; i < space.contents.length; i++) {
                const content = space.contents[i];
                const targetID = `${content.info.type}_${content.info.id}`;

                //move content to singlescreen window
                if (checkDomHasChild(screen1Ref.current, 'id', targetID)) {
                    sendTargetContentToWindow(content.info.id, 'SingleScreen');
                }

                if (checkDomHasChild(screen2Ref.current, 'id', targetID)) {
                    sendTargetContentToWindow(content.info.id, 'SingleScreen');
                }
            }
        } catch (error) {
            console.log(error.message);
        }
    };

    const handleScreenSwitch = e => {
        e.stopPropagation();
        if (!splitContents || !splitContents.content[1] || !splitContents.content[1].space_content_id) return;
        const newContents = [
            {
                ...splitContents.content[1],
                screen_ratio: splitContents.ratio[splitContents.content[1].space_content_id],
            },
            {
                ...splitContents.content[0],
                screen_ratio: splitContents.ratio[splitContents.content[0].space_content_id],
            },
        ];
        notifyUpdateSplitContent(JSON.stringify(newContents));

        const splitScreen = newContents;
        let ratio = {};
        let content = [];

        for (let item of splitScreen) {
            content.push({
                space_content_id: item.space_content_id,
                isActivated: item.isActivated,
            });
            ratio[item.space_content_id] = item.screen_ratio;
        }
        dispatch(updateSpaceSplitScreenContent(content));
        setContentTabMenuAnchor(null);
    };

    const handleActiaveContent = (contentID, activeWindow) => {
        //propagation
        let targetContent;
        // if (contentID) {
            targetContent = contentID;
        // } 
        // else {
        //     targetContent = space.active_content;
        // }

        //check split status
        if (isSplitModeLocal && splitContents) {
            //send updated data
            let currentSplitInfo = [
                {
                    ...splitContents.content[0],
                    screen_ratio: splitContents.ratio[splitContents.content[0].space_content_id],
                },
                {
                    ...splitContents.content[1],
                    screen_ratio: splitContents.ratio[splitContents.content[1].space_content_id],
                },
            ];

            if (activeWindow == 'Screen1') {
                currentSplitInfo[0].isActivated = true;
                currentSplitInfo[0].space_content_id = targetContent;
                currentSplitInfo[1].isActivated = false;
            } else if (activeWindow == 'Screen2') {
                currentSplitInfo[0].isActivated = false;
                currentSplitInfo[1].isActivated = true;
                currentSplitInfo[1].space_content_id = targetContent;
            }
            if (space.controller === currentUser.id) {
                const content = space.contents.find(element => element.info.id === targetContent);
                notifyUpdateSplitContent(JSON.stringify(currentSplitInfo));
                notifyActivateContent(targetContent);

                const splitScreen = currentSplitInfo;
                let ratio = {};
                let contentList = [];

                for (let item of splitScreen) {
                    contentList.push({
                        space_content_id: item.space_content_id,
                        isActivated: item.isActivated,
                    });
                    ratio[item.space_content_id] = item.screen_ratio;
                }

                dispatch(updateSpaceSplitScreenRatio(ratio));
                dispatch(updateSpaceSplitScreenContent(contentList));

                dispatch(setSpaceActivatedContent(content));
            }
        }
    };

    return (
        <div
            className={!isNoteViewOpen ? 'RenderingViewer' : 'DisplayNone'}
            ref={renderingViewerRef}
        >
            {space.contents && space.contents.length ? (
                <>
                    <div
                        id="SingleScreen"
                        className={isSplitModeLocal ? 'SingleScreen DisplayNone' : 'SingleScreen'}
                        ref={singleRef}
                    >
                        {renderContents()}
                    </div>

                    <div className={isSplitModeLocal ? 'MultiViewer' : 'DisplayNone'}>
                        <div
                            id="Screen1"
                            className={isSplitModeLocal ? 'Screen1' : 'DisplayNone'}
                            ref={screen1Ref}
                        >
                            <div
                                id="SelectionScreen1"
                                className="SelectionScreen"
                                onClick={() => {
                                    dispatch(setSpaceActivatedContent(null));
                                    setActiveWindow('Screen1');
                                }}
                                onTouchStart={() => {
                                    dispatch(setSpaceActivatedContent(null));
                                    setActiveWindow('Screen1');
                                }}
                            >
                                <span className="Title3">
                                    Click this screen, choose the content from contents list or open
                                    a new contents.
                                </span>
                                <img
                                    alt="temp-screen"
                                    className="SelectionScreenBackground"
                                    src="/icon/SelectionBackground.png"
                                />
                            </div>
                        </div>
                        <div
                            id="Screen2"
                            className={isSplitModeLocal ? 'Screen2' : 'DisplayNone'}
                            ref={screen2Ref}
                        >
                            <div
                                id={'ResizePanel'}
                                className={
                                    isControl ? 'ResizePanel ResizePanelActivation' : 'ResizePanel'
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
                            <div
                                id="SelectionScreen2"
                                className="SelectionScreen"
                                onClick={() => {
                                    dispatch(setSpaceActivatedContent(null));
                                    // setActiveWindow('Screen2');
                                    handleActiaveContent(null, 'Screen2');
                                }}
                                onTouchStart={() => {
                                    dispatch(setSpaceActivatedContent(null));
                                    // setActiveWindow('Screen2');
                                    handleActiaveContent(null, 'Screen2');
                                }}
                            >
                                <span className="Title3">
                                    Click this screen, choose the content from contents list or open
                                    a new contents.
                                </span>
                                <img
                                    alt="temp-screen"
                                    className="SelectionScreenBackground"
                                    src="/icon/SelectionBackground.png"
                                />
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                <img alt="temp-screen" className="EmptyScreen" src="/icon/EmptySpace.png" />
            )}
        </div>
    );
};

export default RenderingViewer;
