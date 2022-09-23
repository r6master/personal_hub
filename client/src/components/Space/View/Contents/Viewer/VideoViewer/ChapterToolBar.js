import * as React from 'react';
import '../../../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import CrossButton from '../../../../../Common/Button/Cross';
import { formatTimeHIS } from '../../../../../../utils/formatTime';
import ChevronDown from '../../../../../Common/Icon/ChevronDown';

const ChapterToolBar = props => {
    const { content, onClose, onChangeTime } = props;
    const [activeChapter, setActiveChapter] = React.useState(null);

    React.useEffect(() => {}, []);

    const renderKeyword = (chapterID, keywords) => {
        let result = [];
        for (let i = 0; i < keywords.length; i++) {
            if (activeChapter !== chapterID && i > 1) {
                if (keywords[i].length >= 7) {
                    result.push(<label className="Keyword Caption1">+{keywords.length - i}</label>);
                    break;
                }
            }
            result.push(<label className="Keyword Caption1">{keywords[i]}</label>);
        }

        return result;
    };

    return (
        <div className="ChaptersLayout">
            <div className="TopBorder"></div>
            <div className="Header">
                <label className="Body1">Chapter Marked Video</label>
                <CrossButton size={24} color="#596777" onClick={onClose} />
            </div>
            <div className="ChaptersContainer">
                {content.data.chapters
                    .sort((a, b) => {
                        return a.timestamp - b.timestamp;
                    })
                    .map(chapter => {
                        var time = chapter.timestamp.split(':');
                        var seconds = +time[0] * 60 * 60 + +time[1] * 60 + +time[2];
                        return (
                            <div
                                className={
                                    activeChapter !== chapter.id
                                        ? 'ChapterFrame'
                                        : 'ChapterFrame Expand'
                                }
                            >
                                <div className="TopFrame">
                                    <label className="Caption1 Time">
                                        {formatTimeHIS(seconds, true)}
                                    </label>
                                    <button
                                        className={
                                            activeChapter !== chapter.id
                                                ? 'ExpandButton ButtonOff'
                                                : 'ExpandButton ButtonOn'
                                        }
                                        onClick={event => {
                                            event.stopPropagation();
                                            if (activeChapter === chapter.id) {
                                                setActiveChapter(null);
                                            } else {
                                                setActiveChapter(chapter.id);
                                            }
                                        }}
                                    >
                                        <ChevronDown size={24} color="#838D99" />
                                    </button>
                                </div>
                                <div
                                    className="SnapShotFrame"
                                    onClick={() => {
                                        onChangeTime(seconds);
                                    }}
                                >
                                    <img className="SnapShot" src={chapter.info.thumbnail_url} />
                                </div>
                                <label className="Title Headline">{chapter.title}</label>
                                <div
                                    className={
                                        activeChapter !== chapter.id
                                            ? 'Keywords Collapse'
                                            : 'Keywords Expand'
                                    }
                                >
                                    {renderKeyword(chapter.id, chapter.info.keywords)}
                                </div>
                                {activeChapter === chapter.id && (
                                    <div className="Description Body2">{chapter.description}</div>
                                )}
                            </div>
                        );
                    })}
            </div>
        </div>
    );
};

export default ChapterToolBar;
