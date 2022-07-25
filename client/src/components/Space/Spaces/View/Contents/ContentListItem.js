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
            return;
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
            return <img src="/icon/Type=3D.png" />;
        }
        if (content.type === 'camera') {
            return <img src="/icon/Type=Camera.png" />;
        }

        switch (content.extension) {
            case 'pdf':
                return <img src="/icon/Type=Pdf.png" />;
            case 'gif':
                return <img src="/icon/Type=Image.png" />;
            case 'png':
                return <img src="/icon/Type=Image.png" />;
            case 'jpg':
                return <img src="/icon/Type=Image.png" />;
            case 'zip':
                return <img src="/icon/Type=Zip.png" />;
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
                        <div className="Body2 CloseButton" onClick={() => onClick(content.id)}>Close</div>
                    </div>
                )}
            </div>
        </>
    );
};
export default ContentSubScreen;
