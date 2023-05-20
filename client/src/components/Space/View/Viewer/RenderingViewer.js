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
        isSplitView,
        onSplitView,
        isQuickCapture,
        setIsQuickCapture,
        isNoteCapture,
        isVideoChapterOpen,
        setIsVideoChapterOpen,
        handleOpenShareVideoSteam,
        setIsSplitView,
        notificationStatus,
        setNotificationStatus,
    } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user.data);
    const splitContents = useSelector(state => state.space?.space_option?.split_screen);

    const [isSplitModeLocal, setSplitModeLocal] = React.useState(false);
    const [isControl, setIsControl] = React.useState(false);
    const [isContentTabMenu, setIsContentTabMenu] = React.useState(false);
    const [contentTabMenuAnchor, setContentTabMenuAnchor] = React.useState(null);
    const isContentTabMenuOpen = Boolean(contentTabMenuAnchor);

    const renderingViewerRef = React.useRef();
    const screen1Ref = React.useRef();
    const screen2Ref = React.useRef();
    const singleRef = React.useRef();
    const contentsLength = React.useRef();
    const isClosingSplitScreen = React.useRef(false);

    const localActiveWindow = React.useRef();
    const localActiveContent = React.useRef();
    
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
                { ...splitContents[0], screen_ratio: leftRatio },
                { ...splitContents[1], screen_ratio: rightRatio },
            ];

            notifyUpdateSplitContent(JSON.stringify(newContents));
            dispatch(updateSpaceSplitScreen(newContents));
        }
    }

    React.useEffect(() => {
        console.log('STATE: space.space_option.split_screen');
        //check screen is split
        let isSplit;
        if (space.space_option.split_screen) {
            isSplit = true;
        } else {
            isSplit = false;
        }
        //FIXME: setSplitModeLocal 이부분이 왜쓰였는지 모르겠음
        setSplitModeLocal(isSplit);

        applySplitScreen(isSplit);

        if(isSplit) {
            applyBlankScreen();
        }
    }, [space.space_option.split_screen]);

    

    React.useEffect(() => {
        console.log('STATE: space && space.controller');
        if (currentUser.id === space.controller) {
            setIsControl(true);
        } else {
            setIsControl(false);
        }
    }, [space && space.controller]);

    React.useEffect(() => {
        console.log('STATE: space && space.space_option && space.space_option.split_screen]');
        /*
        if (space.space_option.split_screen) {
            setIsSplitMode(true);
        } else {
            const screen1 = screen1Ref?.current?.children;
            const screen2 = screen2Ref?.current?.children;
            const single = document.getElementById(`SingleScreen`);

            if (screen1)
                for (let item of screen1) {
                    single.appendChild(item);
                }

            if (screen2)
                for (let item of screen2) {
                    if (item.id === 'ResizePanel') continue;
                    single.appendChild(item);
                }
            setIsSplitMode(false);
        }
        */
    }, [space && space.space_option && space.space_option.split_screen]);

    // 스페이스 콘텐츠가 없을때 화면분할 종료 에러처리
    React.useEffect(() => {
        console.log('STATE: space.contents');
        /*
        if (!splitContents) return;
        const screen1Content = space.contents.find(
            element => element.info.id === splitContents[0].space_content_id,
        );
        const screen2Content = space.contents.find(
            element => element.info.id === splitContents[1].space_content_id,
        );

        if ((space.contents.length === 0 && isSplitMode) || !screen1Content || !screen2Content) {
            if (screen1Content) {
                notifyActivateContent(screen1Content.info.id);
            }
            if (screen2Content) {
                notifyActivateContent(screen2Content.info.id);
            }
            dispatch(removeSpaceSplitScreen());
            notifyRemoveSplitContent();
        }
        */
    }, [space.contents]);

    React.useEffect(() => {
        console.log('STATE: space.active_content');

        if(space.active_content) {
            localActiveContent.current = space.active_content;
        } else {
            localActiveContent.current = null;
        }
        
    }, [space.active_content]);

    React.useEffect(() => {
        console.log('STATE: splitContents');
    }, [splitContents]);

    React.useEffect(() => {
        console.log('STATE: isSplitModeLocal, splitContents, space.active_content');
        /*
        if (isSplitMode && splitContents) {
            if (screen1Ref.current) {
                screen1Ref.current.style.display = 'flex';
                screen1Ref.current.style.width = splitContents[0].screen_ratio * 100 + '%';
            }

            if (screen2Ref.current) {
                screen2Ref.current.style.display = 'flex';
                screen2Ref.current.style.width = splitContents[1].screen_ratio * 100 + '%';
            }
        } else {
            if (screen1Ref.current) screen1Ref.current.style.display = 'none';
            if (screen2Ref.current) screen2Ref.current.style.display = 'none';
        }
        */
    }, [isSplitModeLocal, splitContents, space.active_content]);

    React.useEffect(() => {
        console.log('space?.active_content, splitContents');
        /*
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
            if (contents[idx]) contents[idx].space_content_id = space?.active_content;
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

        renderScreen2Viewer();

        notifyUpdateSplitContent(JSON.stringify(contents));
        dispatch(updateSpaceSplitScreen(contents));
        */
    }, [space?.active_content, splitContents]);

    const renderTabTitle = content => {
        const splitContent = splitContents?.find(
            element => element.space_content_id === content?.info?.id,
        );
        if (content) {
            return (
                <div
                    className={ content.info.id === space.active_content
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
                                id={content.info.id}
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

    const renderScreen1Viewer = (localSplitContents) => {
        try {
            let content = null;
            let contents = localSplitContents ? localSplitContents : splitContents;
    
            if (contents && contents[0]) {
                const screen = screen1Ref.current;
                content = space.contents.find(
                    element => element.info.id === contents[0].space_content_id,
                );
                if (contents && contents[0] && contents[0].space_content_id && content) {
                    const screen1 = screen1Ref?.current?.children;
                    const viewer = document.getElementById(`${content.info.type}_${content.info.id}`);
                    if (screen1) {
                        for (let item of screen1) {
                            if (item.id !== `${content.info.type}_${content.info.id}`) {
                                singleRef.current.appendChild(item);
                            }
                        }
                    }
                    screen.appendChild(viewer);
                } else {
                    // return emptyScreen;
                    let splitDOM = document.getElementById('Screen1');
                    splitDOM.innerHTML += emptyScreen;
                }
            }
        } catch (error) {
            // return emptyScreen;
            let splitDOM = document.getElementById('Screen1');
            splitDOM.innerHTML += emptyScreen;
            console.log(error.message);
        }
     
    };

    const renderScreen2Viewer = () => {
        try {
            let content = null;
            content = space.contents.find(
                element => element.info.id === splitContents[1].space_content_id,
            );
    
            //get source content DOM
            const viewer = document.getElementById(`${content.info.type}_${content.info.id}`);
            
            if (splitContents && splitContents[1]) {
                const screen = screen2Ref.current;
                if (splitContents && splitContents[1] && splitContents[1].space_content_id && content) {
                    const screen2 = screen2Ref?.current?.children;
                    // const viewer = document.getElementById(`${content.info.type}_${content.info.id}`);
                    if (screen2)
                        for (let item of screen2) {
                            if (item.id === 'ResizePanel') continue;
                            if (item.id !== `${content.info.type}_${content.info.id}`) {
                                singleRef.current.appendChild(item);
                            }
                        }
                    screen.appendChild(viewer);
                } else {
                    // return emptyScreen;
                    let splitDOM = document.getElementById('Screen2');
                    splitDOM.innerHTML += emptyScreen;
                }
            }
        } catch (error) {
            let splitDOM = document.getElementById('Screen2');
            splitDOM.innerHTML += emptyScreen;
            console.log(error.message);
        }
     
    };

    const getTargetScreenSize = contentId => {
        let size = {};

        try {
            const content = splitContents?.find(element => element.space_content_id === contentId);

            let width, height;

            if (content) {
                width = renderingViewerRef.current.clientWidth * content.screen_ratio;
                height = renderingViewerRef.current.clientHeight * content.screen_ratio;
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
                            (!isSplitModeLocal && space.contents[i].info.id === space.active_content)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                handleActiaveContent(space.contents[i].info.id);
                            }}
                            onTouchStart={() => {
                                handleActiaveContent(space.contents[i].info.id);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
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
                                isSplitMode={isSplitModeLocal}
                                getTargetScreenSize={() =>
                                    getTargetScreenSize(space.contents[i].info.id)
                                }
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
                            (!isSplitModeLocal && space.contents[i].info.id === space.active_content)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                handleActiaveContent(space.contents[i].info.id);
                            }}
                            onTouchStart={() => {
                                handleActiaveContent(space.contents[i].info.id);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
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
                                isSplitMode={isSplitModeLocal}
                                getTargetScreenSize={getTargetScreenSize}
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
                            (!isSplitModeLocal && space.contents[i].info.id === space.active_content)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                handleActiaveContent(space.contents[i].info.id);
                            }}
                            onTouchStart={() => {
                                handleActiaveContent(space.contents[i].info.id);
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
                            (!isSplitModeLocal && space.contents[i].info.id === space.active_content)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                handleActiaveContent(space.contents[i].info.id);
                            }}
                            onTouchStart={() => {
                                handleActiaveContent(space.contents[i].info.id);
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
                            (!isSplitModeLocal && space.contents[i].info.id === space.active_content)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                handleActiaveContent(space.contents[i].info.id);
                            }}
                            onTouchStart={() => {
                                handleActiaveContent(space.contents[i].info.id);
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


    const emptyScreen = `
        <div classname="SelectionScreen" class="SelectionScreen">
            <span classname="Title3">
                Click this screen, choose the content from contents list or open a new contents.
            </span>
            <img
                alt="temp-screen"
                classname="SelectionScreenBackground"
                src="/icon/SelectionBackground.png"
            />
        </div>`;

    const checkDomHasChild = (dom, key, value) => {
        let childDOM;

        try {
            //find matched child DOM
            for (const child of dom.children) {
                if (child[key] == value) {
                    childDOM = child;
                }
            }
        }catch (error) {
            console.log(error.message);
        }

        return childDOM;
    }
    
    const applyBlankScreen = () => {
        try {
            let blankDOM1 = checkDomHasChild(screen1Ref.current, 'className', 'SelectionScreen');
            let blankDOM2 = checkDomHasChild(screen2Ref.current, 'className', 'SelectionScreen');
    
            //find empty child screen
            for (let i=0; i<space.contents.length; i++) {
                const content = space.contents[i];
                const targetID = `${content.info.type}_${content.info.id}`;
    
                
                //check target window has child content
                if(checkDomHasChild(screen1Ref.current, 'id', targetID)) {
                    // hide blank
                    blankDOM1.style.display = 'none';
                } else {
                    //show blank
                    blankDOM1.style.display = 'flex';
                }
    
                
                if(checkDomHasChild(screen2Ref.current, 'id', targetID)) {
                    // hide blank
                    blankDOM2.style.display = 'none';
                } else {
                    //show blank
                    blankDOM2.style.display = 'flex';
                }
            }
        } catch (error) {
            console.log(error.message);
        }
    }

    const applySplitScreen = (isSplit) => {
        // 변경된 spliteview 상태값에 따른 DOM 적용
        try {
            const oldActiveWindow = localActiveWindow.current;

            //set active window
            setActiveWindow(isSplit);

            if (isSplit) {
                const newActiveWindow = localActiveWindow.current;
                //move active content
                swapContentToActiveWindow(oldActiveWindow, newActiveWindow);
            } else {
                //move contents to singleview window
                clearSplitWindow();
            }

            console.log(`split screen DOM applied : ${isSplit}`);
        } catch (error) {
            console.log(error.message);
        }
    }

    const handleSplitScreen = (isSplit) => {
        // splitview의 상태값만 변경
        try {
            if (isSplit) {
                //make split info
                const content = space.contents.find(element => element.info.id === space.active_content);
                const splitInfo = [
                    { space_content_id: content.info.id, screen_ratio: 0.5, isActivated: true },
                    { space_content_id: null, screen_ratio: 0.5, isActivated: false },
                ];

                // update state and propagate
                if (space.controller === currentUser.id) {
                    notifyUpdateSplitContent(JSON.stringify(splitInfo));
                    dispatch(updateSpaceSplitScreen(splitInfo));
                }
            } else {
                // update state and propagate
                notifyRemoveSplitContent();
                dispatch(removeSpaceSplitScreen());
                setContentTabMenuAnchor(null);
            }

            console.log(`split screen status updated: ${isSplit}`);
        } catch (error) {
            console.log(error.message);
        }
        /*
        try {
            isLocalControl.current = true;
            
            const oldActiveWindow = localActiveWindow.current;

            //set active window
            setActiveWindow(isSplit);

            const newActiveWindow = localActiveWindow.current;

            if (isSplit) {
                
                //move active content
                swapContentToActiveWindow(oldActiveWindow, newActiveWindow);

                //make split info
                const content = space.contents.find(element => element.info.id === space.active_content);
                const splitInfo = [
                    { space_content_id: content.info.id, screen_ratio: 0.5, isActivated: true },
                    { space_content_id: null, screen_ratio: 0.5, isActivated: false },
                ];

                if (space.controller === currentUser.id) {
                    notifyUpdateSplitContent(JSON.stringify(splitInfo));
                    dispatch(updateSpaceSplitScreen(splitInfo));
                }
            } else {
                //move active content
                swapContentToActiveWindow('Screen1', newActiveWindow);
                swapContentToActiveWindow('Screen2', newActiveWindow);

                notifyRemoveSplitContent();
                dispatch(removeSpaceSplitScreen());
                setContentTabMenuAnchor(null);
            }

            console.log(`split screen status : ${isSplit}`);
        } catch (error) {
            console.log(error.message);
        }
        */
    }

    const setActiveWindow = (isSplitMode) => {
        try {
            //set view mode variable
            // setIsSplitView(isSplitMode);

            if (isSplitMode) {
                if(space.space_option && space.space_option.split_screen) {
                    //find and register active window
                    if (space.space_option.split_screen[1].isActivated) {
                        localActiveWindow.current = 'Screen2';
                    } else {
                        localActiveWindow.current = 'Screen1';
                    }

                    //apply DOM
                    if (screen1Ref.current) {
                        screen1Ref.current.style.display = 'flex';
                        screen1Ref.current.style.width = splitContents[0].screen_ratio * 100 + '%';
                    }
        
                    if (screen2Ref.current) {
                        screen2Ref.current.style.display = 'flex';
                        screen2Ref.current.style.width = splitContents[1].screen_ratio * 100 + '%';
                    }
                }
            } else {
                //register active window
                localActiveWindow.current = 'SingleScreen';
                
                //apply DOM
                if (screen1Ref.current) screen1Ref.current.style.display = 'none';
                if (screen2Ref.current) screen2Ref.current.style.display = 'none';
            }
        } catch (error) {
            console.log(error.message);
        }
    }

    const swapContentToActiveWindow = (from, to) => {
        try {
            if (from != to) {
                //prepare target content info
                const content = space.contents.find(element => element.info.id === space.active_content);
                let contentDOM = null;
                const targetID = `${content.info.type}_${content.info.id}`;
                let sourceDOM =  document.getElementById(from);
                let targetDOM =  document.getElementById(to);

                //find proper content DOM
                contentDOM = checkDomHasChild(sourceDOM, 'id', targetID);
                
                //swap
                if (contentDOM) {
                    targetDOM.appendChild(contentDOM);
                }
            } else {
                console.log(`swaping target is same : ${from}`); 
            }
        } catch (error) {
            console.log(error.message);
        }        
    }

    const clearSplitWindow = () => {
        try {
            //find non empty child screen
            for (let i=0; i<space.contents.length; i++) {
                const content = space.contents[i];
                const targetID = `${content.info.type}_${content.info.id}`;

                if(checkDomHasChild(screen1Ref.current, 'id', targetID)) {
                    //move
                    swapContentToActiveWindow('Screen1', 'SingleScreen');
                }

                if(checkDomHasChild(screen2Ref.current, 'id', targetID)) {
                    //move
                    swapContentToActiveWindow('Screen2', 'SingleScreen');
                }
            }
        } catch (error) {
            console.log(error.message);
        }        
    }

    const handleSplitView = () => {
        setSplitModeLocal(true);
        onSplitView();

        const content = space.contents.find(element => element.info.id === space.active_content);
        // if (isNotes) setIsNotes(false);

        // setIsSplitView(!isSplitView);

        const split_screen = [
            { space_content_id: content.info.id, screen_ratio: 0.5, isActivated: false },
            { space_content_id: null, screen_ratio: 0.5, isActivated: true },
        ];

        if (space.controller === currentUser.id) {
            notifyUpdateSplitContent(JSON.stringify(split_screen));
            dispatch(updateSpaceSplitScreen(split_screen));
        }

        renderScreen1Viewer(split_screen);
    };

    const handleScreenSwitch = e => {
        e.stopPropagation();
        if (!splitContents || !splitContents[1] || !splitContents[1].space_content_id) return;
        const newContents = [{ ...splitContents[1] }, { ...splitContents[0] }];
        notifyUpdateSplitContent(JSON.stringify(newContents));
        dispatch(updateSpaceSplitScreen(newContents));
        setContentTabMenuAnchor(null);
    };

    const handleEndSplit = e => {
        const splitContentId = splitContents.find(
            element => element.space_content_id !== closeContentId,
        )?.space_content_id;
        notifyRemoveSplitContent();
        dispatch(removeSpaceSplitScreen());
        setContentTabMenuAnchor(null);
        setSplitModeLocal(false);
        if (splitContentId) {
            const content = space.contents.find(element => element.info.id === splitContentId);
            notifyActivateContent(content.info.id);
            dispatch(setSpaceActivatedContent(content));
        }
        setCloseCotnentId(null);
    };

    const handleActiaveContent = contentId => {
        if (contentId) {
            const content = space.contents.find(element => element.info.id === contentId);
            
            notifyActivateContent(contentId);
            dispatch(setSpaceActivatedContent(content));
        } else {
            notifyActivateContent(null);
            dispatch(setSpaceActivatedContent(null));
        }
        // if (space.active_content === contentId || space.controller !== currentUser.id) return;

        // const content = space.contents.find(element => element.info.id === contentId);
        // notifyActivateContent(contentId);
        // dispatch(setSpaceActivatedContent(content));
    };

    return (
        <div className="RenderingViewer" ref={renderingViewerRef}>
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
                            <div className="SelectionScreen"
                                onClick={()=>{handleActiaveContent()}}
                            >
                                <span className="Title3">
                                    Click this screen, choose the content from contents list or open a new contents.
                                </span>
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
                            <div className="SelectionScreen"
                                onClick={()=>{handleActiaveContent()}}
                            >
                                <span className="Title3">
                                    Click this screen, choose the content from contents list or open a new contents.
                                </span>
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
