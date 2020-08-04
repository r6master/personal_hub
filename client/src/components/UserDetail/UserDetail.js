import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Avatar, Breadcrumb, Button, Col, Input, Form, Result, Row } from 'antd';
import Loader from '../Loader';
import requireAdmin from '../../utils/requireAdmin';
import requireAuth from '../../utils/requireAuth';
import { fetchUserData } from '../../actions';
import styles from './UserDetail.module.css';

class UserDetail extends Component {
  componentDidMount() {
    this.props.fetchUserData(this.props.match.params.id);
  }

  renderGroupRole({ group_roles }) {
    if (group_roles.length > 0) {
      return group_roles.map(({ group_id, g1_name, g2_name, g3_name, g4_name, role }) => (
        <div className={styles.GroupRoleContainer} key={group_id}>
          <span className={styles.Role}>{role}:</span>
          <Breadcrumb separator='>'>
            <Breadcrumb.Item>{g1_name}</Breadcrumb.Item>
            <Breadcrumb.Item>{g2_name}</Breadcrumb.Item>
            <Breadcrumb.Item>{g3_name}</Breadcrumb.Item>
            <Breadcrumb.Item>{g4_name}</Breadcrumb.Item>
          </Breadcrumb>
        </div>
      ));
    }

    return <span>Not Assigned</span>;
  }

  render() {
    const { data, is_fetching } = this.props.user;

    if (is_fetching) {
      return (
        <Loader
          height='100%'
          delay={1000}
          tip='Please wait while fetching user data...'
        />
      );
    }

    if (!this.props.is_system_admin && this.props.company_id !== data.company_id) {
      return (
        <Result
          className={styles.NoGroupResult}
          status='warning'
          title='User Detail Not Available'
          subTitle='This user is not in your company'
        />
      );
    }

    return (
      <div className={styles.Container}>
        <div className={styles.TopContainer}>
          <Link className={styles.Link} to='/user/list'>
            <Button
              ghost
              icon='arrow-left'
              shape='circle'
              type='primary'
            />
          </Link>
          <h3>{data.first_name}'s Detail</h3>
        </div>
        <Avatar
          className={styles.UserAvatar}
          icon='user'
          size={200}
          src={`/${data.profile_url}`}
        />
        <Row gutter={8}>
          <Col xl={12} lg={12} md={24} sm={24} xs={24}>
            <Form.Item label='Email'>
              <Input
                disabled
                className={styles.Input}
                value={data.email}
              />
            </Form.Item>
            <Form.Item label='First Name'>
              <Input
                disabled
                className={styles.Input}
                value={data.first_name}
              />
            </Form.Item>
            <Form.Item label='Last Name'>
              <Input
                disabled
                className={styles.Input}
                value={data.last_name}
              />
            </Form.Item>
            <Form.Item label='Title'>
              <Input
                disabled
                className={styles.Input}
                value={data.title}
              />
            </Form.Item>
            <Form.Item label='Telephone'>
              <Input
                disabled
                className={styles.Input}
                value={data.telephone}
              />
            </Form.Item>
          </Col>
          <Col xl={12} lg={12} md={24} sm={24} xs={24}>
            <Form.Item label='Groups & Roles'>
              {data.group_roles && this.renderGroupRole(data)}
            </Form.Item>
          </Col>
        </Row>
      </div>
    );
  }
}

function mapStateToProps({ current_user, user }) {
  return {
    user,
    company_id: current_user.data.company_id,
    is_system_admin: current_user.data.is_system_admin
  };
};

export default compose(requireAuth, requireAdmin, connect(mapStateToProps, { fetchUserData }))(UserDetail);