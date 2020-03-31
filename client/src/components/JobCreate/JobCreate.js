import React, { Component } from 'react';
import { connect } from 'react-redux';
import arrayMove from 'array-move';
import axios from 'axios';
import { Col, Row, Button, Form, Icon, Input, Radio, Select, Upload, Progress, message } from 'antd';
import { getBase64, beforeUpload } from '../../utils/checkImageFile';
import { authorizeRequest } from '../../utils/token';
import StepContainer from '../StepContainer';
import styles from './JobCreate.module.css';

const { TextArea } = Input;
const { Option } = Select;

class JobCreate extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeStepKey: ['1'],
      activeTaskKey: ['1'],
      attachUrl: null,
      attachType: null,
      isSubmitting: false,
      isUploading: false,
      steps: [{ sequence: 1, title: '', description: '', tasks: [], attachUrl: null, attachType: null }],
      uploadProgress: 0
    };
    this.onCollapseAll = this.onCollapseAll.bind(this);
    this.onExpandAll = this.onExpandAll.bind(this);
    this.onFormSubmit = this.onFormSubmit.bind(this);
    this.onUploadChange = this.onUploadChange.bind(this);
    this.onSortStart = this.onSortStart.bind(this);
    this.onSortEnd = this.onSortEnd.bind(this);
    this.onActiveStepKeyChange = this.onActiveStepKeyChange.bind(this);
    this.onActiveTaskKeyChange = this.onActiveTaskKeyChange.bind(this);
    this.onStepAdd = this.onStepAdd.bind(this);
    this.onStepDelete = this.onStepDelete.bind(this);
    this.onTaskAdd = this.onTaskAdd.bind(this);
    this.onTaskDelete = this.onTaskDelete.bind(this);
    this.onStepInputChange = this.onStepInputChange.bind(this);
    this.onTaskInputChange = this.onTaskInputChange.bind(this);
  }

  onFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const { attachUrl, attachType, steps } = this.state;
        const { id, company_id } = this.props.current_user.data;
        const { job_name, job_description, privacy_level, type, warning } = value;

        if (steps.some(({ title, tasks }) => !title || tasks.some(({ title }) => !title))) {
          return message.error('One or more step and/or task titles are empty');
        }

        const formData = {
          attachUrl,
          attachType,
          job_name,
          job_description,
          type,
          privacy_level,
          warning,
          steps,
          company_id,
          creator_id: id
        };

        try {
          await axios.post('/api/job', formData, authorizeRequest());
          this.props.form.resetFields();
          this.setState({ isSubmitting: false, steps: [{ sequence: 1, title: '', description: '', tasks: [], attachUrl: null, attachType: null }] });
          return message.success('Job created successfully');
        } catch (err) {
          this.setState({ isSubmitting: false });
          return message.error('Job could not be added');
        }
      }
    });
  }

  onUploadChange(info) {
    if (info.file.status === 'uploading') {
      this.setState({
        isUploading: true,
        uploadProgress: info.file.percent
      });
    }

    if (info.file.status === 'done') {
      getBase64(info.file.originFileObj, async attachUrl => {
        this.setState({
          attachUrl,
          attachType: info.file.type,
          isUploading: false
        });
      });
    }
  };

  onStepAdd(index) {
    this.setState({
      activeStepKey: [`${index + 2}`],
      steps: [
        ...this.state.steps.slice(0, index + 1),
        { sequence: index + 2, title: '', description: '', tasks: [], attachUrl: null, attachType: null },
        ...this.state.steps.map(step => ({ ...step, sequence: step.sequence + 1 })).slice(index + 1)
      ]
    });
  }

  onStepDelete(index) {
    this.setState({
      steps: [
        ...this.state.steps.slice(0, index),
        ...this.state.steps.map(step => ({ ...step, sequence: step.sequence - 1 })).slice(index + 1)
      ]
    });
  }

  onTaskAdd(stepSequence, index) {
    this.setState(prevState => ({
      activeTaskKey: [`${index + 1}`],
      steps: prevState.steps.map(step => step.sequence === stepSequence
        ? {
          ...step,
          tasks: [
            ...step.tasks.slice(0, index),
            { sequence: index + 1, title: '', description: '', attachUrl: null, attachType: null },
            ...step.tasks.map(task => ({ ...task, sequence: task.sequence + 1 })).slice(index)
          ]
        }
        : step)
    }));
  }

  onTaskDelete(stepSequence, index) {
    this.setState(prevState => ({
      steps: prevState.steps.map(step => step.sequence === stepSequence
        ? {
          ...step,
          tasks: [
            ...step.tasks.slice(0, index),
            ...step.tasks.map(task => ({ ...task, sequence: task.sequence - 1 })).slice(index + 1)
          ]
        }
        : step)
    }));
  }

  onStepInputChange(type, value, sequence) {
    this.setState(prevState => ({
      steps: prevState.steps.map(step => step.sequence === sequence
        ? {
          ...step,
          [type]: value
        }
        : step)
    }));
  }

  onTaskInputChange(type, value, taskSequence, stepSequence) {
    this.setState(prevState => ({
      steps: prevState.steps.map(step => step.sequence === stepSequence
        ? {
          ...step,
          tasks: [...step.tasks].map(task => task.sequence === taskSequence
            ? {
              ...task,
              [type]: value
            }
            : task)
        }
        : step)
    }));
  }

  onActiveStepKeyChange(key) {
    this.setState({ activeStepKey: key });
  }

  onActiveTaskKeyChange(key) {
    this.setState({ activeTaskKey: key });
  }

  onCollapseAll() {
    this.setState({ activeStepKey: [], activeTaskKey: [] });
  }

  onExpandAll() {
    this.setState({
      activeStepKey: this.state.steps.map(({ sequence }) => sequence),
      activeTaskKey: Array.from(new Set(this.state.steps.map(({ tasks }) => tasks.map(({ sequence }) => sequence)).reduce((acc, curr) => acc.concat(curr), [])))
    });
  }

  onSortStart() {
    this.setState({ activeStepKey: [] });
  }

  onSortEnd({ oldIndex, newIndex }) {
    const movedArray = arrayMove(this.state.steps, oldIndex, newIndex).map((step, i) => ({ ...step, sequence: i + 1 }));
    this.setState({ activeStepKey: [], steps: movedArray });
  }

  render() {
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

    return (
      <Row gutter={16}>
        <Col className={styles.FormColumn} xs={24} sm={24} md={24} lg={9} xl={9}>
          <Form onSubmit={this.onFormSubmit}>
            <Form.Item label='Name'>
              {getFieldDecorator('job_name', {
                rules: [{ required: true, message: 'Job name is required' }]
              })(
                <Input
                  className={styles.Input}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Description'>
              {getFieldDecorator('job_description')(
                <TextArea
                  className={styles.Input}
                  type='text'
                />
              )}
            </Form.Item>
            <Form.Item label='Type'>
              {getFieldDecorator('type', {
                rules: [{ required: true, message: 'Job type is required' }],
                initialValue: 'GUIDE'
              })(
                <Radio.Group>
                  <Radio value='GUIDE'>Guide</Radio>
                  <Radio value='REPORT'>Report</Radio>
                  <Radio value='HOLOSHOW'>Holoshow</Radio>
                </Radio.Group>
              )}
            </Form.Item>
            <Form.Item label='Privacy Level'>
              {getFieldDecorator('privacy_level', {
                rules: [{ required: true, message: 'Privacy level is required' }],
                initialValue: 'PUBLIC'
              })(
                <Select
                  className={styles.Input}
                  notFoundContent={null}
                >
                  <Option value='PUBLIC'>PUBLIC</Option>
                  <Option value='COMPANY'>COMPANY</Option>
                  <Option value='GROUP'>GROUP</Option>
                </Select>
              )}
            </Form.Item>
            <Form.Item label='Attachment'>
              <Upload
                action='https://www.mocky.io/v2/5e43befc31000024413b0133'
                beforeUpload={beforeUpload}
                className='job-attachment-upload'
                listType='picture-card'
                name='attachment'
                onChange={this.onUploadChange}
                showUploadList={false}
              >
                {this.state.attachUrl && !this.state.isUploading
                  ? <img src={this.state.attachUrl} alt='attachment' style={{ width: '20em', height: '8em', objectFit: 'contain' }} />
                  : (
                    <div>
                      {this.state.isUploading ? <p>Please wait...</p> : <Icon type='upload' />}
                      <div>{this.state.isUploading
                        ? (
                          <Progress
                            percent={this.state.uploadProgress}
                            showInfo={false}
                            size='small'
                            status='active'
                            strokeColor='#3f51b5'
                          />
                        )
                        : 'Upload'}
                      </div>
                    </div>
                  )}
              </Upload>
            </Form.Item>
            <Form.Item label='Warning'>
              {getFieldDecorator('warning')(
                <TextArea
                  autoComplete='off'
                  className={styles.Input}
                  type='text'
                />
              )}
            </Form.Item>
            <Button
              disabled={!isFieldsTouched()}
              htmlType='submit'
              icon='save'
              loading={this.state.isSubmitting}
              type='primary'
            >
              Save
            </Button>
          </Form>
        </Col>
        <Col className={styles.StepColumn} xs={24} sm={24} md={24} lg={15} xl={15}>
          <div className={styles.PanelButtonContainer}>
            <Button
              className={styles.ExpandAllBtn}
              icon='plus'
              size='small'
              onClick={this.onExpandAll}
            >
              Expand All
            </Button>
            <Button
              icon='minus'
              size='small'
              onClick={this.onCollapseAll}
            >
              Collapse All
            </Button>
          </div>
          <StepContainer
            useDragHandle
            activeStepKey={this.state.activeStepKey}
            activeTaskKey={this.state.activeTaskKey}
            distance={2}
            getFieldDecorator={getFieldDecorator}
            helperClass='is-dragging'
            lockAxis='y'
            onSortStart={this.onSortStart}
            onSortEnd={this.onSortEnd}
            onActiveStepKeyChange={this.onActiveStepKeyChange}
            onActiveTaskKeyChange={this.onActiveTaskKeyChange}
            onStepAdd={this.onStepAdd}
            onStepDelete={this.onStepDelete}
            onStepInputChange={this.onStepInputChange}
            onTaskAdd={this.onTaskAdd}
            onTaskDelete={this.onTaskDelete}
            onTaskInputChange={this.onTaskInputChange}
            steps={this.state.steps}
            type='CREATE'
          />
        </Col>
      </Row>
    );
  }
}

function mapStateToProps({ current_user }) {
  return {
    current_user
  };
}

export default connect(mapStateToProps)(Form.create({ name: 'job-create' })(JobCreate));