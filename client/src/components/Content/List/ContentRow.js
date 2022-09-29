import * as React from 'react';
import '../Style/Contents.css';
import { getLocalTime } from '../../../utils/getLocalTime';
import { Tooltip } from '@mui/material';
import ContentIcon from '../../Common/ETC/ContentIcon';
import numberFormatter from '../../../utils/numberFormatter';

const ContentRow = props => {
    const { content, onClick, selectContent, onDoubleClick } = props;

    return (
        <>
            {content && (
                <div
                    className={
                        selectContent && selectContent.id === content.id
                            ? 'ContentRowFrame Active'
                            : 'ContentRowFrame'
                    }
                    onClick={() => {
                        if (selectContent && selectContent.id === content.id) onClick(null);
                        else onClick(content);
                    }}
                    onDoubleClick={() => onDoubleClick(content)}
                >
                    <div>
                        <ContentIcon
                            type={content.type}
                            size={48}
                        />
                        <div className="TitleInfoFrame">
                            <Tooltip title={content.title}>
                                <label className="Title Body1">{content.title}</label>
                            </Tooltip>
                            {content.size && (
                                <label className="Caption1">
                                    {content.size && numberFormatter(content.size, 2)}
                                </label>
                            )}
                        </div>
                    </div>
                    <div className="InfoFrame">
                        <label className="Name Caption1">{`${content.first_name} ${content.last_name}`}</label>
                        <label className="Date Caption1">{`${
                            getLocalTime(content.time_created).daysAgo
                        }`}</label>
                    </div>
                </div>
            )}
        </>
    );
};

export default ContentRow;
