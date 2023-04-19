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
import { notifyActivateContent, notifyRemoveSplitContent, notifySplitContent } from '../../socket';
const SplitViewer = props => {
    const { setIsSplitView, isSplitView, isFollow, setNotificationStatus, notificationStatus } =
        props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const splitContents = useSelector(state => state.space?.space_option?.split_screen);
    // const splitContents = [];
    const currentUser = useSelector(state => state.current_user);

    const splitViewer = React.useRef(null);
    const leftRef = React.useRef(null);
    const rightRef = React.useRef(null);
    const windowRef = React.useRef(null);
    const resizeRef = React.useRef(null);

    const [activeScreen, setActiveScreen] = React.useState(null);
    const [isContentTabMenu, setIsContentTabMenu] = React.useState(false);

    const LEFT_SCREEN_NUMBER = 0;
    const RIGHT_SCREEN_NUMBER = 1;

    React.useEffect(() => {
        // console.log(splitContents);
        // 분할화면 첫 시작시 한 쪽이 빈화면일 때 처리
        if (splitContents && splitContents[1].id === null) {
            setActiveScreen(1);
            dispatch(resetSpaceActivatedContent());
        }

        if (
            (splitContents && windowRef.current) ||
            space.users.controller !== currentUser.data.id
        ) {
            windowRef.current.resize([
                splitContents[0]?.screen_ratio * splitViewer.current?.clientWidth,
                splitContents[1]?.screen_ratio * splitViewer.current?.clientWidth,
            ]);
        }
    }, [splitContents]);

    React.useEffect(() => {
        // 분할화면 사용중 새로고침 될때 처리
        if (splitContents && splitContents[1].id !== null && space.activatedContent.id !== null) {
            splitContents.forEach((content, index) => {
                if (content.id === space.activatedContent.id) {
                    setActiveScreen(index);
                }
            });
        }
    }, [space.activatedContent, splitContents]);

    React.useEffect(() => {
        // 선택된 콘텐츠를 활성화된 스크린에 띄워주는 로직
        if (!splitContents) return;
        const activatedContent = space.activatedContent;

        const leftContent = splitContents[0];
        const rightContent = splitContents[1];
        if (activatedContent.id === leftContent?.id || activatedContent.id === rightContent?.id)
            return;

        if (
            leftRef.current?.className === 'activated' &&
            activatedContent.id !== rightContent?.id
        ) {
            const split_screen = JSON.stringify([
                { id: activatedContent.id, screen_ratio: leftContent.screen_ratio },
                rightContent,
            ]);

            notifySplitContent(split_screen);
        }
        if (
            rightRef.current?.className === 'activated' &&
            activatedContent.id !== leftContent?.id
            // &&
            // activatedContent.id !== null
        ) {
            const split_screen = JSON.stringify([
                leftContent,
                { id: activatedContent.id, screen_ratio: rightContent.screen_ratio },
            ]);

            notifySplitContent(split_screen);
        }
    }, [space.activatedContent]);

    // React.useEffect(() => {
    //     return () => {
    //         if (space.activatedContent.id === null) {
    //             const nonActiveScreen = activeScreen === 0 ? 1 : 0;

    //             const content = space.contents.find(content => {
    //                 return content.id === splitContents[nonActiveScreen]?.id;
    //             });

    //             dispatch(setSpaceActivatedContent(content));
    //         }
    //     };
    // }, [isSplitView]);

    React.useEffect(() => {
        if (splitViewer.current) {
            resizeRef.current = document.querySelector('.sash-container');
        }
    }, [splitViewer.current]);

    React.useEffect(() => {
        if (resizeRef.current) {
            const splitViewerWidth = splitViewer.current?.clientWidth;

            resizeRef.current.addEventListener('click', e => {
                const leftWindow = leftRef.current?.clientWidth;
                const rightWindow = rightRef.current?.clientWidth;
                const leftRatio = leftWindow / splitViewerWidth;
                const rightRatio = rightWindow / splitViewerWidth;

                const split_screen = JSON.stringify([
                    { id: splitContents[0]?.id, screen_ratio: leftRatio },
                    { id: splitContents[1].id, screen_ratio: rightRatio },
                ]);

                notifySplitContent(split_screen);
            });
        }
    }, [resizeRef.current]);

    // 클릭된 콘텐츠 활성화
    const handleClickContent = contentOrder => {
        if (space.users.controller !== currentUser.data.id) return;
        const leftContentID = splitContents[0]?.id;
        const rightContentID = splitContents[1]?.id;

        if (contentOrder === LEFT_SCREEN_NUMBER) {
            setActiveScreen(LEFT_SCREEN_NUMBER);
            console.log(space.activatedContent.id, leftContentID);
            if (space.activatedContent.id === leftContentID) return;

            const content = space.contents.find(content => {
                return content.id === splitContents[contentOrder]?.id;
            });
            console.log('left', content);

            notifyActivateContent(content.id);
        } else {
            setActiveScreen(RIGHT_SCREEN_NUMBER);
            if (space.activatedContent.id === rightContentID || !rightContentID) return;

            const content = space.contents.find(content => {
                return content.id === splitContents[contentOrder]?.id;
            });

            notifyActivateContent(content.id);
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
                        content.id === space.activatedContent?.id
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
                        content.id === space.activatedContent?.id
                    }
                    isFollow={isFollow}
                    currentUserID={currentUser.data.id}
                    setNotificationStatus={setNotificationStatus}
                    notificationStatus={notificationStatus}
                />
            );
        }
    };

    const handleScreenSwitch = e => {
        e.stopPropagation();

        const split_screen = JSON.stringify([splitContents[1], splitContents[0]]);

        notifySplitContent(split_screen);

        setIsContentTabMenu(false);
        setActiveScreen(prev => {
            return LEFT_SCREEN_NUMBER ? RIGHT_SCREEN_NUMBER : LEFT_SCREEN_NUMBER;
        });
    };

    const handleEndSplit = e => {
        e.stopPropagation();

        const nonActiveScreen = activeScreen === 0 ? 1 : 0;

        notifyRemoveSplitContent();
        notifyActivateContent(splitContents[nonActiveScreen].id);
        // dispatch(setSpaceActivatedContent(splitContents[nonActiveScreen]));
        setIsSplitView(false);
    };

    return (
        <div className="SplitViewer" ref={splitViewer}>
            <Allotment
                ref={windowRef}
                defaultSizes={
                    splitContents && [
                        splitContents[0]?.screen_ratio,
                        splitContents[1]?.screen_ratio,
                    ]
                }
                // separator={space.users.controller === currentUser.data.id ? true : false}

                //  onChange={handleWindowSizeChange}
            >
                {splitContents &&
                    splitContents?.map((splitContent, index) => {
                        const content = space.contents.find(content => {
                            return content.id === splitContent?.id;
                        });

                        return (
                            <Allotment.Pane
                                key={`split-${content?.id}`}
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
                                    className={activeScreen === index ? 'activated' : 'deactivated'}
                                >
                                    {content && content.id !== null ? (
                                        <>
                                            <div className="ContentTab">
                                                <div
                                                    className={`ContentTabButton ${
                                                        isContentTabMenu ? 'ContentTabMenuOn' : ''
                                                    }`}
                                                    onClick={() => {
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
                                                    {content.info?.title}
                                                </span>
                                                {activeScreen === index && isContentTabMenu ? (
                                                    <div className="ContentTabMenu">
                                                        <div
                                                            className="ContentTabMenuButton"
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
        </div>
    );
};

export default SplitViewer;
