import * as React from 'react';
import '../../Style/Space.css';
import { getLocalTime } from '../../../../utils/getLocalTime';
import numberFormatter from '../../../../utils/numberFormatter';
import ContentIcon from '../../../Common/ETC/ContentIcon';

const ContentBox = props => {
    const { content, onDoubleClick, onClick, selectContent } = props;

    return (
        <>
            {content && (
                <div
                    className={'ContentBoxFrame'}
                    onClick={() => {
                        // if (selectContent) onClick(null);
                        // else onClick(content);
                        onClick(content);
                    }}
                    onDoubleClick={() => onDoubleClick(content)}
                >
                    <div
                        className={
                            content.thumbnail_url
                                ? 'ContentBox ContentBoxWithoutBorder'
                                : 'ContentBox'
                        }
                    >
                        {content.thumbnail_url ? (
                            <img src={content.thumbnail_url} />
                        ) : (
                            <ContentIcon type={content.type} size={32} />
                        )}
                    </div>
                    <label
                        className={
                            selectContent && selectContent.id === content.id
                                ? 'Body2 ContentTitle ContentTitleFrameActivate'
                                : 'Body2 ContentTitle'
                        }
                    >
                        {content.title}
                    </label>
                    <div className="Info Caption2">{`${
                        getLocalTime(content.time_created).fullDate
                    }`}</div>
                    <div className="Info Caption2">
                        {content.size && numberFormatter(content.size, 2)}
                    </div>
                </div>
            )}
        </>
    );
};

export default ContentBox;
