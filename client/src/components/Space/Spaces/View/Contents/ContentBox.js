import * as React from 'react';
import '../../../Style/Spaces.css';
import FileIcon from '../../../../Common/Icon/File';

const ContentBox = props => {
    const { content, onDoubleClick, onClick } = props;

    return (
        <div
            className="ContentBoxFrame"
            onClick={() => {
                onClick(content.type, content.id);
                console.log(content);
            }}
            onDoubleClick={() => onDoubleClick(content.id)}
        >
            <div className="ContentBox">
                <FileIcon size={60} />
                <div className="ContentExtension">
                    {content.extension && content.extension.toUpperCase()}
                </div>
            </div>
            <div className="ContentTitle">{content.title}</div>
            <div className="ContentCreator">{`${content.first_name} ${content.last_name}`}</div>
        </div>
    );
};

export default ContentBox;
