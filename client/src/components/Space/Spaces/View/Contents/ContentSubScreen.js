import React from 'react';
import { Tooltip } from '@mui/material';
import '../../../Style/Spaces.css';
import CamIcon from '../../../../Common/Icon/Cam';
import TrashIcon from '../../../../Common/Button/Trash';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../../../utils/auth';
import * as types from '../../type';
import PDF from '../../../../Common/Icon/PDFContent';
import Model from '../../../../Common/Icon/3DContent';
import NoContent from '../../../../Common/Icon/NoContent';
import GIF from '../../../../Common/Icon/GIFContent';
import PNG from '../../../../Common/Icon/PNGContent';
import JPG from '../../../../Common/Icon/JPGContent';
import ZIP from '../../../../Common/Icon/ZIPContent';
import { updateSpaceContent } from '../../../../../actions';
import { useDispatch } from 'react-redux';

const ContentSubScreen = props => {
    const dispatch = useDispatch();
    const { content, onClick, currentUser, handleNotificationOpen } = props;
    const space = useSelector(state => state.spaces.space);
    const [title, setTitle] = React.useState('');

    React.useEffect(() => {
        setTitle(
            content.type !== types.AR_CAM_TOOL
                ? content.title
                : `${content.first_name} ${content.last_name}`,
        );
    }, [title]);

    const handleActivateContent = async () => {
        const request = await axios.put(
            '/api/space_content_activate',
            { space_id: space.id, id: content.id },
            await checkTokenExpire(),
        );
        const { is_success, message, result } = request.data;

        if (!is_success) {
            handleNotificationOpen(message, 'error');
        }
    };

    const renderContentIcon = content => {
        if (content.type === 'model') {
            return <Model size={40} />;
        }
        if (content.type === 'camera') {
            return <CamIcon size={24} />;
        }

        switch (content.extension) {
            case 'pdf':
                return <PDF size={40} />;
            case 'gif':
                return <GIF size={40} />;
            case 'png':
                return <PNG size={40} />;
            case 'jpg':
                return <JPG size={40} />;
            case 'zip':
                return <ZIP size={40} />;
            default:
                return <NoContent size={40} />;
        }
    };

    return (
        <div
            key={content.id}
            className={
                content.activate ? 'ContentScreenContainerActivate' : 'ContentScreenContainer'
            }
        >
            <div className="ContentScreen" onClick={handleActivateContent}>
                {content.screenShot && <img src={content.screenShot} alt={'Screenshot'} />}
            </div>
            <div className="ContentScreenTitleContainer">
                <div className="Icon">{renderContentIcon(content)}</div>
                <Tooltip title={title}>
                    <div className="TitleFrame">{title}</div>
                </Tooltip>
                <div className="Icon">
                    {content.user_id === currentUser && (
                        <TrashIcon
                            size={18}
                            color={ColorTypes.ICON_GRAY}
                            onClick={() => onClick(content.id)}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};
export default ContentSubScreen;
