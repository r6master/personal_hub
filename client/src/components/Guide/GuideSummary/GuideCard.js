import React from 'react';
import '../Style/Guide.css';

function GuideCard(props) {
    const { title, titleIcon, content, borderColor } = props;
    return (
        <div className="GuideCard" style={{ borderLeft: `0.5rem solid ${borderColor}` }}>
            <div className="H8 CardHead">
                {titleIcon}
                {title}
            </div>
            {content}
        </div>
    );
}

export default GuideCard;
