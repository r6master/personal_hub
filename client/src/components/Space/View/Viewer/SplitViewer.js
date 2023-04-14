import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import ImageViewer from './ImageViewer';
import { resetSpaceActivatedContent, setSpaceActivatedContent } from '../../../../actions';
import PDFViewer from './PDFViewer';
import { Allotment } from 'allotment';
import 'allotment/dist/style.css';
import SplitViewIcon from '../../../Common/Icon/SplitViewIcon';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import MeatBallsMenu from '../../../Common/Icon/MeatBallsMenu';
import Switch from '../../../Common/Icon/Switch';
import EndSplit from '../../../Common/Icon/EndSplit';
const SplitViewer = props => {
    const {
        splitContents,
        onSetContent,
        initContent,
        setIsSplitView,
        isSplitView,
        isFollow,
        setNotificationStatus,
        notificationStatus,
    } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user);

    const splitViewer = React.useRef(null);
    const resizeRef = React.useRef(null);
    const leftRef = React.useRef(null);
    const rightRef = React.useRef(null);

    const [activeScreen, setActiveScreen] = React.useState(1);
    const [isContentTabMenu, setIsContentTabMenu] = React.useState(false);
    const [contents, setContents] = React.useState([]);

    const LEFT_SCREEN_NUMBER = 0;
    const RIGHT_SCREEN_NUMBER = 1;

    React.useEffect(() => {
        if (space.activatedContent?.id) {
            dispatch(resetSpaceActivatedContent());
        }
        // onSetContent([initContent, null]);
    }, []);

    React.useEffect(() => {
        // const leftContent = space.contents.find(content => {
        //     return content.id === splitContents[0]?.space_content_id;
        // });
        // const rightContent = space.contents.find(content => {
        //     return content.id === splitContents[1]?.space_content_id;
        // });

        // setContents([leftContent, rightContent]);
        console.log({ splitContents });
    }, [splitContents]);

    React.useEffect(() => {
        return () => {
            // if (space.activatedContent.id === null) {
            const nonActiveScreen = activeScreen === 0 ? 1 : 0;
            // dispatch(setSpaceActivatedContent(splitContents[nonActiveScreen]));
            dispatch(setSpaceActivatedContent(splitContents[nonActiveScreen]));
            // }
        };
    }, [isSplitView]);

    React.useEffect(() => {
        if (splitViewer.current) {
            resizeRef.current = document.querySelector('.sash-container');
        }
    }, [splitViewer.current]);

    React.useEffect(() => {
        // window의 너비가 split viewer 화면의  20% 보다 작아지면 화면 분할 종료
        if (resizeRef.current) {
            const splitViewerWidth = splitViewer.current?.clientWidth;

            resizeRef.current.addEventListener('click', e => {
                if (
                    leftRef.current?.clientWidth < splitViewerWidth * 0.2 ||
                    rightRef.current?.clientWidth < splitViewerWidth * 0.2
                ) {
                    setIsSplitView(false);
                }
            });
        }
    }, [resizeRef.current]);

    // 선택된 콘텐츠를 활성화된 스크린에 띄워주는 로직
    React.useEffect(() => {
        if (splitContents.length === 0) return;
        const activatedContentId = space.activatedContent?.id;

        if (
            leftRef.current.className === 'activated' &&
            activatedContentId !== splitContents[1]?.space_content_id
        ) {
            onSetContent([
                {
                    space_content_id: space.activatedContent.id,
                    screen_ratio: 0.5,
                },
                { space_content_id: splitContents[1]?.space_content_id, screen_ratio: 0.5 },
            ]);
            // onSetContent([space.activatedContent, splitContents[1]]);
        }
        if (
            rightRef.current.className === 'activated' &&
            activatedContentId !== splitContents[0]?.space_content_id
        ) {
            console.log('aaa');
            onSetContent([
                { space_content_id: splitContents[0]?.space_content_id, screen_ratio: 0.5 },
                {
                    space_content_id: space.activatedContent.id,
                    screen_ratio: 0.5,
                },
            ]);
            // onSetContent([splitContents[0], space.activatedContent]);
        }
    }, [space.activatedContent]);

    //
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

    const handleClickContent = e => {
        if (space.users.controller !== currentUser.data.id) return;
        const targetWindow = e.currentTarget?.id === types.SPLIT_SCREEN_LEFT ? 0 : 1;

        if (targetWindow !== activeScreen) setIsContentTabMenu(false);

        if (e.currentTarget?.id === types.SPLIT_SCREEN_LEFT && splitContents[0].space_content_id) {
            setActiveScreen(LEFT_SCREEN_NUMBER);

            if (space.activatedContent.id === splitContents[0]?.space_content_id) return;

            const content = space.contents?.find(content => {
                return content.id === splitContents[0]?.space_content_id;
            });

            dispatch(setSpaceActivatedContent(content));
        }
        if (e.currentTarget?.id === types.SPLIT_SCREEN_RIGHT) {
            setActiveScreen(RIGHT_SCREEN_NUMBER);

            if (
                space.activatedContent.id === splitContents[1]?.id ||
                !splitContents[1].space_content_id
            )
                return;

            const content = space.contents?.find(content => {
                return content.id === splitContents[1]?.space_content_id;
            });
            dispatch(setSpaceActivatedContent(content));
        }
    };

    const renderContents = content => {
        if (
            content.info.type === types.IMAGE_TOOL ||
            content.info.type === types.QUICK_CAPTURE_TOOL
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
        onSetContent([splitContents[1], splitContents[0]]);
        setIsContentTabMenu(false);
        setActiveScreen(prev => {
            return LEFT_SCREEN_NUMBER ? RIGHT_SCREEN_NUMBER : LEFT_SCREEN_NUMBER;
        });
    };
    const handleEndSplit = e => {
        e.stopPropagation();
        if (activeScreen === LEFT_SCREEN_NUMBER) {
            dispatch(setSpaceActivatedContent(splitContents[1]));
            setIsSplitView(false);
        } else {
            dispatch(setSpaceActivatedContent(splitContents[0]));
            setIsSplitView(false);
        }
    };

    return (
        <div className="SplitViewer" ref={splitViewer}>
            <Allotment
            //  onChange={handleWindowSizeChange}
            >
                {splitContents.map((targetContent, index) => {
                    const content = space.contents?.find(content => {
                        return content.id === targetContent?.space_content_id;
                    });
                    return (
                        <Allotment.Pane
                            key={`split-${content?.id}`}
                            minSize={splitViewer.current?.clientWidth * 0.17}
                        >
                            <div
                                onClick={e => handleClickContent(e)}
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
                                                <ContentIcon type={content.info.type} size={24} />
                                                {content.info.title}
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
                                            Click this screen, choose the content from contents list
                                            or open a new contents.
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
