/* eslint-disable */
import * as React from 'react';
import '../Style/Contents.css';
import { getLocalTime } from '../../../utils/getLocalTime';
import ContentIcon from '../../Common/ETC/ContentIcon';
import numberFormatter from '../../../utils/numberFormatter';

const ContentBox = props => {
    const { content, onDoubleClick, onClick, selectContent } = props;

    return (
        <>
            {content && (
                <div
                    className={'ContentBoxFrame'}
                    onClick={() => {
                        if (selectContent && selectContent.id === content.id) onClick(null);
                        else onClick(content);
                    }}
                    onDoubleClick={() => onDoubleClick(content)}
                >
                    <div className="ContentBox">
                        {content.thumbnail_url ? (
                            <img src={content.thumbnail_url} />
                        ) : (
                            <div>
                                <ContentIcon type={content.type} size={32} />
                            </div>
                        )}
                    </div>
                    <label
                        className={
                            selectContent && selectContent.id === content.id
                                ? 'Body1 ContentTitle ContentTitleFrameActivate'
                                : 'Body1 ContentTitle'
                        }
                    >
                        {content.title}
                    </label>
                    <div className="Info Caption1">{`${
                        getLocalTime(content.time_created).fullDate
                    }`}</div>
                    <div className="Info Caption1">
                        {content.size && numberFormatter(content.size, 2)}
                    </div>
                </div>
            )}
        </>
    );
};

export default ContentBox;
