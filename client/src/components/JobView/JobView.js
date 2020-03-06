import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Breadcrumb, Icon } from 'antd';
import Loader from '../Loader';
import { fetchJobList, fetchJobData } from '../../actions';
import styles from './JobView.module.css';

class JobView extends Component {
  state = {
    isFetching: false
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    const jobList = await this.props.fetchJobList();
    const currentJob = jobList.payload.find(({ id }) => id === +this.props.match.params.id);
    this.props.fetchJobData(currentJob);
    this.setState({ isFetching: false });
  }

  render() {
    const { id } = this.props.job_data.data;

    console.log(this.props.job_data)
    if (this.state.isFetching) {
      return <Loader height={'90vh'} delay={1000} tip='Please wait while fetching job data...' />;
    }

    return (
      <div>
        <Breadcrumb className={styles.Breadcrumb}>
          <Breadcrumb.Item>
            <Link to='/job/list'><Icon type='arrow-left' /> List</Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item><Icon type='file' /> {id}</Breadcrumb.Item>
        </Breadcrumb>
        <h1>Job View</h1>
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

export default connect(mapStateToProps, { fetchJobList, fetchJobData })(JobView);