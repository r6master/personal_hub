import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Avatar, Button, Icon, List } from 'antd';
import { firebaseStore } from '../../utils/firebase';
import { getLocalTime } from '../../utils/getLocalTime';
import styles from './Sidebar.module.css';

class NotificationList extends Component {
  constructor(props) {
    super(props);
    this.toggleReadStatus = this.toggleReadStatus.bind(this);
    this.handleNotificationDelete = this.handleNotificationDelete.bind(this);
    this.handleReadAll = this.handleReadAll.bind(this);
    this.handleClearAll = this.handleClearAll.bind(this);
  }

  async handleNotificationDelete(id) {
    await firebaseStore
      .doc(`/user/${this.props.current_user.data.id}/notification/${id}`)
      .delete();
  }

  async toggleReadStatus(id, read) {
    await firebaseStore
      .doc(`/user/${this.props.current_user.data.id}/notification/${id}`)
      .update({ read: !read });
  }

  async handleReadAll() {
    const documents = await firebaseStore
      .collection('user')
      .doc(this.props.current_user.data.id.toString())
      .collection('notification')
      .get();
    return documents.forEach(doc => doc.ref.update({ read: true }));
  }

  async handleClearAll() {
    const documents = await firebaseStore
      .collection('user')
      .doc(this.props.current_user.data.id.toString())
      .collection('notification')
      .get();
    return documents.forEach(doc => doc.ref.delete());
  }

  render() {
    return (
      <React.Fragment>
        {this.props.notifications.data.length > 0 && (
          <div className={styles.NotificatationsInfoContainer}>
            <p>Unread: {this.props.notifications.unreadCount}</p>
            <Button size='small' onClick={this.handleClearAll}>
              Clear all
            </Button>
            <Button size='small' onClick={this.handleReadAll}>
              Read all
            </Button>
          </div>
        )}
        <List
          itemLayout='horizontal'
          dataSource={this.props.notifications?.data}
          locale={{ emptyText: 'You do not have any notifications' }}
          renderItem={({
            id,
            creator_name,
            create_time,
            read,
            sub_title,
            title,
          }) => {
            const avatarName = `${creator_name
              .split(' ')[0][0]
              .toUpperCase()}${creator_name.split(' ')[1][0].toUpperCase()}`;
            return (
              <List.Item
                actions={[
                  <Icon
                    type='close'
                    onClick={() => this.handleNotificationDelete(id)}
                  />,
                  <Button
                    size='small'
                    shape='circle'
                    type={read ? '' : 'primary'}
                    onClick={() => this.toggleReadStatus(id, read)}
                  />,
                ]}
                className={styles.NotificationContainer}
              >
                <List.Item.Meta
                  avatar={
                    <Avatar className={styles.NotificationAvatar}>
                      {avatarName}
                    </Avatar>
                  }
                  title={
                    <React.Fragment>
                      <p className={styles.NotificationTitle}>{title}</p>
                      <p className={styles.NotificationSubtitle}>{sub_title}</p>
                    </React.Fragment>
                  }
                  description={getLocalTime(create_time)}
                />
              </List.Item>
            );
          }}
        />
      </React.Fragment>
    );
  }
}

function mapStateToProps({ current_user, notifications }) {
  return {
    current_user,
    notifications,
  };
}

export default connect(mapStateToProps)(NotificationList);
