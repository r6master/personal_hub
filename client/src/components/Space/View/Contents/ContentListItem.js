import * as React from 'react';
import '../../Style/Spaces.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { notifyActivateContent, notifyCloseContent, notifyOpenContent, notifyWindowActivate, notifyWindowAdd, notifyWindowRemove } from '../../socket';
import StyledTooltipItem from '../../../Common/ETC/StyledTooltipItem';
import { Popover } from '@mui/material';
import { setSpaceActivatedContent } from '../../../../actions';

const ContentListItem = props => {
    const { content, onClick, isControl } = props;
    const dispatch = useDispatch();
    const space = useSelector(state => state.space);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);

    const [title, setTitle] = React.useState('');
    const ref = React.useRef(null);
    const [isActivate, setIsActivate] = React.useState(false);
    const currentUserID = useSelector(state => state.current_user.data.id);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const open = Boolean(anchorEl);

    const handleCloseModalOpen = event => {
        event.preventDefault();
        setAnchorEl(event.currentTarget);
    };
    const handleClose = e => {
        setAnchorEl(null);
    };

    React.useEffect(() => {
        if (content.isActivated) {
            dispatch(setSpaceActivatedContent(content));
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
        if(content.info.id  === space.active_content)return
        if (open) return;
        let newWindow
        let active_window = windowInfo.active_window
        if (content.info.id === space.active_content) {
            if (isIOS) {
                handleCloseModalOpen(e);
            }
            setIsActivate(!isActivate);
        }

        // create new window object
        for (let key of Object.keys(windowInfo.ratio)){
            if(Object.keys(windowInfo.ratio).length === 1) {
                active_window = 0
            }
            if(parseInt(key) === active_window){
                newWindow = {
                    ...newWindow,
                     [key]:{ content_id: content.info.id, ratio: windowInfo.ratio[key]}
                }
  
         } else {
            newWindow = {
                ...newWindow,
                 [key]: {content_id: windowInfo.contents[key], ratio: windowInfo.ratio[key]}
            }
       
         }
        }
            
        

        if (isControl) {
            const windowContentIndex = getWindowContentIndex(content.info.id)

            if(windowContentIndex !== -1){
                notifyWindowActivate(windowContentIndex)
            } else{
                notifyWindowAdd(active_window,active_window, newWindow)
            }
            notifyActivateContent(active_window, content.info.id);
        }
            dispatch(setSpaceActivatedContent(content));
    };

    

    let isIOS =
        /iPad|iPhone|iPod/.test(navigator.platform) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    const getWindowContentIndex = (contentId) => {
      const isWindowContent = Object.keys(windowInfo.contents).findIndex(contentIndex=>{
           return windowInfo.contents[contentIndex] === contentId
        }) 
        return isWindowContent
    }

    const renderThumbnail = (
        <div className="ContentIconBox">
            <ContentIcon type={content.info.type} size={24} />
        </div>
    );

    const handleContentClose = (content) => {
        const content_id = content.info.id
        const windowContentIndex = getWindowContentIndex(content.info.id)
        let remainingContents = space.contents.filter(element => element.info.id !== content_id);
        const activateContent = remainingContents[remainingContents.length - 1].info.id;
        
        let windows = {
            [0]: {
                ratio: 1,
            },
        };
     
        let space_content_id = null;

        for (let key of Object.keys(windowInfo.contents)) {
            if (windowInfo.contents[key] !== content_id && Object.keys(windowInfo.contents).length >= 2) {
                space_content_id = windowInfo.contents[key];
            } else{
                space_content_id = activateContent
            }
        }

        if(space_content_id){
            windows[0]['content_id'] = space_content_id;
        }
        if(windowContentIndex === -1){
            notifyCloseContent(0, content_id);
        } else {
            notifyCloseContent(0, content_id);
            notifyWindowRemove(windowContentIndex, 0, windows);
        }

        // update state and propagate
        console.log(`split screen closed`);
    }
    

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
