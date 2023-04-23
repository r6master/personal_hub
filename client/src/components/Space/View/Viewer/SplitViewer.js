import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import ImageViewer from './ImageViewer';
import {
    resetSpaceActivatedContent,
    setSpaceActivatedContent,
    updateSpaceSplitScreen,
} from '../../../../actions';
import PDFViewer from './PDFViewer';
import { Allotment } from 'allotment';
import 'allotment/dist/style.css';
import SplitViewIcon from '../../../Common/Icon/SplitViewIcon';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import MeatBallsMenu from '../../../Common/Icon/MeatBallsMenu';
import Switch from '../../../Common/Icon/Switch';
import EndSplit from '../../../Common/Icon/EndSplit';
import {
    notifyActivateContent,
    notifyRemoveSplitContent,
    notifySplitContent,
    isChapterOpen,
} from '../../socket';
import VideoViewer from './VideoViewer/VideoViewer';
import BundleViewer from './BundleViewer';

const SplitViewer = props => {
    const {
        setIsSplitView,
        isSplitView,
        isFollow,
        setNotificationStatus,
        notificationStatus,
        setIsVideoChapterOpen,
        isChapterOpen,

        setSplitContents,
        splitContents,
        isControl,
    } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const split_screen = useSelector(state => state.space?.space_option?.split_screen);
    // const splitContents = [];
    const currentUser = useSelector(state => state.current_user);

    const splitViewer = React.useRef(null);
    const leftRef = React.useRef(null);
    const rightRef = React.useRef(null);
    const windowRef = React.useRef(null);
    const resizeRef = React.useRef(null);
    const splitContentsRef = React.useRef(null);
    const webRtcRef = React.useRef(null);

    const [activeScreen, setActiveScreen] = React.useState(null);
    const [isContentTabMenu, setIsContentTabMenu] = React.useState(false);

    // const [splitContents, setSplitContents] = React.useState(null);

    const LEFT_SCREEN_NUMBER = 0;
    const RIGHT_SCREEN_NUMBER = 1;

    React.useEffect(() => {
        if (split_screen) {
            const splitCamera = split_screen.find(content => {
                return content.type === 'camera';
            });
            const spaceCamera = space.contents.find(spaceContent => {
                return spaceContent.info.type === 'camera';
            });

            if (splitCamera && !spaceCamera) {
                handleEndSplit();
            }

            splitContentsRef.current =
                split_screen !== null ? split_screen : splitContentsRef.current;
            setSplitContents(split_screen);
        }
    }, [split_screen, space.contents]);

    React.useEffect(() => {
        return () => {
            setIsSplitView(false);
        };
    }, [split_screen]);

    React.useEffect(() => {
        return () => {
            if (webRtcRef.current) {
                webRtcRef.current.style.width = '100%';
                // resizeObserver.unobserve(camSplitWindow.current);
            }
        };
    }, [isSplitView]);

    React.useEffect(() => {
        // 분할화면 첫 시작시 한 쪽이 빈화면일 때 처리

        if (splitContents && splitContents[1].id === null) {
            setActiveScreen(1);
            // dispatch(resetSpaceActivatedContent());
        }
    }, [splitContents]);

    React.useEffect(() => {
        if (windowRef.current && splitContentsRef.current && splitViewer.current) {
            // if (windowRef.current && splitContentsRef.current & (split_screen !== null)) {

            windowRef.current.resize([
                splitContentsRef.current[0]?.screen_ratio * splitViewer.current?.clientWidth,
                splitContentsRef.current[1]?.screen_ratio * splitViewer.current?.clientWidth,
            ]);
        }
    }, [split_screen, windowRef.current]);

    React.useEffect(() => {
        if (space.activatedContent.spaceContentId === null) return;
        // 분할화면 사용중 새로고침 될때 처리
        if (split_screen && split_screen[1].id !== null) {
            split_screen.forEach((content, index) => {
                if (content.id === space.activatedContent.spaceContentId) {
                    setActiveScreen(index);

                    // notifyActivateContent(content.id);
                }
            });
        }
    }, [space.activatedContent]);

    React.useEffect(() => {
        // 선택된 콘텐츠를 활성화된 스크린에 띄워주는 로직
        if (space.activatedContent.spaceContentId === null) return;

        if (!splitContents) return;
        const activatedContent = space.activatedContent;

        const leftContent = splitContents[0];
        const rightContent = splitContents[1];
        if (
            activatedContent.spaceContentId === leftContent?.id ||
            activatedContent.spaceContentId === rightContent?.id
        )
            return;

        if (
            leftRef.current?.className === 'activatedSplitPane' &&
            activatedContent.spaceContentId !== rightContent?.id
        ) {
            const split_screen = [
                {
                    id: activatedContent.spaceContentId,
                    screen_ratio: leftContent.screen_ratio,
                    type: activatedContent.info.type,
                    isActiveWindow: true,
                },
                { ...rightContent, isActiveWindow: false },
            ];
            if (isControl) {
                notifySplitContent(JSON.stringify(split_screen));
            }
            splitContentsRef.current = split_screen;
            setSplitContents(split_screen);
            dispatch(updateSpaceSplitScreen(split_screen));
        }
        if (
            rightRef.current?.className === 'activatedSplitPane' &&
            activatedContent.spaceContentId !== leftContent?.id
            // &&
            // activatedContent.spaceContentId !== null
        ) {
            const split_screen = [
                { ...leftContent, isActiveWindow: false },
                {
                    id: activatedContent.spaceContentId,
                    screen_ratio: rightContent.screen_ratio,
                    type: activatedContent.info.type,
                    isActiveWindow: true,
                },
            ];

            if (isControl) {
                notifySplitContent(JSON.stringify(split_screen));
            }
            splitContentsRef.current = split_screen;
            setSplitContents(split_screen);
            dispatch(updateSpaceSplitScreen(split_screen));
        }
    }, [space.activatedContent]);

    React.useEffect(() => {
        if (splitViewer.current) {
            resizeRef.current = document.querySelector('.sash-container');
            if (resizeRef.current) {
                resizeRef.current.addEventListener('click', handleResizeWindow);
                // if (!isControl) {
                //     if (resizeRef.current.childNodes.length === 0) return;
                //     resizeRef.current.childNodes[0].style.pointerEvents = 'none';
                // } else {
                //     if (resizeRef.current.childNodes.length === 0) return;
                //     resizeRef.current.childNodes[0].style.pointerEvents = 'auto';
                // }
            }
        }
    }, [splitViewer.current, resizeRef.current, isControl]);

    // React.useEffect(
    //     () => {
    //         if (resizeRef.current) {
    //             if (!isControl) {
    //                 resizeRef.current.childNodes[0].style.pointerEvents = 'none';
    //             } else {
    //                 resizeRef.current.childNodes[0].style.pointerEvents = 'auto';
    //             }

    //             resizeRef.current.addEventListener('click', handleResizeWindow);
    //         }
    //     },

    //     // return () => {
    //     //     resizeRef.current.removeEventListener('click', handleResizeWindow, true);
    //     // };
    //     [isControl, resizeRef.current && resizeRef.current.childNodes[0], isSplitView],
    // );

    React.useEffect(() => {
        webRtcRef.current = document.getElementById('WebRTC');
        const resizeObserver = new ResizeObserver(() => {
            {
                split_screen.forEach((content, index) => {
                    if (content.type === 'camera') {
                        if (index === 0) {
                            webRtcRef.current.style.width = `${leftRef.current?.clientWidth}px`;
                        } else {
                            webRtcRef.current.style.width = `${rightRef.current?.clientWidth}px`;
                        }
                    }
                });
            }
        });

        if (webRtcRef.current && split_screen) {
            webRtcRef.current.style.position = 'absolute';

            split_screen.forEach((content, index) => {
                if (content.type === 'camera') {
                    if (index === 0) {
                        webRtcRef.current.style.left = '0';
                        webRtcRef.current.style.right = 'unset';

                        webRtcRef.current.style.width = `${leftRef.current?.clientWidth}px`;
                        if (!leftRef.current) return;
                        resizeObserver.observe(leftRef.current);
                    } else {
                        webRtcRef.current.style.right = '0';
                        webRtcRef.current.style.left = 'unset';
                        webRtcRef.current.style.width = `${rightRef.current?.clientWidth}px`;
                        if (!rightRef.current) return;
                        resizeObserver.observe(rightRef.current);
                    }
                }
            });

            // if (!leftRef.current) return;
            // resizeObserver.observe(leftRef.current);
        }
    }, [isSplitView, split_screen, leftRef.current, rightRef.current]);

    const handleResizeWindow = () => {
        // if (splitContents[1].id === null) return;
        console.log('window resize');
        const splitViewerWidth = splitViewer.current?.clientWidth;

        const leftWindow = leftRef.current?.clientWidth;
        const rightWindow = rightRef.current?.clientWidth;
        const leftRatio = leftWindow / splitViewerWidth;
        const rightRatio = rightWindow / splitViewerWidth;
        const splitScreen = [
            { ...splitContentsRef.current[0], screen_ratio: leftRatio },
            { ...splitContentsRef.current[1], screen_ratio: rightRatio },
        ];

        // if (isControl) {
        // }
        splitContentsRef.current = splitScreen;
        if (isControl) {
            notifySplitContent(JSON.stringify(splitScreen));
            dispatch(updateSpaceSplitScreen(splitScreen));
        }
        setSplitContents([
            { ...splitContentsRef.current[0], screen_ratio: leftRatio },
            { ...splitContentsRef.current[1], screen_ratio: rightRatio },
        ]);
    };

    // 클릭된 콘텐츠 활성화
    const handleClickContent = contentOrder => {
        if (space.users.controller !== currentUser.data.id) return;
        const leftContentID = splitContents[0]?.id;
        const rightContentID = splitContents[1]?.id;

        const content = space.contents.find(content => {
            return content.info.id === splitContents[contentOrder]?.id;
        });

        if (contentOrder === LEFT_SCREEN_NUMBER && content?.spaceContentId) {
            setActiveScreen(LEFT_SCREEN_NUMBER);

            if (space.activatedContent.spaceContentId === leftContentID) return;
            notifyActivateContent(content.spaceContentId);
            if (isControl) {
                dispatch(setSpaceActivatedContent(content));
            }
        } else {
            setActiveScreen(RIGHT_SCREEN_NUMBER);

            if (
                space.activatedContent.spaceContentId === rightContentID ||
                !rightContentID ||
                !content
            )
                return;

            notifyActivateContent(content.spaceContentId);
            if (isControl) {
                dispatch(setSpaceActivatedContent(content));
            }
        }
    };

    // const handleWindowSizeChange = e => {

    //     const leftWindowWidth = e[0];
    //     const rightWindowWidth = e[1];
    //     const splitViewerWidth = splitViewer.current?.clientWidth;

    //     if (
    //         splitViewerWidth * 0.17 <= leftWindowWidth &&
    //         leftWindowWidth <= splitViewerWidth * 0.2
    //     ) {
    //         leftRef.current.style.filter = 'blur(5px)';
    //     } else {
    //         leftRef.current.style.filter = 'unset';
    //     }
    //     if (
    //         splitViewerWidth * 0.17 <= rightWindowWidth &&
    //         rightWindowWidth <= splitViewerWidth * 0.2
    //     ) {
    //         rightRef.current.style.filter = 'blur(5px)';
    //     } else {
    //         rightRef.current.style.filter = 'unset';
    //     }
    // };

    const renderContents = content => {
        if (
            content.info?.type === types.IMAGE_TOOL ||
            content.info?.type === types.QUICK_CAPTURE_TOOL
        ) {
            return (
                <ImageViewer
                    content={content}
                    isControl={
                        space.users.controller === currentUser.data.id &&
                        content.info.id === space.activatedContent.spaceContentId
                    }
                    isFollow={isFollow}
                    currentUserID={currentUser.data.id}
                    setNotificationStatus={setNotificationStatus}
                    notificationStatus={notificationStatus}
                />
            );
        }

        if (content.info.type === types.PDF_TOOL) {
            return (
                <PDFViewer
                    content={content}
                    isControl={
                        space.users.controller === currentUser.data.id &&
                        content.info.id === space.activatedContent.spaceContentId
                    }
                    isFollow={isFollow}
                    currentUserID={currentUser.data.id}
                    setNotificationStatus={setNotificationStatus}
                    notificationStatus={notificationStatus}
                />
            );
        }

        if (content.info.type === types.VIDEO_TOOL) {
            return (
                <VideoViewer
                    content={content}
                    isControl={
                        space.users.controller === currentUser.data.id &&
                        content.info.id === space.activatedContent.spaceContentId
                    }
                    isChapterOpen={isChapterOpen}
                    onClickChapterButton={() => setIsVideoChapterOpen(false)}
                    currentUserID={currentUser.data.id}
                    setNotificationStatus={setNotificationStatus}
                    notificationStatus={notificationStatus}
                />
            );
        }

        if (content.info.type === types.BUNDLE_TOOL) {
            return (
                <BundleViewer
                    content={content}
                    isControl={
                        space.users.controller === currentUser.data.id &&
                        content.info.id === space.activatedContent.spaceContentId
                    }
                    spaceID={space.info.id}
                />
            );
        }
    };

    const handleScreenSwitch = e => {
        e.stopPropagation();

        const splitScreen = [
            {
                ...splitContentsRef.current[1],
                screen_ratio: splitContentsRef.current[0].screen_ratio,
            },
            {
                ...splitContentsRef.current[0],
                screen_ratio: splitContentsRef.current[1].screen_ratio,
            },
        ];

        // setSplitContents(splitScreen);
        splitContentsRef.current = splitScreen;
        if (isControl) {
            dispatch(updateSpaceSplitScreen(splitScreen));
            notifySplitContent(JSON.stringify(splitScreen));
        }
        setSplitContents(splitScreen);
        setIsContentTabMenu(false);
        setActiveScreen(prev => {
            return LEFT_SCREEN_NUMBER ? RIGHT_SCREEN_NUMBER : LEFT_SCREEN_NUMBER;
        });
    };

    const handleEndSplit = e => {
        if (e) e.stopPropagation();

        const nonActiveScreen = activeScreen === 0 ? 1 : 0;

        notifyRemoveSplitContent();

        if (splitContents && splitContents[nonActiveScreen]?.id !== null) {
            const content = space.contents.find(content => {
                return content.spaceContentId === splitContents[nonActiveScreen]?.id;
            });

            notifyActivateContent(splitContents[nonActiveScreen].id);
            dispatch(setSpaceActivatedContent(content));
        } else {
            resetSpaceActivatedContent();
        }
        setIsContentTabMenu(false);

        splitContentsRef.current = null;

        setIsSplitView(false);
    };

    return (
        <div className="SplitViewer" ref={splitViewer}>
            {splitContents && split_screen !== null && splitContentsRef.current !== null ? (
                <Allotment
                    ref={windowRef}
                    separator={!isControl ? false : true}

                    // defaultSizes={
                    //     space.users.controller !== currentUser.data.id
                    //         ? [
                    //               split_screen[0]?.screen_ratio * splitViewer.current?.clientWidth,
                    //               split_screen[1]?.screen_ratio * splitViewer.current?.clientWidth,
                    //           ]
                    //         : null
                    // }

                    //  onChange={handleWindowSizeChange}
                >
                    {splitContents?.map((splitContent, index) => {
                        const content = space.contents.find(content => {
                            return content.info.id === splitContent?.id;
                        });

                        // if (!content) return;
                        return (
                            <Allotment.Pane
                                key={`split-${content?.info?.id ? content.info.id : index}`}
                                // minSize={'17%'}
                                preferredSize={
                                    splitContentsRef.current[index]?.screen_ratio *
                                    splitViewer.current?.clientWidth

                                    // space.users.controller === currentUser.data.id
                                    //     ? splitContentsRef.current[index]?.screen_ratio *
                                    //       splitViewer.current?.clientWidth
                                    //     : split_screen[index]?.screen_ratio *
                                    //       splitViewer.current?.clientWidth
                                }
                                minSize={splitViewer.current?.clientWidth * 0.17}
                            >
                                <div
                                    onClick={e => handleClickContent(index)}
                                    id={
                                        index === LEFT_SCREEN_NUMBER
                                            ? types.SPLIT_SCREEN_LEFT
                                            : types.SPLIT_SCREEN_RIGHT
                                    }
                                    key={`split-${content?.id}`}
                                    ref={index === LEFT_SCREEN_NUMBER ? leftRef : rightRef}
                                    className={
                                        activeScreen === index
                                            ? 'activatedSplitPane'
                                            : 'deactivatedSplitPane'
                                    }
                                >
                                    {content && content.info.id !== null ? (
                                        <>
                                            <div className="ContentTab">
                                                <div
                                                    className={`ContentTabButton ${
                                                        isContentTabMenu ? 'ContentTabMenuOn' : ''
                                                    }`}
                                                    onClick={() => {
                                                        if (!isControl) return;
                                                        setIsContentTabMenu(!isContentTabMenu);
                                                    }}
                                                >
                                                    <MeatBallsMenu color="#E6E6E6" />
                                                </div>
                                                <span className="Body2 ContentTabTitle">
                                                    <ContentIcon
                                                        type={content.info?.type}
                                                        size={24}
                                                    />
                                                    {content.info.type === 'camera'
                                                        ? `${content.openBy.name}'s Cam`
                                                        : content.info?.title}
                                                </span>
                                                {activeScreen === index && isContentTabMenu ? (
                                                    <div className="ContentTabMenu">
                                                        <div
                                                            className={`ContentTabMenuButton ${
                                                                splitContents[1]?.id === null
                                                                    ? 'Disabled'
                                                                    : ''
                                                            }`}
                                                            onClick={handleScreenSwitch}
                                                        >
                                                            <Switch />
                                                            <span className="Body1">Switch</span>
                                                        </div>
                                                        <div
                                                            className="ContentTabMenuButton"
                                                            onClick={handleEndSplit}
                                                        >
                                                            <EndSplit />
                                                            <span className="Body1">End Split</span>
                                                        </div>
                                                    </div>
                                                ) : null}
                                            </div>
                                            {renderContents(content)}
                                        </>
                                    ) : (
                                        <div className="SelectionScreen">
                                            <span className="Title3">
                                                Click this screen, choose the content from contents
                                                list or open a new contents.
                                            </span>
                                            <img
                                                alt="temp-screen"
                                                className="SelectionScreenBackground"
                                                src="/icon/SelectionBackground.png"
                                            />
                                        </div>
                                    )}
                                </div>
                            </Allotment.Pane>
                        );
                    })}
                </Allotment>
            ) : null}
        </div>
    );
};

export default SplitViewer;
