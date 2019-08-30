import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Typography } from 'antd';
import { fetchCompanyList } from '../../actions';

const { Title } = Typography;

class Company extends Component {
  componentDidMount() {
    this.props.fetchCompanyList();
  }

  render() {
    return (
      <div>
        <Title level={3}>Company Management</Title>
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