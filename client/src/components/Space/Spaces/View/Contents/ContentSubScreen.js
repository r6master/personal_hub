import React, { useEffect, useState } from 'react';
import '../../../Style/Spaces.css';
import { updateSpaceContent } from '../../../../../actions';
import CamIcon from '../../../../Common/Icon/Cam';
import TrashIcon from '../../../../Common/Button/Trash';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { authorizeRequest } from '../../../../../utils/token';

const ContentSubScreen = props => {
    const dispatch = useDispatch();
    const { content, onClick, currentUser, handleNotificationOpen } = props;
    const space = useSelector(state => state.spaces.space);
    const icons = [
        {
            type: 'Cam',
            icon: <CamIcon size={24} color={ColorTypes.MAINBLUE} />,
        },
    ];

    const handleActivateContent = async() => {
        if(space.users.find(element=>element.user_id === currentUser).has_control){
            const request = await axios.put(
                '/api/space_content_activate',
                { space_id: space.id, id: content.id },
                authorizeRequest(),
            );
            const { is_success, message } = request.data;
    
            if (!is_success) {
                handleNotificationOpen(message, 'error');
            }
        }
        dispatch(updateSpaceContent({ ...content, activate: true }));
    };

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
                {icons.find(element => element.type === 'Cam').icon}
                <label>{content.user_id}</label>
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
