import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import '../../Style/Space.css';
import styles from '../../Style/SpaceResponsive.module.css';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import * as types from '../../type';
import MeatBallsMenu from '../../../Common/Icon/MeatBallsMenu';
import { Popover } from '@mui/material';
import { contentTapMenuStyle } from '../../Style/SpaceStyle';
import SplitViewIcon from '../../../Common/Icon/SplitViewIcon';
import Switch from '../../../Common/Icon/Switch';
import EndSplit from '../../../Common/Icon/EndSplit';
import { StyledToolTip } from '../../../Common/Style/CommonComponentStyle';
import {
    notifyWindowActivate,
    notifyWindowAdd,
    notifyWindowSwap,
    notifyWindowRemove,
    notifyActivateContent,
    notifyWindowResize
} from '../../socket';
import {
    setSpaceActivatedContent,
    setRearrangeStatus,
    resizeWindow,
    removeWindow,
} from '../../../../actions';
import ImageViewer from './ImageViewer';
import CamViewer from './CamViewer';
import BundleViewer from './BundleViewer';
import PDFViewer from './PDFViewer';
import VideoViewer from './VideoViewer/VideoViewer';
import PointerViewer from './PointerViewer';
import useDisplay from '../../../../utils/CustomHooks/useDisplay';

const RenderingViewer = props => {
    const {
        isQuickCapture,
        isNoteCapture,
        isVideoChapterOpen,
        notificationStatus,
        isChat,
        isContentList,
        setIsQuickCapture,
        setIsVideoChapterOpen,
        setNotificationStatus,
    } = props;
    const dispatch = useDispatch();
    const { display } = useDisplay();
    const space = useSelector(state => state.space);
    const spaceController = useSelector(state => state.space.controller);
    const spaceInfo = useSelector(state => state.space.info);
    const spaceActiveContent = useSelector(state => state.space.active_content);
    const currentUser = useSelector(state => state.current_user.data);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);

    const [isSplitModeLocal, setSplitModeLocal] = React.useState(false);
    const [leftWindowSize, setLeftWindowSize] = React.useState(100);
    const [isControl, setIsControl] = React.useState(false);
    const [contentTabMenuAnchor, setContentTabMenuAnchor] = React.useState(null);
    const [isResizing, setIsResizing] = React.useState(false)
    const isContentTabMenuOpen = Boolean(contentTabMenuAnchor);

    const renderingViewerRef = React.useRef();
    const screen1Ref = React.useRef();
    const screen2Ref = React.useRef();
    const singleRef = React.useRef();
    const targetTabButton = React.useRef();
    const countWindow = React.useRef(0);
    const disableScroll = React.useRef(false);

    const MIN_WINDOW_SIZE = 20; // 최소 크기 비율 (20%)
    
    function resizer(e) {
        //이벤트 등록
        window.addEventListener('mousemove', mousemove);
        window.addEventListener('mouseup', mouseup);
        window.addEventListener('touchmove', mousemove);
        window.addEventListener('touchend', mouseup);
        setIsResizing(true)
        const startX = e.clientX;
        const startWidth = leftWindowSize;

        // 최소/최대 너비 (픽셀 단위)
        const minWidth = window.innerWidth * MIN_WINDOW_SIZE / 100;
        const maxWidth = window.innerWidth * (100 - MIN_WINDOW_SIZE) / 100;

        let tmpLeftWidth = leftWindowSize;

        function mousemove(e) {
            // 각 화면별 사이즈 조정
            let currentWidth = startWidth + e.clientX - startX;
            console.log('resizing', currentWidth)
            currentWidth = Math.min(Math.max(currentWidth, minWidth), maxWidth);
            setLeftWindowSize(currentWidth);

            tmpLeftWidth = currentWidth;
        }

        function mouseup() {
            //이벤트 해제
            window.removeEventListener('mousemove', mousemove);
            window.removeEventListener('mouseup', mouseup);
            window.removeEventListener('touchmove', mousemove);
            window.removeEventListener('touchend', mouseup);
            setIsResizing(false)
            //각 윈도우 비율 계산
            const rightWindowSize = window.innerWidth - tmpLeftWidth;
            const leftRatio = tmpLeftWidth / window.innerWidth;
            const rightRatio = rightWindowSize / window.innerWidth;

            // 값이 변지 않았으면 신호를 보내지 않는다
            if (leftRatio === windowInfo.ratio[0]) return;
            const propagationData = {
                windows: {
                    0: { ratio: leftRatio },
                    1: { ratio: rightRatio },
                },
            };
            
            disableScroll.current = true;
            //propagate resize
            notifyWindowResize(propagationData);

            const localSyncData = {
                windows: {
                    0: { ratio: leftRatio},
                    1: { ratio: rightRatio},
                },
            };

            //update state
            dispatch(resizeWindow(localSyncData));
        }
    }

    React.useEffect(() => {
        // when breaking out of mobile size reapply split window
        if(display !== 'mobile' && windowInfo?.ratio ){
            applyActiveWindow(windowInfo.ratio[0] < 1 ? true : false);
        }

    }, [display, windowInfo.ratio]);

    React.useEffect(() => {
        if (!windowInfo?.contents) return;
        //컨텐트 변동 발생
        console.log('content udpated');
        applySplitStatusChange();
    }, [windowInfo.contents]);

    React.useEffect(() => {
        if (!windowInfo?.contents) return;
        const RESIZE_HANDLE_WIDTH = 16
        const updatedWindowCount = Object.keys(windowInfo.ratio).length;

        if (countWindow.current !== updatedWindowCount) {
            // 윈도우 갯수 변동시
            
            applySplitStatusChange();

            // split 상태일때 left window width를 전체 rendering viewer의 50%로 설정 
            if(updatedWindowCount === 2){
                setLeftWindowSize((renderingViewerRef.current.clientWidth- RESIZE_HANDLE_WIDTH)/2)
            }

            countWindow.current = updatedWindowCount;
        } else {
            //사이즈만 변동
            applyActiveWindow(windowInfo.ratio[0] < 1 ? true : false);

        }

        //shuffle windows
        // applyActiveWindow(windowInfo.ratio[0] < 1 ? true : false);
    }, [windowInfo.ratio]);

    React.useEffect(() => {
        if (currentUser.id === spaceController) {
            setIsControl(true);
        } else {
            setIsControl(false);
        }
    }, [spaceController]);

    const handleClickWindow = content => {
        const contentId = content?.info?.id ? content.info.id : null;
        if (spaceController !== currentUser.id) return;
        if (contentId === spaceActiveContent && contentId !== null) return;
        if (Object.keys(windowInfo?.ratio).length === 1) return;
        for (let key of Object.keys(windowInfo?.contents)) {
            if (windowInfo.contents[key] === contentId) {
                notifyActivateContent(key, contentId);
                dispatch(setSpaceActivatedContent(contentId));

                return;
            }
        }
    };

    const renderTabTitle = content => {
        if (content) {
            return (
                <div
                    className={`${
                        content.info.id === windowInfo?.contents[windowInfo?.active_window]
                            ? 'ContentTab'
                            : 'ContentTab TabDisabled'
                    }`}
                >
                    {spaceController === currentUser.id ? (
                        <StyledToolTip title={'Split Option'} arrow>
                            <div
                                className={`ContentTabButton`}
                                onMouseDown={e => {
                                    // e.stopPropagation();
                                    handleClickWindow(content);
                                    targetTabButton.current = content.info.id;
                                    setContentTabMenuAnchor(e.currentTarget);
                                }}
                            >
                                <button
                                    className={
                                        isContentTabMenuOpen
                                            ? 'MeatBall MeatBallActivate'
                                            : 'MeatBall'
                                    }
                                >
                                    <MeatBallsMenu color={'#E6E6E6'} />
                                </button>
                            </div>
                        </StyledToolTip>
                    ) : (
                        <div></div>
                        // <div style={{ height: '24px' }}></div>
                    )}
                    {
                        <Popover
                            open={
                                isContentTabMenuOpen && targetTabButton.current === content.info.id
                            }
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
                                            handleSplitScreen(false, content.info.id);
                                        }}
                                    >
                                        <EndSplit />
                                        <span className="Body1">End Split</span>
                                    </div>
                                </div>
                            )}
                        </Popover>
                    }
                    <span className="Body2 ContentTabTitle">
                        <ContentIcon type={content?.info.type} size={24} />
                        <label>{types.CONTENT_TITLE(content)}</label>
                    </span>
                </div>
            );
        }
    };

    const emptyTab = windowIndex => {
        return (
            <div
                className={
                    windowIndex === windowInfo?.active_window
                        ? 'ContentTab'
                        : 'ContentTab TabDisabled'
                }
            >
                {spaceController === currentUser.id ? (
                    <StyledToolTip title={'Split Option'} arrow>
                        <div
                            className={`ContentTabButton`}
                            onMouseDown={e => {
                                e.stopPropagation();
                                // // if (space.controller !== currentUser.id) return;
                                // // notifyWindowActivate(windowIndex)
                                if (windowInfo?.active_window !== windowIndex) {
                                    handleClickWindow(null);
                                    notifyWindowActivate(windowIndex);
                                }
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
                    </StyledToolTip>
                ) : (
                    <div style={{ height: '24px' }}></div>
                )}
                {
                    <Popover
                        open={
                            isContentTabMenuOpen &&
                            windowIndex === windowInfo?.active_window &&
                            spaceActiveContent === null
                        }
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
                        {
                            <div className="ContentTabMenu">
                                <div
                                    className={`ContentTabMenuButton`}
                                    onClick={e => handleScreenSwitch(e)}
                                >
                                    <Switch />
                                    <span className="Body1">Switch</span>
                                </div>
                                <div
                                    className="ContentTabMenuButton"
                                    onClick={e => {
                                        if (e) e.stopPropagation();
                                        setSplitModeLocal(false);
                                        handleSplitScreen(false, null);
                                    }}
                                >
                                    <EndSplit />
                                    <span className="Body1">End Split</span>
                                </div>
                            </div>
                        }
                    </Popover>
                }
            </div>
        );
    };

    const renderContents = () => {
        if (!windowInfo.contents) return;
        if (!space.contents) return;

        const result = [];

        for (let i = 0; i < space.contents.length; i++) {
            if (!space.contents[i] || !space.contents[i].info || !space.contents[i].info.type)
                return;
            if (
                space.contents[i].info.type === types.IMAGE_TOOL ||
                space.contents[i].info.type === types.QUICK_CAPTURE_TOOL ||
                space.contents[i].info.type === types.QUICK_NOTE_TOOL
            ) {
                result.push(
                    <div
                        id={`${space.contents[i].info.type}_${space.contents[i].info.id}`}
                        className={
                            isSplitModeLocal ||
                            (!isSplitModeLocal && space.contents[i].info.id === spaceActiveContent)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                    >
                        <div
                            className="ContentFrame"
                            style={{height:'100%', width:'100%'}}
                            onClick={() => {
                                handleClickWindow(space.contents[i]);
                            }}
                            onTouchStart={() => {
                                handleClickWindow(space.contents[i]);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
                            <ImageViewer
                                content={space.contents[i]}
                                pointers={
                                    space.contents[i].pointers ? space.contents[i].pointers : {}
                                }
                                isControl={spaceController === currentUser.id}
                                isQuickCapture={isQuickCapture}
                                setIsQuickCapture={setIsQuickCapture}
                                isNoteCapture={isNoteCapture}
                                isContentList={isContentList}
                                isChat={isChat}
                                currentUserID={currentUser.id}
                                setNotificationStatus={setNotificationStatus}
                                notificationStatus={notificationStatus}
                                isActivated={space.contents[i].info.id === spaceActiveContent}
                                style={{ flex: 1 }}
                                isSplitMode={isSplitModeLocal}
                                targetWindow={windowInfo?.target_window}
                                isResizing={isResizing}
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
                            (!isSplitModeLocal && space.contents[i].info.id === spaceActiveContent)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
        
                    >
                        <div
                            className="ContentFrame"
                            style={{ width: '100%', height: '100%' }}
                            onClick={e => {
                                handleClickWindow(space.contents[i]);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
                            <PDFViewer
                                content={space.contents[i]}
                                isControl={spaceController === currentUser.id}
                                isQuickCapture={isQuickCapture}
                                setIsQuickCapture={setIsQuickCapture}
                                isNoteCapture={isNoteCapture}
                                isContentList={isContentList}
                                isChat={isChat}
                                currentUserID={currentUser.id}
                                setNotificationStatus={setNotificationStatus}
                                notificationStatus={notificationStatus}
                                isActivated={space.contents[i].info.id === spaceActiveContent}
                                style={{ flex: 1 }}
                                isSplitMode={isSplitModeLocal}
                                targetWindow={windowInfo?.target_window}
                                disableScroll={disableScroll}
                                isResizing={isResizing}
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
                            (!isSplitModeLocal && space.contents[i].info.id === spaceActiveContent)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                handleClickWindow(space.contents[i]);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
                            <VideoViewer
                                content={space.contents[i]}
                                isControl={spaceController === currentUser.id}
                                isChapterOpen={isVideoChapterOpen}
                                onClickChapterButton={() => setIsVideoChapterOpen(false)}
                                isQuickCapture={isQuickCapture}
                                isActivated={space.contents[i].info.id === spaceActiveContent}
                                isNoteCapture={isNoteCapture}
                                setIsQuickCapture={setIsQuickCapture}
                                currentUserID={currentUser.id}
                                setNotificationStatus={setNotificationStatus}
                                notificationStatus={notificationStatus}
                                isSplitMode={isSplitModeLocal}
                                targetWindow={windowInfo?.target_window}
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
                            (!isSplitModeLocal && space.contents[i].info.id === spaceActiveContent)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                handleClickWindow(space.contents[i]);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
                            <BundleViewer
                                content={space.contents[i]}
                                isControl={spaceController === currentUser.id}
                                spaceID={spaceInfo.id}
                                isActivated={space.contents[i].info.id === spaceActiveContent}
                                isSplitMode={isSplitModeLocal}
                                targetWindow={windowInfo?.target_window}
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
                            (!isSplitModeLocal && space.contents[i].info.id === spaceActiveContent)
                                ? 'ContentOn'
                                : 'ContentOff'
                        }
                        key={space.contents[i].info.id}
                        style={{ width: '100%', height: '100%' }}
                    >
                        <div
                            className="ContentFrame"
                            onClick={() => {
                                handleClickWindow(space.contents[i]);
                            }}
                        >
                            {renderTabTitle(space.contents[i])}
                            <CamViewer
                                content={space.contents[i]}
                                isControl={spaceController === currentUser.id}
                                spaceID={spaceInfo.id}
                                isActivated={space.contents[i].info.id === spaceActiveContent}
                                isQuickCapture={isQuickCapture}
                                setIsQuickCapture={setIsQuickCapture}
                                isNoteCapture={isNoteCapture}
                                currentUserID={currentUser.id}
                                setNotificationStatus={setNotificationStatus}
                                notificationStatus={notificationStatus}
                                isSplitMode={isSplitModeLocal}
                                targetWindow={windowInfo?.target_window}
                            />
                        </div>
                    </div>,
                );
            }
        }
        // contentsLength.current = result.length;
        return result;
    };

    const checkDomHasChild = (dom, key, value) => {
        let childDOM;

        try {
            //find matched child DOM
            if (dom) {
                for (const child of dom.children) {
                    if (child[key] == value) {
                        childDOM = child;
                    }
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

    const handleScreenSwitch = e => {
        e.stopPropagation();
        // const currentActiveWindow = findWindowContentIndex(windowInfo.contents, space.active_content)
        let activeWindow = windowInfo.active_window === 1 ? 0 : 1;
        const windows = {
            0: {
                space_content_id: windowInfo.contents[1] ? windowInfo.contents[1] : null,
                ratio: windowInfo.ratio[1],
            },
            1: {
                space_content_id: windowInfo.contents[0] ? windowInfo.contents[0] : null,
                ratio: windowInfo.ratio[0],
            },
        };
        notifyWindowSwap(activeWindow, windows);
        setContentTabMenuAnchor(false);
    };

    const applySplitStatusChange = () => {
        try {
            // let isSplit = true;
            let isSplit = false;
            dispatch(setRearrangeStatus('changing'));
            if (Object.keys(windowInfo.ratio).length > 1) {
                isSplit = true;
                for (let i of Object.keys(windowInfo.ratio)) {
                    //swap content to target window
                    if (windowInfo.contents) {
                        sendTargetContentToWindow(
                            windowInfo.contents[i],
                            `Screen${parseInt(i) + 1}`,
                        );
                    }
                }

                applyBlankScreen();
            } else {
                //move contents to singleview window
                clearSplitWindow();
            }

            //set active window
            applyActiveWindow(isSplit);
            setTimeout(() => {
                // if(reArrangeStatus !== 'completed'){
                dispatch(setRearrangeStatus('completed'));
                // }
            }, 10);
            //FIXME: setSplitModeLocal 이부분이 왜 React.useState 쓰였는지 모르겠음
            setSplitModeLocal(isSplit);

            console.log(`split screen DOM applied : ${isSplit}`);
        } catch (error) {
            console.log(error.message);
        }
    };

    const applyActiveWindow = isSplitMode => {
        try {
            if (isSplitMode) {
                //apply DOM
                // if (display === 'mobile') {
                //     // mobile일때 screen 크기 조정
                //     screen1Ref.current.style.display = 'flex';
                //     screen1Ref.current.style.width = 100 + '%';

                //     screen2Ref.current.style.display = 'flex';
                //     screen2Ref.current.style.width = 200 + 'px';
                //     return;
                // }

                if (screen1Ref.current) {
                    screen1Ref.current.style.display = 'flex';
                    screen1Ref.current.style.width = windowInfo.ratio[0] * 100 + '%';
                }

                if (screen2Ref.current) {
                    screen2Ref.current.style.display = 'flex';
                    screen2Ref.current.style.width = windowInfo.ratio[1] * 100 + '%';
                }
            } else {
                //apply DOM
                if (screen1Ref.current) screen1Ref.current.style.display = 'none';
                if (screen2Ref.current) screen2Ref.current.style.display = 'none';
            }
        } catch (error) {
            console.log(error.message);
        }
    };

    const handleSplitScreen = (isSplit, content_id) => {
        try {
            const clientWidth = renderingViewerRef.current?.clientWidth;
            const clientHeight = renderingViewerRef.current?.clientHeight;

            if (isSplit) {
                const newWindow = {
                    0: { ratio: 0.5 },
                    1: { ratio: 0.5 },
                };

                const localSyncData = {
                    windows: {
                        0: { ratio: 0.5, width: clientWidth * 0.5, height: clientHeight },
                        1: { ratio: 0.5, width: clientWidth * 0.5, height: clientHeight },
                    },
                };

                notifyWindowAdd(1, 1, newWindow);
                // dispatch(addWindow(1, 1, newWindow));

                notifyActivateContent(1, null);
                if (isControl) {
                    dispatch(setSpaceActivatedContent(null, 1));
                }

                //update state
                dispatch(resizeWindow(localSyncData));
            } else {
                // End split

                let windows = {
                    0: {
                        ratio: 1,
                    },
                };
                let remainingWindowContentId = null;
                let target_window;
                for (let key of Object.keys(windowInfo.contents)) {
                    if (windowInfo.contents[key] !== content_id) {
                        remainingWindowContentId = windowInfo.contents[key];
                    } else target_window = key;
                }

                //FIXME 현재 탭바의 close window에 blank인경우에도 null로 들어감을 대처하는 로직
                // if (!remainingWindowContentId) {
                //     remainingWindowContentId = content_id;
                //     target_window = 1;
                // }

                const remainingContent = space.contents.find(
                    content => content.info.id === remainingWindowContentId,
                );

                notifyWindowRemove(target_window, 0, windows);
                dispatch(
                    removeWindow({
                        target_window: parseInt(target_window),
                        active_window: 0,
                        windows,
                    }),
                );

                notifyActivateContent(0, remainingWindowContentId);
                dispatch(
                    setSpaceActivatedContent(remainingContent ? remainingContent.info.id : null),
                );

                //update state
                const localSyncData = {
                    windows: {
                        0: { ratio: 1, width: clientWidth, height: clientHeight },
                    },
                };
                dispatch(resizeWindow(localSyncData));
                // update state and propagate
                setContentTabMenuAnchor(null);
                console.log(`split screen closed`);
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
            if (contentID) {
                //find source dom
                const from = whereIsContent(contentID);

                if (from != destination) {
                    if (from != destination) {
                        //prepare target content info
                        const content = space.contents.find(
                            element => element.info.id === contentID,
                        );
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
                            console.log(singleDOM);
                        }
                    }
                }
            } else {
                let singleDOM = singleRef.current;
                let targetDOM = document.getElementById(destination);
                for (let dom of targetDOM.children) {
                    if (
                        dom.id !== 'ResizePanel' &&
                        dom.id !== 'SelectionScreen1' &&
                        dom.id !== 'SelectionScreen2'
                    )
                        singleDOM.appendChild(dom);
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

    return (
        <div
            className={ 'RenderingViewer'}
            ref={renderingViewerRef}
        >
            {/* {(space.contents.length === 0 || ? ( */}
            {space.contents && windowInfo ? (
                <>
                    <div
                        id="SingleScreen"
                        className={isSplitModeLocal ? 'SingleScreen DisplayNone' : 'SingleScreen'}
                        ref={singleRef}
                    >
                        <img
                            alt="temp-screen"
                            className={
                                spaceActiveContent === null
                                    ? 'EmptyScreen ContentOn'
                                    : 'EmptyScreen ContentOff'
                            }
                            src="/icon/EmptySpace.png"
                        />
                        {renderContents()}
                    </div>
                    <div className={isSplitModeLocal ? 'MultiViewer' : 'DisplayNone'}>
                        <div
                            id="Screen1"
                            className={`${isSplitModeLocal ? 'Screen1' : 'DisplayNone'} ${
                                windowInfo.active_window !== 0 ? 'NonActiveZIndex' : null
                            } ${display === 'mobile' ? styles.screen1Mobile : null}` }
                            // style={display === 'mobile' ? { width: '100%' } : null}
                            style={{width: `${leftWindowSize}px`}}
                            ref={screen1Ref}
                        >
                            <div
                                id="SelectionScreen1"
                                className="SelectionScreen"
                                onClick={() => {
                                    if (spaceController !== currentUser.id) return;
                                    notifyWindowActivate(0);
                                    handleClickWindow(windowInfo.contents[0]);
                                }}
                            >
                                {emptyTab(0)}
                                <span className="Title3 EmptyText">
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
                            id={'ResizePanel'}
                            style={display === 'mobile' ? { display: 'none' } : null}
                            className={
                                isControl ? 'ResizePanel ResizePanelActivation' : 'ResizePanel'
                            }
                            onClick={e => {
                                e.stopPropagation();
                            }}
                            onMouseDown={spaceController === currentUser.id ? resizer : undefined}
                            onTouchStart={spaceController === currentUser.id ? resizer : undefined}
                        >
                            {isControl && <div className="sash"></div>}
                        </div>

                        <div
                            id="Screen2"
                            className={`${isSplitModeLocal ? 'Screen2' : 'DisplayNone'} ${
                                windowInfo.active_window !== 0 ? 'NonActiveZIndex' : null
                            } ${display === 'mobile' ? styles.screen2Mobile : null}`}
                            style={windowInfo.active_window !== 1 ? { zIndex: '2' } : null}
                            ref={screen2Ref}
                        >
                            <div
                                id="SelectionScreen2"
                                className="SelectionScreen"
                                onClick={() => {
                                    if (spaceController !== currentUser.id) return;
                                    notifyWindowActivate(1);
                                    handleClickWindow(windowInfo.contents[1]);
                                }}
                            >
                                {emptyTab(1)}
                                <span className="Title3 EmptyText">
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
                    {!isControl ? (
                        <div
                            id="my-pointer"
                            className="PointerViewer"
                            style={{ pointerEvents: 'none' }}
                        >
                            <PointerViewer
                                screen1Width={screen1Ref.current?.clientWidth}
                                isSplitModeLocal={
                                    isSplitModeLocal && windowInfo.active_window === 1
                                }
                            />
                        </div>
                    ) : null}
                </>
            ) : (
                <img alt="temp-screen" className="EmptyScreen" src="/icon/EmptySpace.png" />
            )}
        </div>
    );
};

export default React.memo(RenderingViewer);
