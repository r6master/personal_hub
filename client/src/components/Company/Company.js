import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Typography, Button, Table, message, Popconfirm, Icon } from 'antd';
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
        key: 'id',
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a.id - b.id
      },
      {
        title: 'Name',
        dataIndex: 'name',
        key: 'name',
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a.name > b.name ? 1 : -1,
      },
      {
        title: 'Description',
        dataIndex: 'description',
        key: 'description'
      },
      {
        title: 'Domain',
        dataIndex: 'domain',
        key: 'domain',
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a.domain > b.domain ? 1 : -1,
      },
      {
        title: '',
        key: 'delete',
        render: ({ id, name }) => (
          <Popconfirm
            title={`Are you sure you want to remove ${name}?`}
            placement='left'
            okText='Yes'
            cancelText='No'
            icon={<Icon type='question-circle-o' />}
            onConfirm={async () => {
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
            <Button type='danger' icon='delete' />
          </Popconfirm>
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
          pagination={{ pageSize: 10 }}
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