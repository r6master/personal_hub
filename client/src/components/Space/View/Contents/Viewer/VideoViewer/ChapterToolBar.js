import * as React from 'react';
import '../../../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import CrossButton from '../../../../../Common/Button/Cross';

const ChapterToolBar = props => {
    const { content } = props;
    React.useEffect(() => {
        console.log(content.data.chapters);
    }, []);
    return (
        <div className="ChaptersLayout">
            <div className="TopBorder"></div>
            <div className="Header">
                <label className="Body1">Chapter Marked Video</label>
                <CrossButton size={24} color='#596777'/>
            </div>
            <div className='ChaptersContainer'>
            {content.data.chapters.map(chapter => {
                return (
                    <div className="ChapterFrame">
                        <div className="TopData">
                            <label className='Caption1'>{chapter.timestamp}</label>
                            <button></button>
                        </div>
                        <div className="SnapShotFrame"></div>
                        <label>{chapter.title}</label>
                        <div className="keywords"></div>
                        <div>{chapter.discription}</div>
                    </div>
                );
            })}
            </div>
        </div>
    );
};

export default ChapterToolBar;
