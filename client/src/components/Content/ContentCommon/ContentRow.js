import * as React from 'react';
import './ContentCommon.css';
import { getLocalTime } from '../../../utils/getLocalTime';
import ContentIcon from '../../Common/Icon/ContentIcon';
import { formatDiskSize } from '../../../utils/numberFormatter';

const ContentRow = props => {
    const { content, onClick, selectContent, onDoubleClick, columns } = props;
    const [isSelected, setIsSelected] = React.useState(false);

    React.useEffect(() => {
        if (selectContent && selectContent.id === content.id) {
            setIsSelected(true);
        } else {
            setIsSelected(false);
        }
    }, [selectContent, content]);

    const handleClick = () => {
        if(!onClick) return;

        if (isSelected === true) onClick(null);
        else onClick(content);
    }

    const handleDoubleClick = () => {
        if(!onDoubleClick) return;
        onDoubleClick(content);
    }

    const findColumn = (column) => {
        if(!columns) return false;
        
        const result = columns.find((element) => element.toLowerCase() === column.toLowerCase());

        if(result.length === 0) {
            return false;
        } else {
            return true;
        }
    }

    return (
        <div
            className="ContentRow"
            onClick={handleClick}
            onDoubleClick={handleDoubleClick}
        >
            <div className="ContentIconBox">
                <ContentIcon type={content.type} size={32} />
            </div>
            <div className="ContentInfoBox">
                <label className='TextBold'>{content.title}</label>
                <label className='SmallTextDark'>{content.size && formatDiskSize(content.size, 1)}</label>
            </div>
            {findColumn('username') && (
                <label className='UserName TextGrey'>{`${content.first_name} ${content.last_name}`}</label>
            )}
            {findColumn('date') && (
                <label className='Date TextGrey'>{`${getLocalTime(content.time_created).daysAgo}`}</label>
            )}
        </div>
    );
};

export default ContentRow;
