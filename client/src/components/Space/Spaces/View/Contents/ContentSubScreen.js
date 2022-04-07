import React, { useEffect, useState } from 'react';
import '../../../Style/Spaces.css';
import { updateSpaceContent } from '../../../../../actions';
import CamIcon from '../../../../Common/Icon/Cam';
import TrashIcon from '../../../../Common/Button/Trash';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { authorizeRequest } from '../../../../../utils/token';
import * as types from '../../type';
import PDF from '../../../../Common/Icon/PDFContent';
// import Model from '../../../../Common/Icon/3DContent';
// import NoContent from '../../../../Common/Icon/NoContent';
// import GIF from '../../../../Common/Icon/GIFContent';
// import PNG from '../../../../Common/Icon/PNGContent';
// import JPG from '../../../../Common/Icon/JPGContent';
// import ZIP from '../../../../Common/Icon/ZIPContent';

const ContentSubScreen = props => {
    const dispatch = useDispatch();
    const { content, onClick, currentUser, handleNotificationOpen } = props;
    const space = useSelector(state => state.spaces.space);

    const handleActivateContent = async () => {
        if (space.users.find(element => element.user_id === currentUser).has_control) {
            const request = await axios.put(
                '/api/space_content_activate',
                { space_id: space.id, id: content.id },
                authorizeRequest(),
            );
            const { is_success, message } = request.data;

            if (!is_success) {
                handleNotificationOpen(message, 'error');
            }
        } else {
            dispatch(updateSpaceContent({ id: content.id, activate: true }));
        }
    };

    // const renderContentIcon = content => {
    //     if (content.type === 'model') {
    //         return <Model size={60} />;
    //     }

    //     switch (content.extension) {
    //         case 'pdf':
    //             return <PDF size={60} />;
    //         case 'gif':
    //             return <GIF size={60} />;
    //         case 'png':
    //             return <PNG size={60} />;
    //         case 'jpg':
    //             return <JPG size={60} />;
    //         case 'zip':
    //             return <ZIP size={60} />;
    //         default:
    //             return <NoContent size={60} />;
    //     }
    // };

    return (
        <div
            className={
                content.activate ? 'ContentScreenContainerActivate' : 'ContentScreenContainer'
            }
        >
            <div className="ContentScreen" onClick={handleActivateContent}>
                {content.screenShot && <img src={content.screenShot} alt={'Screenshot'} />}
            </div>
            <div className="ContentScreenTitleContainer">
                {/* <FileIcon size={24} /> */}
                {/* {renderContentIcon(content)} */}
                <label>
                    {content.type !== types.AR_CAM_TOOL
                        ? content.title
                        : `${content.first_name} ${content.last_name}`}
                </label>
                {content.user_id === currentUser && (
                    <TrashIcon
                        size={18}
                        color={ColorTypes.ICON_GRAY}
                        onClick={() => onClick(content.id)}
                    />
                )}
            </div>
        </div>
    );
};
export default ContentSubScreen;
