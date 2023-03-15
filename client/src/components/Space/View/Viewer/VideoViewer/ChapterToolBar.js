import * as React from 'react';
import '../../../Style/Space.css';
import CrossButton from '../../../../Common/Button/Cross';
import { formatTimeHIS } from '../../../../../utils/formatTime';
import ChevronDown from '../../../../Common/Icon/ChevronDown';

const ChapterToolBar = props => {
    const { content, onClose, onChangeTime, time, isControl, renderContentsOption } = props;
    const [activeChapter, setActiveChapter] = React.useState(null);

    const renderKeyword = (chapterID, keywords) => {
        let stringLen = 0;
        let result = [];
        for (let i = 0; i < keywords.length; i++) {
            stringLen = keywords[i].length + stringLen;
            if (activeChapter !== chapterID && i > 1) {
                if (stringLen > 37) {
                    result.push(<label className="Keyword Caption1">+{keywords.length - i}</label>);
                    break;
                }
            }
            result.push(<label className="Keyword Caption1">{keywords[i]}</label>);
        }

        return result;
    };

    const renderChapters = chapters => {
        let result = [];
        for (let i = 0; i < chapters.length; i++) {
            let nowTime = chapters[i].timestamp.split(':');
            let nowSeconds = +nowTime[0] * 60 * 60 + +nowTime[1] * 60 + +nowTime[2];
            let isActivate = false;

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

                if (i < chapters.length && nowSeconds <= time && nextSeconds > time) {
                    isActivate = true;
                }
            }

            result.push(
                <div
                    className={isActivate ? 'ChapterFrame Now' : 'ChapterFrame'}
                    onClick={e => {
                        e.stopPropagation();
                    }}
                >
                    <div className="MainFrame">
                        <div
                            className="SnapShotFrame"
                            onClick={e => {
                                if (isControl) onChangeTime(nowSeconds);
                            }}
                        >
                            <img className="SnapShot" src={chapters[i].info.thumbnail_url} />
                        </div>
                        <div className="BasicInformation">
                            <div className="TopContent">
                                <label
                                    className={isActivate ? 'Caption1 Time Now' : 'Caption1 Time'}
                                >
                                    {formatTimeHIS(nowSeconds, true)}
                                </label>
                                <button
                                    className={
                                        activeChapter !== chapters[i].id
                                            ? 'ExpandButton ButtonOff'
                                            : 'ExpandButton ButtonOn'
                                    }
                                    onClick={event => {
                                        if (activeChapter === chapters[i].id) {
                                            setActiveChapter(null);
                                        } else {
                                            setActiveChapter(chapters[i].id);
                                        }
                                    }}
                                >
                                    <ChevronDown size={24} color="#838D99" />
                                </button>
                            </div>
                            <label className="Title Body2">{chapters[i].title}</label>
                        </div>
                    </div>
                    <div
                        className={
                            activeChapter !== chapters[i].id
                                ? 'Keywords Collapse'
                                : 'Keywords Expand'
                        }
                    >
                        {renderKeyword(chapters[i].id, chapters[i].info.keywords)}
                    </div>
                    {activeChapter === chapters[i].id && (
                        <div className="Description Body2">{chapters[i].description}</div>
                    )}
                </div>,
            );
        }
        return result;
    };

    return (
        <>
            {isControl === true ? renderContentsOption('full') : renderContentsOption('textSkip')}
            <div className="ChaptersLayout" style={{ marginTop: isControl === true ? '72px' : '36px' }}>
                <div className="TopBorder"></div>
                <div className="Header">
                    <label className="Body1">Chapter Marked Video</label>
                    <CrossButton
                        size={24}
                        color="#596777"
                        onClick={e => {
                            onClose();
                            e.stopPropagation();
                        }}
                    />
                </div>
                <div className="ChaptersContainer">
                    {content.subContents && renderChapters(content.subContents)}
                </div>
            </div>
        </>
    );
};

export default ChapterToolBar;
