import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Icon, Modal, message } from 'antd';
import { fetchToken } from '../../utils/token';
import { fetchCompanyList, resetCompanyData } from '../../actions';
import styles from './Modals.module.css';

class DeleteCompanyModal extends Component {
  state = {
    isDeleting: false
  };

  render() {
    const { company: { data }, visible, onOk, onCancel } = this.props;

    if (data) {
      return (
        <Modal
          destroyOnClose
          title='Delete Company'
          footer={null}
          closable={false}
          visible={visible}
          onOk={onOk}
          onCancel={onCancel}
        >
          <p><Icon theme='twoTone' twoToneColor='red' type='warning' /> Are you sure you want to delete this company?</p>
          <p>Title: {data.name}</p>
          <p>Description: {data.description || 'N/A'}</p>
          <p>Domain:</p>
          <ul>
            {data.domain && data.domain.map(({ name }, index) => <li key={index}>{name}</li>)}
          </ul>
          <Button
            className={styles.ModalBtn}
            icon='delete'
            loading={this.state.isDeleting}
            type='danger'
            onClick={async () => {
              try {
                this.setState({ isDeleting: true });
                await axios.delete('/api/company', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id: data.id, logo_url: data.logo_url } });
                this.setState({ isDeleting: false });
                onOk();
                this.props.resetCompanyData();
                this.props.fetchCompanyList(data.type);
                message.info('Company has been deleted successfully');
              } catch (err) {
                this.setState({ isDeleting: false });
                onCancel();
                message.error('Company could not be deleted');
              }
            }}
          >
            Delete
          </Button>
          <Button icon='close' onClick={onCancel}>Cancel</Button>
        </Modal>
      );
    }

    return null;
  }
}

function mapStateToProps({ company }) {
  return {
    company
  };
}

export default connect(mapStateToProps, { fetchCompanyList, resetCompanyData })(DeleteCompanyModal);