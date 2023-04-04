import * as React from 'react';
import '../../../Style/Space.css';
import CrossButton from '../../../../Common/Icon/Cross2';
import { formatTimeHIS } from '../../../../../utils/formatTime';
import ChevronDown from '../../../../Common/Icon/ChevronDownSmall2';

const ChapterViewer = props => {
    const {
        chapterInfo,
        onClose,
        onChangeTime,
        time,
        isControl,
        handleVideoChapterNotificationOpen,
        isChapterOpen,
        setActiveChapter,
        activeChapter,
        total,
    } = props;
    const [isExpandChapter, setIsExpandChapter] = React.useState(null);
    const [isSnapShotError, setIsSnapShotError] = React.useState(false);

    const renderKeyword = (chapterID, keywords) => {
        let stringLen = 0;
        let result = [];
        let isExpand = isExpandChapter === chapterID ? true : false;
        for (let i = 0; i < keywords.length; i++) {
            stringLen += keywords[i].length;
            if (isExpand === false && i > 0) {
                if (stringLen > 31) {
                    result.push(
                        <label className="Keyword Caption1" key={`${chapterID} + ${i}`}>
                            +{keywords.length - i}
                        </label>,
                    );
                    break;
                }
            }
            result.push(
                <label
                    className="Keyword Caption1"
                    style={isExpand === true ? { whiteSpace: 'normal', overflow: 'visible' } : null}
                    key={`${chapterID} + ${i}`}
                >
                    {keywords[i]}
                </label>,
            );
        }

        return result;
    };

    const renderChapters = chapters => {
        let result = [];
        for (let i = 0; i < chapters.length; i++) {
            let nowTime = chapters[i].timestamp.split(':');
            let nowSeconds = +nowTime[0] * 60 * 60 + +nowTime[1] * 60 + +nowTime[2];
            let isActivate = false;

            if (activeChapter.id === chapters[i].id) {
                isActivate = true;
            } else {
                if (i === chapters.length - 1) {
                    if (chapters.length === 1) {
                        isActivate = true;
                    } else {
                        let prevTime = chapters[i - 1].timestamp.split(':');
                        let prevSeconds = +prevTime[0] * 60 * 60 + +prevTime[1] * 60 + +prevTime[2];
                        if (prevSeconds < time && nowSeconds <= time) {
                            isActivate = true;
                        }
                    }
                } else {
                    let nextTime = chapters[i + 1].timestamp.split(':');
                    let nextSeconds = +nextTime[0] * 60 * 60 + +nextTime[1] * 60 + +nextTime[2];

                    if (
                        i < chapters.length &&
                        nowSeconds <= time &&
                        nextSeconds > time &&
                        nextSeconds <= total
                    ) {
                        isActivate = true;
                    }
                }
            }

            result.push(
                <div
                    className={'ChapterFrame ' + (isActivate ? 'Now' : '')}
                    onClick={e => {
                        e.stopPropagation();
                    }}
                    key={`renderChapters+${i}`}
                >
                    <div className="MainFrame">
                        <div
                            className="MainFrame"
                            onClick={e => {
                                if (isControl && total) {
                                    handleVideoChapterNotificationOpen(chapters[i].title);
                                    onChangeTime(nowSeconds);
                                    setActiveChapter(chapters[i]);
                                }
                            }}
                            style={{ cursor: isControl ? 'pointer' : 'default' }}
                        >
                            <div
                                className="SnapShotFrame"
                                style={{ background: isSnapShotError === true ? '#d9d9d9' : '' }}
                            >
                                <img
                                    className="SnapShot"
                                    src={chapters[i].info.thumbnail_url}
                                    onError={e => {
                                        e.onError = null;
                                        setIsSnapShotError(true);
                                        e.target.style = 'display: none';
                                    }}
                                />
                            </div>
                            <div className="BasicInformation">
                                <label
                                    className={'Caption1 Time ' + (isActivate ? 'NowTime' : '')}
                                    style={{ cursor: isControl ? 'pointer' : 'default' }}
                                >
                                    {formatTimeHIS(nowSeconds, true).length === 4
                                        ? `0${formatTimeHIS(nowSeconds, true)}`
                                        : formatTimeHIS(nowSeconds, true)}
                                </label>
                                <label
                                    className="Title Body2"
                                    style={{
                                        color: isActivate ? '#3E7BFA' : '',
                                        cursor: isControl ? 'pointer' : 'default',
                                    }}
                                >
                                    {chapters[i].title}
                                </label>
                            </div>
                        </div>
                        <div
                            className={
                                'ExpandButton ' +
                                (isExpandChapter === chapters[i].id ? 'ButtonOn' : 'ButtonOff')
                            }
                            onClick={() => {
                                if (isExpandChapter === chapters[i].id) {
                                    setIsExpandChapter(null);
                                } else {
                                    setIsExpandChapter(chapters[i].id);
                                }
                            }}
                        >
                            <ChevronDown size={24} color="#7F7F7F" />
                        </div>
                    </div>
                    <div className="BottomContent">
                        {chapters[i].info.keywords && chapters[i].info.keywords.length > 0 ? (
                            <div
                                className={
                                    'Keywords ' +
                                    (isExpandChapter === chapters[i].id ? 'Expand' : 'Collapse')
                                }
                            >
                                {renderKeyword(chapters[i].id, chapters[i].info.keywords)}
                            </div>
                        ) : null}
                        <div
                            className={
                                'Description Body2 ' +
                                (isExpandChapter === chapters[i].id ? 'Show' : 'NotShow')
                            }
                        >
                            {chapters[i].description}
                        </div>
                    </div>
                </div>,
            );
        }
        return result;
    };

    return (
        <div className={'ChaptersLayout'}>
            <div
                className="TopBorder"
                style={{ marginTop: isControl === true ? '72px' : '' }}
            ></div>
            <div className="Header">
                <label className="Body1">Chapter</label>
                <div
                    onClick={e => {
                        onClose();
                        e.stopPropagation();
                    }}
                    style={{ cursor: 'pointer', width: '24px', height: '24px' }}
                >
                    <CrossButton size={24} color="#4C4C4C" />
                </div>
            </div>
            <div className="ChaptersContainer">{chapterInfo && renderChapters(chapterInfo)}</div>
        </div>
        // </div>
    );
};

export default ChapterViewer;
