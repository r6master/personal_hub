/* eslint-disable */
import React from 'react';
import { Tooltip } from '@mui/material';
import '../../../Style/Spaces.css';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../../../utils/auth';
import * as types from '../../../type';
import ContentIcon from '../../../../Common/ETC/ContentIcon';

const ContentListItem = props => {
    const { content, onClick, handleNotificationOpen } = props;
    const space = useSelector(state => state.spaces.space);
    const [title, setTitle] = React.useState('');
    const [isActivate, setIsActivate] = React.useState(false);

    React.useEffect(() => {
        setTitle(
            content.type !== types.AR_CAM_TOOL
                ? content.title
                : `${content.first_name} ${content.last_name}`,
        );
    }, [title]);

    React.useEffect(() => {
        setIsActivate(false);
    }, [content && content.activate]);

    const handleActivateContent = async () => {
        if (content.activate) {
            setIsActivate(!isActivate);
        }

        const request = await axios.put(
            '/api/space_content_activate',
            { space_id: space.id, id: content.id },
            await checkTokenExpire(),
        );
        const { is_success, message } = request.data;

        if (!is_success) {
            handleNotificationOpen(message, 'error');
        }
    };

    return (
        <>
            <div
                key={content.id}
                className={content.activate ? 'ContentContainerActivate' : 'ContentContainer'}
                onClick={handleActivateContent}
            >
                <ContentIcon type={content.type} size={20}/>
                <div className="ContentTitleContainer">
                    <Tooltip title={title}>
                        <div className="TitleFrame">{title}</div>
                    </Tooltip>
                    <Tooltip title={content.first_name + ' ' + content.last_name}>
                        <label className="Caption2 User">
                            opened by {content.first_name + ' ' + content.last_name}
                        </label>
                    </Tooltip>
                </div>
                {content.activate && isActivate && (
                    <div className="ContentCloseModal">
                        <div className="Item" onClick={null}>
                        <ContentIcon type={content.type} size={20}/>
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
