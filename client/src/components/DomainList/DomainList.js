import React, { Component } from 'react';
import axios from 'axios';
import { connect } from 'react-redux';
import { Button, Form, Input, Modal, message } from 'antd';
import CompanyFilter from '../CompanyFilter';
import Loader from '../Loader';
import { fetchDomainList } from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import styles from './DomainList.module.css';

class DomainList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      domain: null,
      id: null,
      isSubmitting: false,
      visible: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalClose = this.handleModalClose.bind(this);
  }

  componentDidMount() {
    this.props.fetchDomainList();
  }

  handleModalOpen() {
    this.setState({ visible: true });
  }

  handleModalClose() {
    this.setState({ visible: false });
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        if (this.props.filtered_company === '__ALL__') {
          return message.error('You must select a company first');
        }

        this.setState({ isSubmitting: true });
        try {
          const formData = {
            ...value,
            company_id: this.props.filtered_company
          };
          await axios.post('/api/domain', formData, authorizeRequest());
          this.props.fetchDomainList();
          message.success('Domain has been added');
        } catch (err) {
          message.error('Something went wrong! Domain could not be added');
        }

        this.setState({ isSubmitting: false });
      }
    });
  }

  renderLoader() {
    return (
      <Loader
        delay={1000}
        height='60vh'
        tip='Please wait while fetching domain list...'
      />
    );
  }

  renderDomainList(data) {
    return data.map(({ id, domain }) => (
      <div className={styles.DomainListItem} key={id}>
        <h3>{domain}</h3>
        <Button
          ghost
          icon='close'
          shape='circle'
          size='small'
          type='danger'
          onClick={() => {
            this.setState({ id, domain });
            this.handleModalOpen();
          }}
        />
      </div>
    ));
  }

  render() {
    const { data, is_fetching } = this.props.domains;

    return (
      <div>
        <CompanyFilter onSelect={id => console.log(id)} />
        <Form.Item label='Domain'>
          {this.props.form.getFieldDecorator('domain', {
            rules: [{ required: true, message: 'Domain is required' }]
          })(
            <Input className={styles.Input} onPressEnter={this.handleFormSubmit} />
          )}
          <Button
            ghost
            className={styles.AddDomainBtn}
            icon='plus'
            shape='circle'
            size='small'
            type='primary'
            onClick={this.handleFormSubmit}
          />
        </Form.Item>
        {is_fetching && this.renderLoader()}
        {!is_fetching && this.props.filtered_company === '__ALL__'
          ? this.renderDomainList(data)
          : this.renderDomainList(data.filter(({ company_id }) => company_id === this.props.filtered_company))
        }
        <Modal
          okText='Yes'
          onCancel={this.handleModalClose}
          onOk={async () => {
            await axios.delete('/api/domain', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id: this.state.id } });
            this.props.fetchDomainList();
            this.handleModalClose();
            message.info(`${this.state.domain} has been removed successfully`);
            this.setState({ id: null, domain: null });
          }}
          visible={this.state.visible}
        >
          <h3>Are you sure you want to delete this domain? {this.state.domain}</h3>
        </Modal>
      </div>
    );
  }
}

function mapStateToProps({ domains, filtered_company }) {
  return {
    domains,
    filtered_company
  };
};

export default connect(mapStateToProps, { fetchDomainList })(Form.create({ name: 'add-domain' })(DomainList));