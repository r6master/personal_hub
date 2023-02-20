import React, { useState, } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import { setSpaceData } from '../../../actions';
import { getLocalTime } from '../../../utils/getLocalTime';
import { checkTokenExpire } from '../../../utils/auth';

import Cross from '../../Common/Button/Cross';
import UserAvatar from '../../Common/ETC/UserAvatar';
import ContentIcon from '../../Common/ETC/ContentIcon';

import axios from 'axios';

function ContentDetailDrawer(props) {
    const { isOpen, onClose } = props;
    const dispatch = useDispatch();

    const currentUser = useSelector(state => state.current_user);
    const content = useSelector(state => state.contents.content)


    return (
        <>
            {content && (
                <div className={"ContentDetail " + (isOpen ? "DetailShow" : "DetailHide")}>
                    <div className="ContentDetailHeader">
                        <div className="ContentDetailTitle Title2">Detail</div>
                        <Cross onClick={onClose} size={12} color="#4C4C4C" />
                    </div>
                    <div className="ContentDetailList">
                        <div className="ContentThumbnail">
                            {(content.thumbnail_url || (content.type === 'image' && content.url)) ?
                                <img src={content.type === 'image' ? content.url : content.thumbnail_url} alt="thumbnail_image" />
                                :
                                <div className="ContentDefaultThumbnail">
                                    <ContentIcon type={content.type} size={40} />
                                </div>
                            }
                        </div>
                        <div className="ContentDetailItem ContentTitle">
                            <div className="Body2">Title</div>
                            <div className="Body1">{content.title}</div>
                        </div>
                        <div className="ContentDetailItem ContentDescription">
                            <div className="Body2">Description</div>
                            <div className="Body1">
                                {content.description ?
                                    content.description
                                    :
                                    <span style={{ color: '#B2B2B2' }}>Add Description</span>
                                }
                            </div>
                        </div>
                        <div className="ContentDetailItem ContentCreator">
                            <div className="Body2">Accessible user</div>
                            <UserAvatar
                                user={{
                                    first_name: content.first_name,
                                    last_name: content.last_name,
                                    profile_url: content.profile_url,
                                }}
                                size={40}
                                isAvatarTooltip={false}
                            />
                            <span className="Body1" style={{ color: '#7F7F7F' }}>{content.first_name} {content.last_name}</span>
                            <div>Access Setting</div>
                        </div>
                    </div>
                </div>)
            }
        </>
    );
}

export default ContentDetailDrawer;
