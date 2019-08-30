import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Typography, Button, Table, message } from 'antd';
import CompanyForm from '../CompanyForm/CompanyForm';
import { fetchCompanyList } from '../../actions';

const { Title } = Typography;

class Company extends Component {
  componentDidMount() {
    this.props.fetchCompanyList();
  }

  renderCompanyList() {
    const { data, is_fetching } = this.props.company_list;
    const columns = [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id'
      },
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name'
      },
      {
        title: 'Description',
        dataIndex: 'description',
        key: 'description'
      },
      {
        title: 'Domain',
        dataIndex: 'domain',
        key: 'domain'
      },
      {
        title: '',
        key: 'action',
        render: ({ id, name }) => (
          <Button
            type='danger'
            onClick={async () => {
              const token = localStorage.getItem('token');
              try {
                await axios.delete(`/api/company?id=${id}`, { headers: { Authorization: `Bearer ${token}` } });
                await this.props.fetchCompanyList();
                message.success(`${name} has been deleted successfully`);
              } catch (err) {
                message.error(err.response.data);
              }
            }}
          >
            Delete
            </Button>
        )
      }
    ];

    if (data) {
      return (
        <Table
          loading={is_fetching}
          rowKey={record => record.id}
          columns={columns}
          dataSource={data}
          pagination={false}
          scroll={{ y: 300 }}
        />
      );
    }

    return null;
  }

  render() {
    return (
      <div>
        <Title level={3}>Company Management</Title>
        <CompanyForm />
        {this.renderCompanyList()}
      </div>
    );
  }
}

function mapStateToProps({ company_list }) {
  return {
    company_list
  };
};

export default connect(mapStateToProps, { fetchCompanyList })(Company);