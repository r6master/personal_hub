import React from 'react';
import { Tooltip } from '@mui/material';
import '../../../Style/Spaces.css';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../../../utils/auth';
import * as types from '../../type';
import NoContent from '../../../../Common/Icon/NoContent';
import ImageIcon from '../../../../Common/Icon/Image';
import Model3DIcon from '../../../../Common/Icon/Model3D';
import PdfIcon from '../../../../Common/Icon/Pdf';
import CameraRedIcon from '../../../../Common/Icon/CameraRed';
import Zipcon from '../../../../Common/Icon/Zip';
import { useDispatch } from 'react-redux';

const ContentSubScreen = props => {
    const dispatch = useDispatch();
    const { content, onClick, currentUser, handleNotificationOpen } = props;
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

    const handleActivateContent = async () => {
        if (content.activate) {
            setIsActivate(!isActivate);
        }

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
            return <Model3DIcon />;
        }
        if (content.type === 'camera') {
            return <CameraRedIcon />;
        }

        switch (content.extension) {
            case 'pdf':
                return <PdfIcon />;
            case 'gif':
                return <ImageIcon />;
            case 'png':
                return <ImageIcon />;
            case 'jpg':
                return <ImageIcon />;
            case 'zip':
                return <Zipcon />;
            default:
                return <NoContent size={24} />;
        }
    };

    return (
        <>
            <div
                key={content.id}
                className={content.activate ? 'ContentContainerActivate' : 'ContentContainer'}
                onClick={handleActivateContent}
            >
                {renderContentIcon(content)}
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
                            {renderContentIcon(content)}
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
export default ContentSubScreen;
