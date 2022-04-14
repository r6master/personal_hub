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
import FileIcon from '../../../../Common/Icon/File';

const ContentSubScreen = props => {
    const dispatch = useDispatch();
    const { content, onClick, currentUser, handleNotificationOpen } = props;
    const space = useSelector(state => state.spaces.space);

    const handleActivateContent = async () => {
        const request = await axios.put(
            '/api/space_content_activate',
            { space_id: space.id, id: content.id },
            authorizeRequest(),
        );
        const { is_success, message } = request.data;

        if (!is_success) {
            handleNotificationOpen(message, 'error');
        }
    };

    const titleEllipsis = () => {
        let title = content.title;
        if (title.length > 20) {
            title = `${title.slice(0, 23)}...`;
            return title;
        }
        return title;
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
                <FileIcon size={24} />
                <label>
                    {content.type !== types.AR_CAM_TOOL
                        ? titleEllipsis()
                        : // ? `${content.title.slice(0, 23)}...`
                          `${content.first_name} ${content.last_name}`}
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
