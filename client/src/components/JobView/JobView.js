import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Button, Row, Col, Result } from 'antd';
import { addStep, fetchJobData, fetchTools, resetJobData, setActiveStepKey, sortSteps } from '../../actions';
import arrayMove from 'array-move';
import JobViewForm from './JobViewForm';
import StepContainer from '../StepContainer';
import ExpandCollapse from '../StepContainer/ExpandCollapse';
import Loader from '../Loader';
import JobBreadcrumb from '../JobBreadcrumb';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import styles from './JobView.module.css';

class JobView extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isFetching: false,
      isModifying: false,
      jobNotFound: false,
    };
    this.onCancelModify = this.onCancelModify.bind(this);
    this.onSortStart = this.onSortStart.bind(this);
    this.onSortEnd = this.onSortEnd.bind(this);
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    const currentJob = await this.props.fetchJobData(this.props.match.params.id);
    this.props.fetchTools();

    if (currentJob.payload.id) {
      this.setState({ jobNotFound: false });
    } else {
      this.setState({ jobNotFound: true });
    }

    this.setState({ isFetching: false });
  }

  componentWillUnmount() {
    this.props.resetJobData();
  }

  onCancelModify() {
    this.setState({ isModifying: false });
  }

  onSortStart() {
    this.props.setActiveStepKey([]);
  }

  onSortEnd({ oldIndex, newIndex }) {
    const movedArray = arrayMove(this.props.job.data.steps, oldIndex, newIndex).map((step, i) => ({ ...step, sequence: i + 1 }));
    this.props.sortSteps(movedArray);
  }

  renderModifyBtn() {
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

  renderAddStepsBtn() {
    return (
      <Button
        icon='plus'
        onClick={() => this.props.addStep(-1)}
      >
        Add Step
      </Button>
    );
  }

  renderStepsContainer() {
    return (
      <StepContainer
        useDragHandle
        distance={2}
        helperClass='is-dragging'
        isModifying={this.state.isModifying}
        lockAxis='y'
        onSortStart={this.onSortStart}
        onSortEnd={this.onSortEnd}
        type='VIEW'
      />
    );
  }

  render() {
    const { data } = this.props.job;

    if (this.state.isFetching) {
      return <Loader height={'90vh'} delay={1000} tip='Please wait while fetching job data...' />;
    }

    if (this.state.jobNotFound) {
      return (
        <Result
          status='error'
          title='Access Denied'
          subTitle='You do not have access to this job. Please go back to the list'
          extra={
            <Button
              type='primary'
              icon='arrow-left'
              onClick={() => this.props.history.push('/job/list')}
            >
              Back to List
            </Button>
          }
        />
      );
    }

    return (
      <>
        <div className={styles.BreadcrumbContainer}>
          <JobBreadcrumb jobId={data.id} />
          {!this.state.isModifying && this.renderModifyBtn()}
        </div>
        <Row gutter={24}>
          <JobViewForm
            isModifying={this.state.isModifying}
            onCancelModify={this.onCancelModify}
          />
          <Col className={styles.StepContainer} xs={24} sm={24} md={24} lg={12} xl={12}>
            {(data.steps && data.steps.length > 0) && <ExpandCollapse />}
            {(this.state.isModifying && data.steps && data.steps.length === 0) && this.renderAddStepsBtn()}
            {(data.steps && data.steps.length > 0) && this.renderStepsContainer()}
          </Col>
        </Row>
      </>
    );
  }
}

function mapStateToProps({ job }) {
  return {
    job
  };
}

export default compose(
  checkModules,
  requireAuth,
  connect(mapStateToProps, { addStep, fetchJobData, fetchTools, resetJobData, setActiveStepKey, sortSteps }))
  (JobView);