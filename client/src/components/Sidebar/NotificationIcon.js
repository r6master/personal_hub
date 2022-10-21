// 노티피케이션 아이콘 출력

import React, { Component } from 'react';
import { connect } from 'react-redux';
import { ReactSVG } from 'react-svg';
import { Badge } from 'antd';
import styles from './Sidebar.module.css';

class NotificationIcon extends Component {
  render() {
    return (
      <Badge
        count={this.props.unread_notifications}
        className={`${styles.Badge} ${styles.SVGIcon}`}
      >
        <ReactSVG src='/icon/notification.svg' />
      </Badge>
    );
  }
}

const mapStateToProps = ({ notifications }) => {
  return {
    unread_notifications: notifications.unreadCount,
  };
};

export default connect(mapStateToProps)(NotificationIcon);
