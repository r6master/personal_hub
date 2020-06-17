import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Input, Modal, message } from 'antd';
import CompanyFilter from '../CompanyFilter';
import Loader from '../Loader';
import { addDomain, deleteDomain, fetchDomainList } from '../../actions';
import requireAdmin from '../../utils/requireAdmin';
import styles from './ModuleList.module.css';

class ModuleList extends Component {
  // componentDidMount() {
  //   const { company_id, is_system_admin } = this.props.current_user.data;
  //   if (is_system_admin) this.props.fetchDomainList();
  //   else this.props.fetchDomainList(company_id);
  // }

  renderLoader() {
    return (
      <Loader
        delay={1000}
        height='60vh'
        tip='Please wait while fetching domain list...'
      />
    );
  }

  render() {
    return (
      <div>
        <CompanyFilter onSelect={id => console.log(id)} />
        <h1>Module List</h1>
      </div>
    );
  }
}

function mapStateToProps({ current_user, filtered_company }) {
  return {
    current_user,
    filtered_company
  };
};

export default requireAdmin(connect(mapStateToProps, { addDomain, deleteDomain, fetchDomainList })(Form.create({ name: 'add-domain' })(ModuleList)));