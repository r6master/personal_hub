import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Table, Button, message, Typography, Popconfirm, Icon } from 'antd';
import { fetchCurrentUserData } from '../../actions';

const { Title } = Typography;

class InvitationTable extends Component {
  renderInvitationTable() {
    const { data: { invitation, id }, is_fetching } = this.props.current_user;
    const unique_invitation = invitation.filter((item, index, arr) => arr.findIndex(i => i.company_id === item.company_id) === index);
    const COLUMNS = [
      {
        title: 'Manager',
        dataIndex: 'manager_name',
        key: 'manager_name'
      },
      {
        title: 'Company',
        dataIndex: 'company_name',
        key: 'company_name'
      },
      {
        title: '',
        key: 'accept',
        render: ({ company_name, company_id, manager_name, manager_id }) => (
          <Button
            type='primary'
            onClick={async () => {
              const token = localStorage.getItem('token');

              try {
                await axios.put(`/api/user/invite?accept=true`, { company_name, company_id, id, manager_name, manager_id }, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.fetchCurrentUserData();
                message.success(`You have accepted ${manager_name}'s invitation`);
              } catch (err) {
                message.error(err.response.statusText);
              }
            }}
          >
            Accept
          </Button>
        )
      },
      {
        title: '',
        key: 'decline',
        render: ({ company_name, company_id, manager_name, manager_id }) => (
          <Popconfirm
            title={`Are you sure you want to decline ${manager_name}'s invitation?`}
            okText='Yes'
            cancelText='No'
            icon={<Icon type='question-circle-o' />}
            onConfirm={async () => {
              const token = localStorage.getItem('token');

              try {
                await axios.put(`/api/user/invite?accept=false`, { company_name, company_id, id, manager_name, manager_id }, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.fetchCurrentUserData();
                message.success(`You have declined ${manager_name}'s invitation`);
              } catch (err) {
                message.error(err.response.statusText);
              }
            }}
          >
            <Button type='danger'>Decline</Button>
          </Popconfirm>
        )
      }
    ];

    if (invitation) {
      if (invitation.length === 0) {
        return null;
      }

      return (
        <>
          <Title level={3}>Pending Invitations</Title>
          <Table
            loading={is_fetching}
            rowKey={record => record.company_id}
            dataSource={unique_invitation}
            columns={COLUMNS}
          />
        </>
      );
    }
  }

  render() {
    return (
      <>
        {this.renderInvitationTable()}
      </>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
};

export default connect(mapStateToProps, { fetchCurrentUserData })(InvitationTable);