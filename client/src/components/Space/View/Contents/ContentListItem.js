import * as React from 'react';
import '../../Style/Spaces.css';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import * as types from '../../type';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { activateContent } from '../../socket';
import StyledTooltipItem from '../../../Common/ETC/StyledTooltipItem';
import { Popover } from '@mui/material';

const ContentListItem = props => {
    const { content, onClick, handleNotificationOpen } = props;
    const space = useSelector(state => state.space);
    const [title, setTitle] = React.useState('');
    const [isCloseDropDown, setIsCloseDropDown] = React.useState(false);
    const ref = React.useRef(null);
    const [isActivate, setIsActivate] = React.useState(false);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const open = Boolean(anchorEl);

    const handleCloseModalOpen = event => {
        event.preventDefault();
        // event.stopPropagation();
        setAnchorEl(event.currentTarget);
    };
    const handleClose = e => {
        // e.preventDefault();
        setAnchorEl(null);
    };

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

    const handleActivateContent = async e => {
        if (open) return;
        if (content.isActivated) {
            if (isIOS) {
                handleCloseModalOpen(e);
            }
            setIsActivate(!isActivate);
        }
        activateContent(space.info.id, content.id);
    };

    const handleOpenCloseModal = e => {
        e.preventDefault();
        setIsCloseDropDown(true);
    };
    let isIOS =
        /iPad|iPhone|iPod/.test(navigator.platform) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    // const handleClickOutside = event => {
    //     if (ref.current && !ref.current.contains(event.target)) {
    //         // setIsCloseDropDown(false);
    //         setAnchorEl(null);
    //     }
    // };

    // React.useEffect(() => {
    //     document.addEventListener('click', handleClickOutside, true);
    //     document.addEventListener('contextmenu', handleClickOutside, true);
    //     return () => {
    //         document.removeEventListener('click', handleClickOutside, true);
    //         document.removeEventListener('contextmenu', handleClickOutside, true);
    //     };
    // }, []);

    const renderThumbnail = (
        <div className="ContentIconBox">
            <ContentIcon type={content.info.type} size={24} />
        </div>
    );
    // var timer;
    // const touchstart = e => {
    //     // e.preventDefault();
    //     if (!timer) {
    //         console.log(e);
    //         if (window.webkit) {
    //             window.webkit.messageHandlers.messageLog.postMessage('tab');
    //         }
    //         timer = setTimeout(() => {
    //             // setAnchorEl(e.target);
    //             console.log(e.target);
    //             if (window.webkit) {
    //                 window.webkit.messageHandlers.messageLog.postMessage('longtab');
    //             }
    //         }, 1000);
    //     }
    // };

    // const touchend = e => {
    //     // e.preventDefault();
    //     //stops short touches from firing the event
    //     if (timer) {
    //         setAnchorEl(e.target);
    //         if (window.webkit) {
    //             window.webkit.messageHandlers.messageLog.postMessage('tab end');
    //         }
    //         clearTimeout(timer);
    //         timer = null;
    //     }
    // };

    return (
        <>
            <div
                key={content.id}
                className={'ContentListItemBox ' + (content.isActivated ? 'ContentActivate' : '')}
                onClick={handleActivateContent}
                onContextMenu={e => handleCloseModalOpen(e)}
                // onTouchStart={touchstart}
                // onTouchEnd={touchend}
            >
                {renderThumbnail}
                <div className="ContentTitleContainer">
                    <StyledTooltipItem value={title} className="TitleFrame Body2 " />
                    <StyledTooltipItem
                        value={`opened by ${
                            content.openBy.id === currentUserID ? 'you' : content.openBy.name
                        }`}
                        className={
                            'Caption2 ' + (content.isActivated === true ? 'UserSelect' : 'User')
                        }
                    />
                </div>
                <Popover
                    sx={{
                        left: '8px',
                    }}
                    ref={ref}
                    PaperProps={{
                        sx: {
                            padding: '8px',
                            gap: '8px',
                            borderRadius: '12px',
                            boxShadow: ' 0px 1px 8px rgba(0, 0, 0, 0.13)',
                        },
                    }}
                    open={open}
                    anchorEl={anchorEl}
                    onClose={handleClose}
                    anchorOrigin={{
                        vertical: 'top',
                        horizontal: 'right',
                    }}
                >
                    <div className="ContentCloseModal">
                        <div className="Item" onClick={null}>
                            {renderThumbnail}
                            <div className="Body1 TitleFrame">{title}</div>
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
                </Popover>
            </div>
        </>
    );
};
export default ContentListItem;
