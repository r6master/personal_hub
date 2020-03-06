import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Breadcrumb, Button, Icon, Form, Input, Select, message, Row, Col, Collapse, InputNumber } from 'antd';
import Loader from '../Loader';
import { fetchJobList, fetchJobData } from '../../actions';
import styles from './JobView.module.css';

const { TextArea } = Input;
const { Option } = Select;
const { Panel } = Collapse;

class JobView extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false,
      isFetching: false,
      isModifying: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    const jobList = await this.props.fetchJobList();
    const currentJob = jobList.payload.find(({ id }) => id === +this.props.match.params.id);
    this.props.fetchJobData(currentJob);
    this.setState({ isFetching: false });
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        try {
          console.log(value);
          this.setState({ isModifying: false });
          return message.success('Job successfully modified');
        } catch (err) {
          return message.error('Unexpected error! Changes to job detail could not be saved');
        }
      }
    });
  }

  handleTasksNumberChange(value, step_number) {
    this.setState({ [`step${step_number}Tasks`]: value });
  }

  renderEditButton() {
    if (this.state.isModifying) {
      return null;
    }

    return (
      <Button
        className={styles.ModifyButton}
        icon='edit'
        type='primary'
        shape='circle'
        size='small'
        onClick={() => this.setState({ isModifying: true })}
      />
    );
  }

  renderSaveButton() {
    if (this.state.isModifying) {
      return (
        <Form.Item>
          <Button
            className={styles.SaveButton}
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
      );
    }
  }

  renderJobModifyForm(getFieldDecorator, data) {
    return (
      <Form onSubmit={this.handleFormSubmit}>
        <Form.Item label='Name'>
          {getFieldDecorator('job_name', {
            initialValue: data.title,
            rules: [{ required: true, message: 'Job name cannot be blank' }]
          })(
            <Input
              autoComplete='off'
              autoFocus
              className={styles.Input}
              disabled={!this.state.isModifying}
              type='text'
            />
          )}
        </Form.Item>
        <Form.Item label='Description'>
          {getFieldDecorator('job_description', {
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
        <Form.Item label='Privacy Level'>
          {getFieldDecorator('privacy_level', {
            initialValue: data.privacy_level,
            rules: [{ required: true, message: 'Privacy level cannot be blank' }]
          })(
            <Select
              className={styles.Input}
              disabled={!this.state.isModifying}
              notFoundContent={null}
            >
              <Option value='PUBLIC'>PUBLIC</Option>
              <Option value='COMPANY'>COMPANY</Option>
              <Option value='GROUP'>GROUP</Option>
            </Select>
          )}
        </Form.Item>
        <Form.Item label='Created By'>
          {getFieldDecorator('creator_name', {
            initialValue: data.creator_name
          })(
            <Input
              autoComplete='off'
              autoFocus
              className={styles.Input}
              disabled
              type='text'
            />
          )}
        </Form.Item>
        <Form.Item label='Warning'>
          {getFieldDecorator('warning', {
            initialValue: data.warning
          })(
            <TextArea
              autoComplete='off'
              className={styles.Input}
              disabled={!this.state.isModifying}
              type='text'
            />
          )}
        </Form.Item>
        {this.renderSaveButton()}
      </Form>
    );
  }

  renderSteps(getFieldDecorator, data) {
    if (data && data.steps) {
      return (
        <Collapse className={styles.Collapse} defaultActiveKey={['1']}>
          {data.steps.map(({ id, title, description, sequence, tasks }) => (
            <Panel header={`Step #${sequence}`} key={id}>
              <Form.Item label='Name'>
                {getFieldDecorator(`step_${sequence}_name`, {
                  rules: [{ required: true, message: 'Step name is required' }],
                  initialValue: title
                })(
                  <Input
                    autoComplete='off'
                    className={styles.Input}
                    type='text'
                  />
                )}
              </Form.Item>
              <Form.Item label='Description'>
                {getFieldDecorator(`step_${sequence}_description`, {
                  initialValue: description
                })(
                  <TextArea
                    autoComplete='off'
                    className={styles.Input}
                    type='text'
                  />
                )}
              </Form.Item>
              <Form.Item label='Tasks'>
                {getFieldDecorator(`step_${sequence}_total_tasks`, { initialValue: tasks.length })(
                  <InputNumber
                    className={styles.input}
                    max={50}
                    min={0}
                    onChange={value => this.handleTasksNumberChange(value, sequence)}
                  />
                )}
              </Form.Item>
              {/* {this.renderTasks(getFieldDecorator, STEP_NUMBER)} */}
            </Panel>
          ))}
        </Collapse>
      );
    }

    return null;
  }

  render() {
    const { data } = this.props.job_data;
    const { getFieldDecorator } = this.props.form;

    if (this.state.isFetching) {
      return <Loader height={'90vh'} delay={1000} tip='Please wait while fetching job data...' />;
    }

    return (
      <div>
        <div className={styles.BreadcrumbContainer}>
          <Breadcrumb className={styles.Breadcrumb}>
            <Breadcrumb.Item>
              <Link to='/job/list'><Icon type='arrow-left' /> List</Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item><Icon type='file' /> {data.id}</Breadcrumb.Item>
          </Breadcrumb>
          {this.renderEditButton()}
        </div>
        <Row gutter={16}>
          <Col xs={24} sm={24} md={24} lg={9} xl={9}>
            {this.renderJobModifyForm(getFieldDecorator, data)}
          </Col>
          <Col xs={24} sm={24} md={24} lg={15} xl={15}>
            {this.renderSteps(getFieldDecorator, data)}
          </Col>
        </Row>
      </div>
    );
  }
}

function mapStateToProps({ job_list, job_data }) {
  return {
    job_list,
    job_data
  }
}

export default connect(mapStateToProps, { fetchJobList, fetchJobData })(Form.create({ name: 'job-modify' })(JobView));