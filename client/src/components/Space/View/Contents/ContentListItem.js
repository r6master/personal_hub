import * as React from 'react';
import '../../Style/Spaces.css';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import * as types from '../../type';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { activateContent } from '../../socket';
import StyledTooltipItem from '../../../Common/ETC/StyledTooltipItem';

const ContentListItem = props => {
    const { content, onClick, handleNotificationOpen } = props;
    const space = useSelector(state => state.spaces.space);
    const [title, setTitle] = React.useState('');
    const [isCloseDropDown, setIsCloseDropDown] = React.useState(false);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const ref = React.useRef(null);

    React.useEffect(() => {
        setTitle(
            content.type !== types.AR_CAM_TOOL && content.type !== types.SCREEN_SHARE_TOOL
                ? content.title
                : `${content.first_name} ${content.last_name}'s Screen`,
        );
    }, [title]);

    React.useEffect(() => {
        setIsCloseDropDown(false);
    }, [content]);

    const handleActivateContent = async () => {
        activateContent(space.id, content.id);
    };

    const handleOpenCloseModal = (e) => {
        console.log(e);
        e.preventDefault();
        setIsCloseDropDown(true);
    }

    const handleClickOutside = (event) => {
        if (ref.current && !ref.current.contains(event.target)) {
            setIsCloseDropDown(false);
        }
    };

    React.useEffect(() => {
        document.addEventListener('click', handleClickOutside, true);
        document.addEventListener('contextmenu', handleClickOutside, true);
        return () => {
            document.removeEventListener('click', handleClickOutside, true);
            document.removeEventListener('contextmenu', handleClickOutside, true);
        };
    }, []);

    const renderThumbnail = (
        (content.thumbnail_url || (content.type === 'image' && content.url)) ?
            <div style={{ width: '24px', height: '24px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <img src={content.type === 'image' ? content.url : content.thumbnail_url} alt="thumbnail_image" style={{ maxWidth: '24px', maxHeight: '24px' }} cross-origin="use-credentials" />
            </div>
            :
            <div className="ContentIconBox">
                <ContentIcon type={content.type} size={24} />
            </div>
    )

    return (
        <>
            <div
                key={content.id}
                className={"ContentListItemBox " + (content.activate ? 'ContentActivate' : '')}
                onClick={handleActivateContent}
                onContextMenu={(e) => handleOpenCloseModal(e)}
            >
                {renderThumbnail}
                <div className="ContentTitleContainer">
                    <StyledTooltipItem value={title} className="TitleFrame Body2 " />
                    <StyledTooltipItem
                        value={`opened by ${content.user_id === currentUserID ? 'you' :
                            content.first_name + ' ' + content.last_name}`}
                        className={"Caption2 " + (content.activate === true ? 'UserSelect' : 'User')} />
                </div>
                {isCloseDropDown && (
                    <div className="ContentCloseModal" ref={ref}>
                        <div className="Item" onClick={null}>
                            {renderThumbnail}
                            <div className="Caption1 TitleFrame">{title}</div>
                        </div>
                        <div className="CloseDivider"></div>
                        <div
                            className="Body1 CloseButton"
                            onClick={e => {
                                e.stopPropagation();
                                onClick(content.id);
                            }}
                        >
                            Close
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};
export default ContentListItem;
