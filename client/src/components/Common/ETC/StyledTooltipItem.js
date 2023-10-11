import * as React from 'react';
import { StyledToolTip } from '../Style/CommonComponentStyle';

const StyledTooltipItem = props => {
    const { value, className,width } = props;

    const [isToolTipShow, setIsToolTipShow] = React.useState(false);
    const [toolTipContent, setToolTipContent] = React.useState('');

    const handleShowToolTip = (e) => {
        var target = e.target;
        setIsToolTipShow(false);
        setToolTipContent('');
        if (!target.matches('.isOverFlow') && !target.matches('.TextEllipsis')) return;
        if (target.scrollWidth > target.clientWidth) {
            setIsToolTipShow(true);
            setToolTipContent(target.textContent);
        }
    }

    const renderItem = value => {
        let item = (
            <div className={`isOverFlow TextEllipsis ${className}`} style={{width:width}}>{value}</div>
        );

        if (isToolTipShow === true) {
            item = (
                <StyledToolTip title={toolTipContent} arrow>
                    {item}
                </StyledToolTip>
            )
        };
        return item;
    }

    return (
        <>
            {value && (
                <div onMouseOver={e => handleShowToolTip(e)}>
                    {renderItem(value)}
                </div>
            )}
        </>
    )
};

export default StyledTooltipItem;