import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import ImageViewer from './ImageViewer';
import {
    removeSpaceSplitScreen,
    resetSpaceActivatedContent,
    setSpaceActivatedContent,
    updateSpaceSplitScreen,
} from '../../../../actions';
import PDFViewer from './PDFViewer';
import { Allotment } from 'allotment';
import 'allotment/dist/style.css';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import MeatBallsMenu from '../../../Common/Icon/MeatBallsMenu';
import Switch from '../../../Common/Icon/Switch';
import EndSplit from '../../../Common/Icon/EndSplit';
import { notifyActivateContent, notifyRemoveSplitContent, notifySplitContent } from '../../socket';
import VideoViewer from './VideoViewer/VideoViewer';
import BundleViewer from './BundleViewer';
import { Popover } from '@mui/material';
import { contentTapMenuStyle } from '../../Style/SpaceStyle';

const SplitViewer = props => {
    const {
        setIsSplitView,
        isSplitView,
        isFollow,
        setNotificationStatus,
        notificationStatus,
        setIsVideoChapterOpen,
        isChapterOpen,
        isControl,
    } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const split_screen = useSelector(state => state.space?.space_option?.split_screen);
    const currentUser = useSelector(state => state.current_user);

    const splitViewer = React.useRef(null);
    const leftRef = React.useRef(null);
    const rightRef = React.useRef(null);
    const windowRef = React.useRef(null);
    const resizeRef = React.useRef(null);
    const splitContentsRef = React.useRef(null);
    const webRtcRef = React.useRef(null);
    const isControlRef = React.useRef(null);
    const activeSpaceContent = React.useRef(null);

    const [activeScreen, setActiveScreen] = React.useState(null);
    const [isContentTabMenu, setIsContentTabMenu] = React.useState(false);
    const [splitContents, setSplitContents] = React.useState(null);
    const [contentTabMenuAnchor, setContentTabMenuAnchor] = React.useState(null);
    // const isContentTabMenuOpen = Boolean(contentTabMenuAnchor);

    const LEFT_SCREEN_NUMBER = 0;
    const RIGHT_SCREEN_NUMBER = 1;

    React.useEffect(() => {
        if (split_screen) {
            // endSplitOnContentClose();

            splitContentsRef.current =
                split_screen !== null ? split_screen : splitContentsRef.current;

            setSplitContents(split_screen);
        }

        if (!split_screen) {
            setIsSplitView(false);
        }
    }, [split_screen, space.contents]);

    // 스페이스 콘텐츠가 없을때 화면분할 종료 에러처리
    React.useEffect(() => {
        if (space.contents.length === 0 && isSplitView) {
            dispatch(removeSpaceSplitScreen());
        }

        if (space.contents) {
            endSplitOnContentClose();
        }
    }, [space.contents]);

    React.useEffect(() => {
        return () => {
            if (webRtcRef.current) {
                webRtcRef.current.style.width = '100%';
            }
        };
    }, [isSplitView]);

    React.useEffect(() => {
        isControlRef.current = isControl;
    }, [isControl]);

    React.useEffect(() => {
        // 분할화면 첫 시작시 한 쪽이 빈화면일 때 처리
        if (split_screen && split_screen[RIGHT_SCREEN_NUMBER].id === null) {
            setActiveScreen(RIGHT_SCREEN_NUMBER);
        }
    }, []);

    React.useEffect(() => {
        if (space.activatedContent.spaceContentId === null) return;
        // 분할화면 사용중 새로고침 될때 & CL에서 콘텐츠 선택할 때 처리
        const newActivatedSpaceContent = space.contents.find(spaceContent => {
            return spaceContent.isActivated === true;
        });
        split_screen.forEach((splitContent, index) => {
            if (splitContent.id === newActivatedSpaceContent?.info.id) {
                setActiveScreen(index);
            }
        });

        // if (split_screen && split_screen[RIGHT_SCREEN_NUMBER].id !== null) {
        //     split_screen.forEach((splitContent, index) => {
        //         if (splitContent.id === space.activatedContent.spaceContentId) {
        //             setActiveScreen(index);
        //         }
        //     });
        // }
        console.log(newActivatedSpaceContent);
    }, [space.contents]);

    React.useEffect(() => {
        if (windowRef.current && splitContentsRef.current && splitViewer.current) {
            if (!split_screen) return;
            const totalWidth =
                splitViewer.current?.clientWidth === 0 ? 100 : splitViewer.current?.clientWidth;
            const leftContentWidth = splitContentsRef.current[0]?.screen_ratio * totalWidth;
            const rightContentWidth = splitContentsRef.current[1]?.screen_ratio * totalWidth;

            windowRef.current.resize([leftContentWidth, rightContentWidth]);
        }
    }, [split_screen, windowRef.current]);

    React.useEffect(() => {
        // 선택된 콘텐츠를 활성화된 스크린에 띄워주는 로직

        // const activatedContent = space.activatedContent;
        const leftContent = splitContentsRef.current[0];
        const rightContent = splitContentsRef.current[1];

        const newActivatedSpaceContent = space.contents.find(spaceContent => {
            return spaceContent.isActivated === true;
        });
        if (!newActivatedSpaceContent) return;
        const isSameAsLeftContent = newActivatedSpaceContent?.spaceContentId === leftContent?.id;
        const isSameAsRightContent = newActivatedSpaceContent?.spaceContentId === rightContent?.id;

        if (
            !newActivatedSpaceContent.spaceContentId ||
            !splitContents ||
            isSameAsLeftContent ||
            isSameAsRightContent
        )
            return;

        handleTwoWebRTCError();

        if (leftRef.current?.className === 'activatedSplitPane' && isControl) {
            const newContents = [
                {
                    id: newActivatedSpaceContent.spaceContentId,
                    screen_ratio: leftContent.screen_ratio,
                    type: newActivatedSpaceContent.info.type,
                },
                rightContent,
            ];

            notifySplitContent(JSON.stringify(newContents));
            dispatch(updateSpaceSplitScreen(newContents));

            splitContentsRef.current = newContents;
        }
        if (rightRef.current?.className === 'activatedSplitPane' && isControl) {
            const newContents = [
                leftContent,
                {
                    id: newActivatedSpaceContent.spaceContentId,
                    screen_ratio: rightContent.screen_ratio,
                    type: newActivatedSpaceContent.info.type,
                },
            ];

            notifySplitContent(JSON.stringify(newContents));
            dispatch(updateSpaceSplitScreen(newContents));

            splitContentsRef.current = newContents;
        }
    }, [space.contents]);

    React.useEffect(() => {
        if (splitViewer.current) {
            resizeRef.current = document.querySelector('.sash-container');

            if (resizeRef.current) {
                resizeRef.current.addEventListener('click', handleResizeWindow);
                resizeRef.current.addEventListener('touchend', handleResizeWindow);
            }
        }
    }, [splitViewer.current, isControl, resizeRef.current]);

    React.useEffect(() => {
        handleWebRTCResize();
    }, [isSplitView, split_screen, leftRef.current, rightRef.current]);

    const handleTwoWebRTCError = () => {
        if (splitContentsRef) {
            const leftContentType = splitContentsRef.current[0].type;
            const rightContentType = splitContentsRef.current[1].type;

            const isWebRTCActivatedContent =
                space.activatedContent.info?.type === 'camera' ||
                space.activatedContent.info?.type === 'screen_share';

            const isLeftWebRTCContents =
                leftContentType === 'camera' || leftContentType === 'screen_share';
            const isRightWebRTCContents =
                rightContentType === 'camera' || rightContentType === 'screen_share';

            if (isWebRTCActivatedContent && (isLeftWebRTCContents || isRightWebRTCContents)) {
                setNotificationStatus({
                    open: true,
                    success: false,
                    text: 'Cannot open two cameras',
                });
                return;
            }
        }
    };

    const handleResizeWindow = () => {
        if (!isControlRef.current) return;
        const splitViewerWidth = splitViewer.current?.clientWidth;

        const leftWindow = leftRef.current?.clientWidth;
        const rightWindow = rightRef.current?.clientWidth;
        const leftRatio = leftWindow / splitViewerWidth;
        const rightRatio = rightWindow / splitViewerWidth;
        const newContents = [
            { ...splitContentsRef.current[0], screen_ratio: leftRatio },
            { ...splitContentsRef.current[1], screen_ratio: rightRatio },
        ];

        splitContentsRef.current = newContents;
        if (isControl) {
            notifySplitContent(JSON.stringify(newContents));
            dispatch(updateSpaceSplitScreen(newContents));
        }
    };

    const handleWebRTCResize = () => {
        webRtcRef.current = document.getElementById('WebRTC');
        const WebRTCElement = webRtcRef.current;
        const resizeObserver = new ResizeObserver(() => {
            {
                split_screen.forEach((content, index) => {
                    if (content.type === 'camera' || content.type === 'screen_share') {
                        if (index === 0) {
                            WebRTCElement.style.width = `${leftRef.current?.clientWidth}px`;
                        } else {
                            WebRTCElement.style.width = `${rightRef.current?.clientWidth}px`;
                        }
                    }
                });
            }
        });

        if (WebRTCElement && split_screen) {
            WebRTCElement.style.position = 'absolute';

            split_screen.forEach((content, index) => {
                if (content.type === 'camera' || content.type === 'screen_share') {
                    if (index === 0) {
                        WebRTCElement.style.left = '0';
                        WebRTCElement.style.right = 'unset';

                        WebRTCElement.style.width = `${leftRef.current?.clientWidth}px`;
                        if (!leftRef.current) return;
                        resizeObserver.observe(leftRef.current);
                    } else {
                        WebRTCElement.style.right = '0';
                        WebRTCElement.style.left = 'unset';
                        WebRTCElement.style.width = `${rightRef.current?.clientWidth}px`;
                        if (!rightRef.current) return;
                        resizeObserver.observe(rightRef.current);
                    }
                }
            });
        }
    };

    // 클릭된 콘텐츠 활성화
    const handleClickContent = contentOrder => {
        if (!isControl) return;
        const leftContentID = splitContentsRef.current[0]?.id;
        const rightContentID = splitContentsRef.current[1]?.id;
        const clickedContentID = splitContentsRef.current[contentOrder]?.id;

        if (!clickedContentID) {
            setActiveScreen(1);
            return dispatch(resetSpaceActivatedContent());
        }

        const clickedContent = space.contents.find(spaceContent => {
            return spaceContent.info.id === clickedContentID;
        });
        if (!clickedContent) return;

        if (contentOrder === LEFT_SCREEN_NUMBER && clickedContent?.spaceContentId) {
            setActiveScreen(LEFT_SCREEN_NUMBER);
            if (space.activatedContent.spaceContentId === leftContentID) return;
            notifyActivateContent(clickedContent.spaceContentId);

            if (isControl) {
                dispatch(setSpaceActivatedContent(clickedContent));
            }
        } else {
            setActiveScreen(RIGHT_SCREEN_NUMBER);

            if (space.activatedContent.spaceContentId === rightContentID) return;
            notifyActivateContent(clickedContent.spaceContentId);
            if (isControl) {
                dispatch(setSpaceActivatedContent(clickedContent));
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

    const endSplitOnContentClose = () => {
        if (split_screen && split_screen[0].id && split_screen[1].id) {
            const leftContent = split_screen[0];
            const rightContent = split_screen[1];

            const checkLeftContent = space.contents.find(spaceContent => {
                return leftContent.id === spaceContent?.info.id;
            });
            const checkRightContent = space.contents.find(spaceContent => {
                return rightContent.id === spaceContent?.info.id;
            });

            if (!checkLeftContent || !checkRightContent) {
                handleEndSplit();
            }
        }
    };

    const renderContents = content => {
        if (!content || !space.activatedContent) return;
        if (
            content.info?.type === types.IMAGE_TOOL ||
            content.info?.type === types.QUICK_CAPTURE_TOOL
        ) {
            return (
                <ImageViewer
                    content={content}
                    isControl={
                        space.users.controller === currentUser.data.id &&
                        content.info.id === space.activatedContent.info.id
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

        const newContents = [
            {
                ...splitContentsRef.current[1],
                screen_ratio: splitContentsRef.current[0].screen_ratio,
            },
            {
                ...splitContentsRef.current[0],
                screen_ratio: splitContentsRef.current[1].screen_ratio,
            },
        ];

        splitContentsRef.current = newContents;
        if (isControl) {
            dispatch(updateSpaceSplitScreen(newContents));
            notifySplitContent(JSON.stringify(newContents));
        }

        setIsContentTabMenu(false);
        setActiveScreen(prev => {
            return prev === 0 ? RIGHT_SCREEN_NUMBER : LEFT_SCREEN_NUMBER;
        });
        setContentTabMenuAnchor(null);
    };

    const handleEndSplit = e => {
        if (e) e.stopPropagation();

        const nonActiveScreen = activeScreen === 0 ? 1 : 0;

        notifyRemoveSplitContent();

        const checkIfContentExist = space.contents?.find(spaceContent => {
            return spaceContent.info.id === splitContents[nonActiveScreen]?.id;
        });

        // spllit contents가 둘다 null
        if (!checkIfContentExist) {
            splitContentsRef.current = null;
            setIsSplitView(false);
            return resetSpaceActivatedContent();
        }

        if (splitContents && splitContents[nonActiveScreen]?.id && space.contents.length !== 0) {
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

    const handleOpenTabMenu = e => {
        if (!isControl) return;

        setContentTabMenuAnchor(e.currentTarget);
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

    return (
        <div className="SplitViewer" ref={splitViewer}>
            {splitContents && split_screen !== null && splitContentsRef.current !== null ? (
                <Allotment ref={windowRef}>
                    {splitContents?.map((splitContent, index) => {
                        const content = space.contents.find(content => {
                            if (!content?.info) return;
                            return content.info.id === splitContent?.id;
                        });

                        return (
                            <Allotment.Pane
                                key={`split-${content?.info?.id ? content.info.id : index}`}
                                preferredSize={
                                    splitContentsRef.current[index]?.screen_ratio *
                                    splitViewer.current?.clientWidth
                                }
                                minSize={splitViewer.current?.clientWidth * 0.17}
                            >
                                <div
                                    onClick={e => handleClickContent(index)}
                                    onTouchStart={e => handleClickContent(index)}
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
                                                {isControl ? (
                                                    <div
                                                        className={`ContentTabButton `}
                                                        onClick={handleOpenTabMenu}
                                                    >
                                                        <MeatBallsMenu color="#E6E6E6" />
                                                    </div>
                                                ) : (
                                                    <div style={{ height: '24px' }}></div>
                                                )}
                                                <div className="Body2 ContentTabTitle">
                                                    <ContentIcon
                                                        type={content.info?.type}
                                                        size={24}
                                                    />
                                                    <span>
                                                        {content.info.type === 'camera'
                                                            ? `${content.openBy.name}'s Cam`
                                                            : content.info.type === 'screen_share'
                                                            ? `${content.openBy.name}'s Screen`
                                                            : content.info?.title}
                                                    </span>
                                                </div>

                                                <Popover
                                                    open={contentTabMenuAnchor ? true : false}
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
                                                </Popover>
                                            </div>
                                            {renderContents(content)}
                                        </>
                                    ) : (
                                        emptyScreen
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
