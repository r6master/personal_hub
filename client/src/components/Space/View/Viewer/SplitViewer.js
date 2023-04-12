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
    const { splitContents, onSetContent, initContent, setIsSplitView } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const currentUser = useSelector(state => state.current_user);

    const splitViewer = React.useRef(null);
    const leftRef = React.useRef(null);
    const rightRef = React.useRef(null);

    const [activeScreen, setActiveScreen] = React.useState(1);
    const [isContentTabMenu, setIsContentTabMenu] = React.useState(false);

    const LEFT_SCREEN_NUMBER = 0;
    const RIGHT_SCREEN_NUMBER = 1;

    React.useEffect(() => {
        if (space.activatedContent?.id) {
            dispatch(resetSpaceActivatedContent());
        }
        onSetContent([initContent, null]);
    }, []);

    // React.useEffect(() => {
    //     if (space.activatedContent?.id) {
    //         dispatch(resetSpaceActivatedContent());
    //     }
    //     onSetContent([initContent, null]);
    // }, []);

    React.useEffect(() => {
        console.log(space.contents);

        checkIfSplitContentIsDeleted();
    }, [space.contents.length]);

    // React.useEffect(() => {
    //     console.log(splitContents);
    // }, [splitContents]);
    // React.useEffect(() => {
    //     if (splitViewer.current) {
    //         console.log(splitViewer.current.clientWidth);
    //     }
    // }, [splitViewer.current?.clientWidth]);

    // 선택된 콘텐츠를 활성화된 스크린에 띄워주는 로직
    React.useEffect(() => {
        if (splitContents.length === 0) return;

        if (
            leftRef.current.className === 'activated' &&
            space.activatedContent?.id !== splitContents[1]?.id
        ) {
            onSetContent([space.activatedContent, splitContents[1]]);
        }
        if (
            rightRef.current.className === 'activated' &&
            space.activatedContent?.id !== splitContents[0]?.id
        ) {
            console.log('right');
            onSetContent([splitContents[0], space.activatedContent]);
        }
    }, [space.activatedContent]);

    const handleClickContent = e => {
        if (e.currentTarget?.id === types.SPLIT_SCREEN_LEFT && splitContents[0]) {
            if (space.activatedContent.id === splitContents[0]?.id) return;
            setActiveScreen(LEFT_SCREEN_NUMBER);
            dispatch(setSpaceActivatedContent(splitContents[0]));
        }
        if (e.currentTarget?.id === types.SPLIT_SCREEN_RIGHT && splitContents[1]?.id !== null) {
            setActiveScreen(RIGHT_SCREEN_NUMBER);

            if (space.activatedContent.id === splitContents[1]?.id) return;
            dispatch(setSpaceActivatedContent(splitContents[1]));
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
                    // isFollow={isFollow}
                    // isQuickCapture={isQuickCapture}
                    // setIsQuickCapture={setIsQuickCapture}
                    // isNote={isNote}
                    currentUserID={currentUser.data.id}
                    // setNotificationStatus={setNotificationStatus}
                    // notificationStatus={notificationStatus}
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
                    // isFollow={isFollow}
                    // isQuickCapture={isQuickCapture}
                    // setIsQuickCapture={setIsQuickCapture}
                    // isNote={isNote}
                    currentUserID={currentUser.data.id}
                    // setNotificationStatus={setNotificationStatus}
                    // notificationStatus={notificationStatus}
                />
            );
        }
    };

    const checkIfSplitContentIsDeleted = () => {
        if (splitContents[1] === null) return;

        const checkForLeftContent = space.contents.find(content => {
            console.log(content, splitContents[0]);
            return content.id === splitContents[0]?.id;
        });
        const checkForRightContent = space.contents.find(content => {
            return content.id === splitContents[1]?.id;
        });
        console.log(checkForLeftContent, checkForRightContent);
        if (!checkForLeftContent || !checkForRightContent) {
            console.log('done');
            setIsSplitView(false);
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
            {/* {
                <div
                    onClick={e => handleClickContent(e)}
                    id={types.SPLIT_SCREEN_LEFT}
                    key={`${splitContents[0]?.id}-left`}
                    ref={leftRef}
                    className={activeScreen === LEFT_SCREEN_NUMBER ? 'activated' : 'deactivated'}
                >
                    {splitContents[0]?.id ? (
                        <ImageViewer
                            content={splitContents[0]}
                            isControl={
                                space.users.controller === currentUser.data.id &&
                                splitContents[0].id === space.activatedContent?.id
                            }
                            // isFollow={isFollow}
                            // isQuickCapture={isQuickCapture}
                            // setIsQuickCapture={setIsQuickCapture}
                            // isNote={isNote}
                            currentUserID={currentUser.data.id}
                            // setNotificationStatus={setNotificationStatus}
                            // notificationStatus={notificationStatus}
                        />
                    ) : (
                        <div>Empty Screen</div>
                    )}
                </div>
            }
            {
                <div
                    onClick={e => handleClickContent(e)}
                    id={types.SPLIT_SCREEN_RIGHT}
                    key={`${splitContents[1]?.id}-right`}
                    ref={rightRef}
                    className={activeScreen === RIGHT_SCREEN_NUMBER ? 'activated' : 'deactivated'}
                >
                    {splitContents[1]?.id ? (
                        <ImageViewer
                            content={splitContents[1]}
                            isControl={
                                space.users.controller === currentUser.data.id &&
                                splitContents[1].id === space.activatedContent.id
                            }
                            // isFollow={isFollow}
                            // isQuickCapture={isQuickCapture}
                            // setIsQuickCapture={setIsQuickCapture}
                            // isNote={isNote}
                            currentUserID={currentUser.data.id}
                            // setNotificationStatus={setNotificationStatus}
                            // notificationStatus={notificationStatus}
                        />
                    ) : (
                        <div>Empty Screen</div>
                    )}
                </div>
            } */}
            <Allotment minSize={`${splitViewer.current?.clientWidth * 0.2}`}>
                {splitContents.map((content, index) => {
                    return (
                        <Allotment.Pane
                            key={`split-${content?.id}`}
                            minSize={splitViewer.current?.clientWidth * 0.2}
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
                                // className={activeScreen === index ? 'activated' : 'deactivated'}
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
                                    // <ImageViewer
                                    //     content={content}
                                    //     isControl={
                                    //         space.users.controller === currentUser.data.id &&
                                    //         content.id === space.activatedContent?.id
                                    //     }
                                    //     // isFollow={isFollow}
                                    //     // isQuickCapture={isQuickCapture}
                                    //     // setIsQuickCapture={setIsQuickCapture}
                                    //     // isNote={isNote}
                                    //     currentUserID={currentUser.data.id}
                                    //     // setNotificationStatus={setNotificationStatus}
                                    //     // notificationStatus={notificationStatus}
                                    // />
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
