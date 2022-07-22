import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Tooltip } from '@material-ui/core';
import axios from 'axios';
import { Avatar, Button, Icon, List, Typography } from 'antd';
import { getLocalTime } from '../../utils/getLocalTime';
import { fetchToken } from '../../utils/auth';
import styles from './Sidebar.module.css';

const { Text } = Typography;
const locale = { emptyText: 'You do not have any notifications' };

class NotificationList extends Component {
    constructor(props) {
        super(props);
        this.toggleReadStatus = this.toggleReadStatus.bind(this);
        this.handleNotificationDelete = this.handleNotificationDelete.bind(this);
        this.handleReadAll = this.handleReadAll.bind(this);
        this.handleClearAll = this.handleClearAll.bind(this);
        this.renderListItem = this.renderListItem.bind(this);
    }

    async handleNotificationDelete(id) {
        //FIXME: 기존 직접 firebase 컨트롤에서 api 방식 변경 테스트 필요
        const request = await axios.delete('/api/inapp_noti', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id },
        });
        // const { is_success, message } = request.data;
        // await firebaseStore
        //   .doc(`/user/${this.props.current_user.data.id}/notification/${id}`)
        //   .delete();
    }

    async toggleReadStatus(id, read) {
        //FIXME: 기존 직접 firebase 컨트롤에서 api 방식 변경 테스트 필요
        const request = await axios.put('/api/inapp_noti', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id, read },
        });
        // const { is_success, message } = request.data;

        // if (read) {
        //   await firebaseStore
        //     .doc(`/user/${this.props.current_user.data.id}/notification/${id}`)
        //     .update({ read: !read, read_time: null });
        // } else {
        //   await firebaseStore
        //     .doc(`/user/${this.props.current_user.data.id}/notification/${id}`)
        //     .update({ read: !read, read_time: Date.now() });
        // }
    }

    async handleReadAll() {
        //FIXME: 기존 직접 firebase 컨트롤에서 api 방식 변경 테스트 필요
        const request = await axios.put('/api/inapp_noti', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { is_read_all: true },
        });
        // const { is_success, message } = request.data;
        // const documents = await firebaseStore
        //   .collection('user')
        //   .doc(this.props.current_user.data.id.toString())
        //   .collection('notification')
        //   .get();
        // return documents.forEach(doc =>
        //   doc.ref.update({ read: true, read_time: Date.now() })
        // );
    }

    async handleClearAll() {
        //FIXME: 기존 직접 firebase 컨트롤에서 api 방식 변경 테스트 필요
        const request = await axios.delete('/api/inapp_noti', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { is_delete_all: true },
        });
        // const { is_success, message } = request.data;
        // const documents = await firebaseStore
        //   .collection('user')
        //   .doc(this.props.current_user.data.id.toString())
        //   .collection('notification')
        //   .get();
        // return documents.forEach(doc => doc.ref.delete());
    }

    renderListItem({ id, first_name, last_name, profile_url, time_created, time_read, title, desc }) {
        const avatarName = first_name ? first_name.substring(0,1).toUpperCase() : '' + last_name ? last_name.substring(0,1).toUpperCase() : ''
        
        const renderTime = () => {
            const { daysAgo, fullDate } = getLocalTime(time_created);
            if (daysAgo) {
                return (
                    <Tooltip title={fullDate}>
                        <span>{daysAgo}</span>
                    </Tooltip>
                );
            } else {
                return <span>{fullDate}</span>;
            }
        };

        return (
            <List.Item
                actions={[
                    this.props.buttons.find(({ feature_id }) => feature_id === 7002) ? (
                        <Icon type="close" onClick={() => this.handleNotificationDelete(id)} />
                    ) : null,
                    <Button
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 7001)
                                ? false
                                : true
                        }
                        size="small"
                        shape="circle"
                        type={time_read ? '' : 'primary'}
                        onClick={() => this.toggleReadStatus(id, time_read ? false : true)}
                    />,
                ]}
            >
                <List.Item.Meta
                    avatar={
                        profile_url ? (
                            <Tooltip title={first_name + ' ' + last_name} placement="right">
                                <Avatar src={`/${profile_url}`} />
                            </Tooltip>
                        ) : (
                            <Tooltip title={first_name + ' ' + last_name} placement="right">
                                <Avatar>{avatarName}</Avatar>
                            </Tooltip>
                        )
                    }
                    title={
                        <React.Fragment>
                            <Text strong>{title}</Text>
                            <Tooltip title={desc || ''}>
                                <Typography className={styles.NotificationDescription}>
                                    {desc}
                                </Typography>
                            </Tooltip>
                        </React.Fragment>
                    }
                    description={renderTime()}
                />
            </List.Item>
        );
    }

    renderNotificationBtnContainer() {
        return (
            <React.Fragment>
                <Typography>
                    <Text strong>Unread:</Text> {this.props.notifications.unreadCount}
                </Typography>
                <div className={styles.NotificationBtnsContainer}>
                    <Button
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 7002)
                                ? false
                                : true
                        }
                        size="small"
                        onClick={this.handleClearAll}
                    >
                        Clear all
                    </Button>
                    <Button
                        disabled={
                            this.props.buttons.find(({ feature_id }) => feature_id === 7001)
                                ? false
                                : true
                        }
                        size="small"
                        onClick={this.handleReadAll}
                    >
                        Read all
                    </Button>
                </div>
            </React.Fragment>
        );
    }

    render() {
        return (
            <React.Fragment>
                {this.props.notifications.data.length > 0 && this.renderNotificationBtnContainer()}
                <List
                    itemLayout="horizontal"
                    dataSource={this.props.notifications?.data}
                    locale={locale}
                    renderItem={this.renderListItem}
                />
            </React.Fragment>
        );
    }
}

function mapStateToProps({ current_user, notifications }) {
    return {
        buttons: current_user.data.menu.buttons,
        current_user,
        notifications,
    };
}

export default connect(mapStateToProps)(NotificationList);
