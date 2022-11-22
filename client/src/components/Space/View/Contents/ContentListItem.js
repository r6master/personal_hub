import React from 'react';
import { Tooltip } from '@mui/material';
import '../../Style/Spaces.css';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import * as types from '../../type';
import NoContent from '../../../Common/Icon/NoContent';
import ImageIcon from '../../../Common/Icon/Image';
import Model3DIcon from '../../../Common/Icon/Model3D';
import PdfIcon from '../../../Common/Icon/Pdf';
import CameraRedIcon from '../../../Common/Icon/CameraRed';
import VideoIcon from '../../../Common/Icon/Video';
import ZipIcon from '../../../Common/Icon/Zip';
import DocumentIcon from '../../../Common/Icon/Document';
import BundleIcon from '../../../Common/Icon/Bundle';

const ContentSubScreen = props => {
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
        switch (content.type) {
            case types.MODEL_TOOL:
                return <Model3DIcon size={20} />;
            case types.AR_CAM_TOOL:
                return <CameraRedIcon size={20} />;
            case types.PDF_TOOL:
                return <PdfIcon size={20} />;
            case types.IMAGE_TOOL:
                return <ImageIcon size={20} />;
            case types.VIDEO_TOOL:
                return <VideoIcon size={20} />;
            case 'zip':
                return <ZipIcon size={20} />;
            case types.BUNDLE_TOOL:
                return <BundleIcon size={20} />;
            case types.PROCEDURE_TOOL:
                return <DocumentIcon />;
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
