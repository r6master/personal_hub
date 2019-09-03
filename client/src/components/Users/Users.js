import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Typography, Table } from 'antd';
import { fetchUsersList } from '../../actions';

const { Title } = Typography;

class Users extends Component {
  componentDidMount() {
    this.props.fetchUsersList();
  }

  renderUsersList() {
    const { data, is_fetching } = this.props.users;
    const columns = [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id'
      },
      {
        title: 'First Name',
        dataIndex: 'first_name',
        key: 'first_name'
      },
      {
        title: 'Last Name',
        dataIndex: 'last_name',
        key: 'last_name'
      },
      {
        title: 'Email',
        dataIndex: 'email',
        key: 'email'
      },
      // {
      //   title: '',
      //   key: 'action',
      //   render: ({ id, name }) => (
      //     <Button
      //       type='danger'
      //       onClick={async () => {
      //         const token = localStorage.getItem('token');
      //         try {
      //           await axios.delete(`/api/company?id=${id}`, { headers: { Authorization: `Bearer ${token}` } });
      //           await this.props.fetchCompanyList();
      //           message.success(`${name} has been deleted successfully`);
      //         } catch (err) {
      //           message.error(err.response.data);
      //         }
      //       }}
      //     >
      //       Delete
      //     </Button>
      //   )
      // }
    ];

    if (data) {
      return (
        <Table
          loading={is_fetching}
          rowKey={record => record.id}
          columns={columns}
          dataSource={data}
          pagination={false}
        />
      );
    }

    return null;
  }

  render() {
    console.log(this.props.users);
    return (
      <div>
        <Title level={3}>User Management</Title>
        {this.renderUsersList()}
      </div>
    );
  }
}

function mapStateToProps({ users }) {
  return {
    users
  };
};

export default connect(mapStateToProps, { fetchUsersList })(Users);