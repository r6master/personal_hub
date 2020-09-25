import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Badge, Icon } from 'antd';
import { firebaseStore } from '../../utils/firebase';

class NotificationIcon extends Component {
  state = {
    documents: [],
    unreadCount: 0,
  };

  componentDidMount() {
    firebaseStore
      .collection('user')
      .doc(this.props.current_user.data.id.toString())
      .collection('notification')
      .onSnapshot((snap) => {
        const documents = [];
        snap.forEach((doc) => {
          documents.push({ ...doc.data() });
        });
        this.setState({
          documents,
          unreadCount: documents.filter(({ read }) => !read).length,
        });
      });
  }

  render() {
    return (
      <Badge count={this.state.unreadCount}>
        <Icon className={this.props.iconStyle} type='notification' />
      </Badge>
    );
  }
}

const mapStateToProps = ({ current_user }) => {
  return {
    current_user,
  };
};

export default connect(mapStateToProps)(NotificationIcon);
