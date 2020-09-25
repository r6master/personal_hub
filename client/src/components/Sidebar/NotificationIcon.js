import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Badge, Icon } from 'antd';

class NotificationIcon extends Component {
  render() {
    return (
      <Badge count={this.props.notifications.unreadCount}>
        <Icon className={this.props.iconStyle} type='notification' />
      </Badge>
    );
  }
}

const mapStateToProps = ({ notifications }) => {
  return {
    notifications,
  };
};

export default connect(mapStateToProps)(NotificationIcon);
