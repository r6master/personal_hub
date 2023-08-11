import * as React from 'react';
import '../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { notifyActivateContent, notifyCloseContent, notifyOpenContent, notifyWindowActivate, notifyWindowRemove } from '../../socket';
import StyledTooltipItem from '../../../Common/ETC/StyledTooltipItem';
import { Popover } from '@mui/material';
import { setSpaceActivatedContent } from '../../../../actions';
import { findWindowContentIndex } from '../../../../utils/getWindowInfo';
import { isMobile } from 'react-device-detect';

const ContentListItem = props => {
    const { content, isControl, setIsContentClosing } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);

    const [title, setTitle] = React.useState('');
    const ref = React.useRef(null);
    const [isActivate, setIsActivate] = React.useState(false);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const open = Boolean(anchorEl);
    const closingRef = React.useRef(false);
    const timerRef = React.useRef(null);
    
    const handleCloseModalOpen = event => {
        event.preventDefault();
        setAnchorEl(event.currentTarget);
    };
    const handleClose = e => {
        setAnchorEl(null);
    };

    React.useEffect(() => {
        if (content.isActivated) {
            dispatch(setSpaceActivatedContent(content.info.id));
        }
    }, []);

    React.useEffect(() => {
        let title = '';
        if (content.info.type === types.AR_CAM_TOOL) {
            title = `${content.open_by.first_name} ${content.open_by.last_name}'s Cam`;
        } else if (content.info.type === types.SCREEN_SHARE_TOOL) {
            title = `${content.open_by.first_name} ${content.open_by.last_name}'s Screen`;
        } else {
            title = content.info.title;
        }
        setTitle(title);
    }, [title, content]);

    React.useEffect(() => {
        setIsActivate(false);
    }, [content && content.isActivated]);

    const handleActivateContent = async e => {
     
        if (open) return;
        let targetWindow  

        if (content.info.id === space.active_content) {
            if (isIOS || isMobile) {
                handleCloseModalOpen(e);
            }
            setIsActivate(!isActivate);
        }

               if(content.info.id  === space.active_content)return
        if (isControl) {
            const windowContentIndex = findWindowContentIndex(windowInfo.contents,content.info.id)
            
            if(windowContentIndex !== -1){
                // active할 content가 window contents에 포함되어 있을 때
                targetWindow = parseInt(windowContentIndex,10)
                notifyActivateContent(windowContentIndex, content.info.id)
            } else{
                // 
                targetWindow = parseInt(windowInfo.active_window,10)
                notifyActivateContent(targetWindow, content.info.id)
            }
          
        }
            dispatch(setSpaceActivatedContent(content.info.id, targetWindow));
    };

    

    let isIOS =
        /iPad|iPhone|iPod/.test(navigator.platform) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);


    const renderThumbnail = (
        <div className="ContentIconBox">
            <ContentIcon type={content.info.type} size={24} />
        </div>
    );

    const handleContentClose = (content) => {
        const content_id = content.info.id
        const windowContentIndex = findWindowContentIndex(windowInfo.contents,content.info.id)
        let remainingContents = space.contents.filter(element => element.info.id !== content_id);
        const activateContent = remainingContents[remainingContents.length - 1];
        
        let windows = {
            [0]: {
                ratio: 1,
            },
        };
    
        let space_content_id = null;

        // 콘텐트 종료후 activate되야 할 space_content_id
        for (let key of Object.keys(windowInfo.contents)) {
            if (windowInfo.contents[key] !== content_id && Object.keys(windowInfo.contents).length >= 2) {
                space_content_id = windowInfo.contents[key];
            } else{
                space_content_id = activateContent?.info.id ? activateContent.info.id : null
            }
        }

        if(space_content_id){
            windows[0]['space_content_id'] = space_content_id;
        }
        if(windowContentIndex === -1){
            notifyCloseContent(null, content_id);

        } else {
            // 
            notifyCloseContent(windowContentIndex, content_id);
            notifyActivateContent(windowContentIndex, null)
            dispatch(setSpaceActivatedContent(null, windowContentIndex));
        }
   
        timerRef.current = setInterval(checkContent, 100, content_id);
        console.log(timerRef.current)
    }

    function checkContent(content_id) {
        if (space?.contents?.find(el =>{
                console.log(el.info.id);
            return el.info.id == content_id})){
        console.log(timerRef.current)
            closingRef.current = true;
      
        } else {
            closingRef.current = false;
        }
    }

    React.useEffect(() => {
        if (closingRef.current == false) {
            console.log(timerRef.current)
            setIsContentClosing(false);
            clearInterval(timerRef.current);
        }
    }, [JSON.stringify(space.contents)])
    

    return (
        <>
            <div
                key={content.info.id}
                className={
                    'ContentListItemBox ' +
                    (content.info.id === space.active_content ? 'ContentActivate' : '')
                }
                onClick={handleActivateContent}
                onContextMenu={e => handleCloseModalOpen(e)}
            >
                {renderThumbnail}
                <div className="ContentTitleContainer">
                    <StyledTooltipItem value={title} className="TitleFrame Body2 " />
                    <StyledTooltipItem
                        value={`opened by ${
                            content.open_by.id === currentUserID
                                ? 'you'
                                : `${content.open_by.first_name} ${content.open_by.last_name}`
                        }`}
                        className={
                            'Caption2 ' +
                            (content.info.id === space.active_content ? 'UserSelect' : 'User')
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
                        {space.controller === currentUserID ? (
                            <>
                                <div className="CloseDivider"></div>
                                <div
                                    className="Body1 CloseButton"
                                    onClick={e => {
                                        e.stopPropagation();
                                        // onClick(content.info.id);
                                        if (Object.keys(windowInfo.ratio).length > 1 && Object.values(windowInfo.contents).indexOf(content.info.id) !== -1) {
                                            setIsContentClosing(true);
                                            closingRef.current = true;
                                        }
                                        handleContentClose(content)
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
