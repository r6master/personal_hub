import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Modal, Typography, notification } from 'antd';
import { fetchToken } from '../../utils/token';
import { fetchCompanyList, resetCompanyData } from '../../actions';

const { Title } = Typography;

class DeleteCompanyModal extends Component {
  constructor(props) {
    super(props);
    this.state = { isDeleting: false };
    this.handleModalOk = this.handleModalOk.bind(this);
  }

  async handleModalOk() {
    const {
      company: { data },
      onOk,
      onCancel,
    } = this.props;
    try {
      this.setState({ isDeleting: true });
      await axios.delete('/api/company', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { id: data.id, logo_url: data.logo_url },
      });
      this.setState({ isDeleting: false });
      onOk();
      this.props.resetCompanyData();
      this.props.fetchCompanyList(data.type);
      notification.success({
        message: 'Company has been deleted successfully',
      });
    } catch (err) {
      this.setState({ isDeleting: false });
      onCancel();
      notification.error({ message: 'Company could not be deleted' });
    }
  }

  render() {
    const {
      company: { data },
      visible,
      onCancel,
    } = this.props;

    if (data) {
      return (
        <Modal
          destroyOnClose
          title='Delete Company'
          visible={visible}
          okText='Yes'
          okButtonProps={{
            icon: 'delete',
            loading: this.state.isDeleting,
            type: 'danger',
          }}
          cancelButtonProps={{ icon: 'close' }}
          onOk={this.handleModalOk}
          onCancel={onCancel}
        >
          <Typography>The following company will be deleted:</Typography>
          <Title level={4}>{data.name}</Title>
          <Typography>Are you sure you want to delete this company?</Typography>
        </Modal>
      );
    }

    return null;
  }
}

function mapStateToProps({ company }) {
  return {
    company,
  };
}

export default connect(mapStateToProps, { fetchCompanyList, resetCompanyData })(
  DeleteCompanyModal
);
