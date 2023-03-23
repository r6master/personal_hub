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
    const space = useSelector(state => state.space);
    const [title, setTitle] = React.useState('');
    const [isCloseDropDown, setIsCloseDropDown] = React.useState(false);
    const ref = React.useRef(null);
    const [isActivate, setIsActivate] = React.useState(false);
    const currentUserID = useSelector(state => state.current_user.data.id);
    // const [isImgError, setIsImgError] = React.useState(false);

    React.useEffect(() => {
        let title = '';
        if (content.info.type === types.AR_CAM_TOOL) {
            title = `${content.openBy.name}'s Cam`;
        } else if (content.info.type === types.SCREEN_SHARE_TOOL) {
            title = `${content.openBy.name}'s Screen`;
        } else {
            title = content.info.title;
        }
        setTitle(title);
    }, [title, content]);

    React.useEffect(() => {
        setIsCloseDropDown(false);
    }, [content]);

    React.useEffect(() => {
        setIsActivate(false);
    }, [content && content.isActivated]);

    const handleActivateContent = async () => {
        if (content.isActivated) {
            setIsActivate(!isActivate);
        }
        activateContent(space.info.id, content.id);
    };

    const handleOpenCloseModal = e => {
        e.preventDefault();
        setIsCloseDropDown(true);
    };

    const handleClickOutside = event => {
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

    const renderThumbnail =
        // isImgError === false && (content.info.thumbnailUrl || (content.info.type === 'image' && content.info.url)) ? (
        //     <div
        //         style={{
        //             width: '24px',
        //             height: '24px',
        //             display: 'flex',
        //             justifyContent: 'center',
        //             alignItems: 'center',
        //         }}
        //     >
        //         <img
        //             src={
        //                 content.info.type === 'image' ? content.info.url : content.info.thumbnailUrl
        //             }
        //             alt="thumbnail_image"
        //             style={{ maxWidth: '24px', maxHeight: '24px' }}
        //             cross-origin="use-credentials"
        //             onError={() => setIsImgError(true)}
        //         />
        //     </div>
        // ) : (
        <div className="ContentIconBox">
            <ContentIcon type={content.info.type} size={24} />
        </div>
    // );
    var timer;
    const touchstart = e => {
        e.preventDefault();
        if (!timer) {
            timer = setTimeout(() => handleOpenCloseModal(e), 800);
        }
    };

    const touchend = () => {
        //stops short touches from firing the event
        if (timer) {
            clearTimeout(timer);
            timer = null;
        }
    };

    return (
        <>
            <div
                key={content.id}
                className={'ContentListItemBox ' + (content.isActivated ? 'ContentActivate' : '')}
                onClick={handleActivateContent}
                onContextMenu={e => handleOpenCloseModal(e)}
                onTouchStart={touchstart}
                onTouchEnd={touchend}
            >
                {renderThumbnail}
                <div className="ContentTitleContainer">
                    <StyledTooltipItem value={title} className="TitleFrame Body2 " />
                    <StyledTooltipItem
                        value={`opened by ${content.openBy.id === currentUserID ? 'you' : content.openBy.name
                            }`}
                        className={
                            'Caption2 ' + (content.isActivated === true ? 'UserSelect' : 'User')
                        }
                    />
                </div>
                {isCloseDropDown && (
                    <div className="ContentCloseModal" ref={ref}>
                        <div className="Item" onClick={null}>
                            {renderThumbnail}
                            <div className="Caption1 TitleFrame">{title}</div>
                        </div>
                        {space.users.controller === currentUserID ? (
                            <>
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
                            </>
                        ) : null}
                    </div>
                )}
            </div>
        </>
    );
};
export default ContentListItem;
