import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Divider, Form, Input, message } from 'antd';
import DeleteContentModal from '../Modals/DeleteContentModal';
import Loader from '../Loader';
import { authorizeRequest } from '../../utils/token';
import { fetchCompanyList } from '../../actions';
import styles from './CompanyList.module.css';

const { TextArea } = Input;

class CompanyDetailCard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      deleteContentModalVisible: false,
      isModifying: false,
      isSubmitting: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.company.data !== this.props.company.data) {
      this.setState({ isModifying: false });
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const formData = {
          ...value,
          company_id: this.props.company.data.id,
          domain: this.props.company.data.domain,
          name: this.props.company.data.name
        };
        try {
          await axios.put('/api/company', formData, authorizeRequest());
          this.props.fetchCompanyList();
          message.success('Company info has been modified');
        } catch (error) {
          message.error('Something went wrong! Company info could not be modified');
        }

        this.setState({ isModifying: false, isSubmitting: false });
      }
    });
  }

  handleOnOk() {
    this.setState({ deleteContentModalVisible: false });
    this.props.resetResourceData();
  }

  handleOnCancel() {
    this.setState({ deleteContentModalVisible: false });
  }

  renderLoading() {
    return (
      <Loader
        delay={1000}
        height='100%'
        tip=''
      />
    );
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderCompanyDetail(data) {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    return (
      <Form onSubmit={this.handleFormSubmit}>
        <Form.Item label='Name'>
          <Input
            disabled
            autoComplete='off'
            className={styles.Input}
            type='text'
            value={data.name}
          />
        </Form.Item>
        <Form.Item label='Description'>
          {getFieldDecorator('description', {
            initialValue: data.description
          })(
            <TextArea
              autoComplete='off'
              className={styles.Input}
              disabled={!this.state.isModifying}
              type='text'
            />
          )}
        </Form.Item>
        {this.state.isModifying && (
          <Form.Item className={styles.SaveForm}>
            <Button
              className={styles.SaveBtn}
              disabled={!isFieldsTouched()}
              htmlType='submit'
              icon='save'
              loading={this.state.isSubmitting}
              type='primary'
            >
              Save
            </Button>
            <Button
              icon='close'
              onClick={() => this.setState({ isModifying: false })}
            >
              Cancel
            </Button>
          </Form.Item>
        )}
      </Form>
    );
  }

  renderBtns() {
    return (
      <div>
        {!this.state.isModifying && (
          <>
            <Button
              icon='edit'
              shape='circle'
              size='small'
              type='primary'
              onClick={() => this.setState({ isModifying: true })}
            />
            <Divider type='vertical' />
          </>
        )}
        <Button
          ghost
          icon='delete'
          shape='circle'
          size='small'
          type='danger'
          onClick={() => this.setState({ deleteContentModalVisible: true })}
        />
      </div>
    );
  }

  render() {
    const { data, is_fetching } = this.props.company;

    return (
      <>
        <Card
          bodyStyle={{ height: '50vh', overflowY: 'scroll' }}
          className={styles.DetailCard}
          extra={(!is_fetching && data.id) && this.renderBtns()}
          title='Detail'
        >
          {is_fetching && this.renderLoading()}
          {(!is_fetching && !data.id) && this.renderDefaultMessage()}
          {(!is_fetching && data.id) && this.renderCompanyDetail(data)}
        </Card>
        <DeleteContentModal
          visible={this.state.deleteContentModalVisible}
          onOk={this.handleOnOk}
          onCancel={this.handleOnCancel}
        />
      </>
    );
  }
}

function mapStateToProps({ company }) {
  return {
    company
  };
};

export default withRouter(connect(mapStateToProps, { fetchCompanyList })(Form.create({ name: 'modify-company' })(CompanyDetailCard)));