import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { Menu, MenuItem } from '@material-ui/core';
import MoreVertIcon from '@material-ui/icons/MoreVert';
import { Icon } from 'antd';
import { likeArc, unlikeArc, resetGuideLike } from '../../actions';

const MenuIcon = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const history = useHistory();
  const dispatch = useDispatch();
  const currentUserId = useSelector(state => state.current_user.data.id);
  const guideData = useSelector(state => state.guide.data);

  const handleClick = event => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const handleLike = async () => {
    const data = {
      guide_id: guideData.id,
      user_id: currentUserId,
    };
    if (guideData.is_liked) await dispatch(unlikeArc(data));
    else await dispatch(likeArc(data));
    await dispatch(resetGuideLike());
  };
  const handleCommentClick = () => {
    history.push(`/arc/view/${guideData.id}?show_comments=true`);
  };

  return (
    <React.Fragment>
      {guideData.is_liking ? (
        <Icon type='loading' />
      ) : (
        <MoreVertIcon onClick={handleClick} />
      )}
      <Menu
        anchorEl={anchorEl}
        keepMounted
        open={Boolean(anchorEl)}
        onClose={handleClose}
      >
        <MenuItem onClick={handleLike}>
          {guideData.is_liked ? 'Unlike' : 'Like'}
        </MenuItem>
        <MenuItem onClick={handleCommentClick}>Comment</MenuItem>
      </Menu>
    </React.Fragment>
  );
};

export default MenuIcon;
