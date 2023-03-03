import * as React from 'react';
import { Tooltip } from '@mui/material';
import '../../Style/Spaces.css';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import * as types from '../../type';
import ContentIcon from '../../../Common/ETC/ContentIcon';
import { activateContent } from '../../socket';

const ContentListItem = props => {
    const { content, onClick, handleNotificationOpen } = props;
    const space = useSelector(state => state.space);
    const [title, setTitle] = React.useState('');
    const [isActivate, setIsActivate] = React.useState(false);
    const currentUserID = useSelector(state => state.current_user.data.id);

    React.useEffect(() => {
        setTitle(
            content.info.type !== types.AR_CAM_TOOL && content.info.type !== types.SCREEN_SHARE_TOOL
                ? content.info.title
                : `${content.info.first_name} ${content.info.last_name} Cam`,
        );
    }, [title]);

    React.useEffect(() => {
        setIsActivate(false);
    }, [content && content.isActivated]);

    const handleActivateContent = async () => {
        if (content.isActivated) {
            setIsActivate(!isActivate);
        }
        activateContent(space.info.id, content.id);
    };

    return (
        <>
            <div
                key={content.id}
                className={content.isActivated ? 'ContentContainerActivate' : 'ContentContainer'}
                onClick={handleActivateContent}
            >
                <ContentIcon type={content.info.type} size={20} />
                <div className="ContentTitleContainer">
                    <Tooltip title={title}>
                        <div className="TitleFrame">{title}</div>
                    </Tooltip>
                    <Tooltip title={content.openBy.name}>
                        <label className="Caption2 User">
                            opened by {content.openBy.name}
                        </label>
                    </Tooltip>
                </div>
                {content.isActivated && isActivate && (
                    <div className="ContentCloseModal">
                        <div className="Item" onClick={null}>
                            <ContentIcon type={content.info.type} size={20} />
                            <Tooltip title={title}>
                                <div className="Caption1 TitleFrame">{title}</div>
                            </Tooltip>
                        </div>
                        <div
                            className="Body2 CloseButton"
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
