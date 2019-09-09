import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Table, Button, message } from 'antd';

class InvitationTable extends Component {
  renderInvitationTable() {
    const { data: { invitation, id }, is_fetching } = this.props.current_user;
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
        render: ({ manager_name, company_id }) => (
          <Button
            type='primary'
            onClick={async () => {
              const token = localStorage.getItem('token');

              try {
                await axios.put('/api/users', { company_id, id }, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.fetchUsersList();
                message.success(`You have accepted ${manager_name}'s invitation from ${company_id}`);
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
        render: value => <Button onClick={() => console.log(value)}>Decline</Button>
        // render: ({ manager_name, company_id }) => (
        //   <Button
        //     type='primary'
        //     onClick={async () => {
        //       const token = localStorage.getItem('token');

        //       try {
        //         await axios.put('/api/users', { company_id, id }, { headers: { Authorization: `Bearer ${token}` } });
        //         await this.props.fetchUsersList();
        //         message.success(`You have accepted ${manager_name}'s invitation from ${company_id}`);
        //       } catch (err) {
        //         message.error(err.response.statusText);
        //       }
        //     }}
        //   >
        //     Accept
        //   </Button>
        // )
      }
    ];

    if (invitation) {
      if (invitation.length === 0) {
        return null;
      }

      if (this.props.company_data.length === 0) {
        return null;
      }

      const DATA = invitation.map(data => ({ ...data, company_name: this.props.company_data.find(({ id }) => id === data.company_id).name }));

      return (
        <Table
          loading={is_fetching}
          rowKey={record => record.company_id}
          dataSource={DATA}
          columns={COLUMNS}
        />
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

export default connect(mapStateToProps)(InvitationTable);