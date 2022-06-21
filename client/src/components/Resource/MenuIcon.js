import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { Menu, MenuItem } from '@material-ui/core';
import MoreVertIcon from '@material-ui/icons/MoreVert';
import { likeResource, unlikeResource, resetResourceLike } from '../../actions';

const MenuIcon = props => {
    const history = useHistory();
    const [anchorEl, setAnchorEl] = useState(null);
    const dispatch = useDispatch();
    const currentUserId = useSelector(state => state.current_user.data.id);
    const resourceData = useSelector(state => state.resource.data);

    const handleClick = event => setAnchorEl(event.currentTarget);
    const handleClose = () => setAnchorEl(null);
    const handleLike = async () => {
        const data = {
            resource_id: resourceData.id,
            user_id: currentUserId,
        };

        // 리소스에 이미 좋아요를 눌렀을시 좋아요 취소 요청
        if (resourceData.is_liked) await dispatch(unlikeResource(data));
        else await dispatch(likeResource(data));

        // 좋아요/싫어요 로직 처리후 리소스 상태 리셋
        await dispatch(resetResourceLike());
        props.fetchData();
    };
    const handleComment = () => history.push(`/resource/view/${resourceData.id}`);

    return (
        <React.Fragment>
            {/* {resourceData.is_liking ? (
                <Icon type="loading" />
            ) : (
           
            )} */}
            <MoreVertIcon onClick={handleClick} />
            <Menu anchorEl={anchorEl} keepMounted open={Boolean(anchorEl)} onClose={handleClose}>
                <MenuItem onClick={handleLike}>
                    {resourceData.is_liked ? 'Unlike' : 'Like'}
                </MenuItem>
                <MenuItem onClick={handleComment}>Comment</MenuItem>
            </Menu>
        </React.Fragment>
    );
};

export default MenuIcon;
